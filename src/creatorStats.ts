import { creatorSamplePosts, hashOf } from './creatorData';
import { PLATFORM_FEE } from './logic';
import type { CreatorDraft } from './types';

export type ProgramStat = {
  id: string;
  title: string;
  published: boolean;
  price: number;
  followers: number;
  sales: number;
  gross: number;
  net: number;
  completions: number;
  kudos: number;
  comments: number;
};

const round2 = (value: number) => Math.round(value * 100) / 100;

export function programStat(id: string, draft: CreatorDraft): ProgramStat {
  const h = hashOf(id);
  const live = draft.published;
  const followers = live ? 70 + (h % 170) + (draft.price === 0 ? 90 : 0) : 0;
  const sales = live && draft.price > 0 ? Math.round(followers * 0.58) : 0;
  const gross = round2(sales * draft.price);
  const net = round2(gross * (1 - PLATFORM_FEE));
  const posts = live ? creatorSamplePosts(id, draft.title, draft) : [];
  return {
    id,
    title: draft.title.trim() || 'Untitled program',
    published: live,
    price: draft.price,
    followers,
    sales,
    gross,
    net,
    completions: Math.round(followers * 0.34),
    kudos: posts.reduce((sum, post) => sum + post.kudos, 0),
    comments: posts.reduce((sum, post) => sum + post.comments.length, 0),
  };
}

export type CreatorStats = {
  programs: ProgramStat[];
  followers: number;
  sales: number;
  gross: number;
  fee: number;
  net: number;
  completions: number;
  kudos: number;
  weekly: number[];
  paidOut: number;
  pending: number;
};

export function creatorStats(list: { id: string; draft: CreatorDraft }[]): CreatorStats {
  const programs = list.map((item) => programStat(item.id, item.draft));
  const sum = (pick: (stat: ProgramStat) => number) => round2(programs.reduce((total, stat) => total + pick(stat), 0));
  const net = sum((stat) => stat.net);
  const gross = sum((stat) => stat.gross);
  const weights = [0.09, 0.12, 0.15, 0.18, 0.21, 0.25];
  const paidOut = round2(net * 0.7);
  return {
    programs,
    followers: sum((stat) => stat.followers),
    sales: sum((stat) => stat.sales),
    gross,
    fee: round2(gross - net),
    net,
    completions: sum((stat) => stat.completions),
    kudos: sum((stat) => stat.kudos),
    weekly: weights.map((weight) => round2(net * weight)),
    paidOut,
    pending: round2(net - paidOut),
  };
}

const BUYERS = ['Riley M.', 'Noor E.', 'Casey N.', 'Harper L.', 'Quinn A.', 'Blake O.', 'Mina B.', 'Theo M.'];
const WHEN = ['2h ago', 'Yesterday', '2d ago', '3d ago', '4d ago', '6d ago', '1w ago', '1w ago'];

export type SaleRow = { id: string; buyer: string; program: string; when: string; gross: number; net: number };

export function sampleSales(stats: CreatorStats): SaleRow[] {
  const paid = stats.programs.filter((stat) => stat.published && stat.price > 0);
  if (!paid.length) return [];
  return Array.from({ length: 8 }, (_, index) => {
    const stat = paid[index % paid.length]!;
    return {
      id: `sale-${index}`,
      buyer: BUYERS[(index + hashOf(stat.id)) % BUYERS.length] ?? 'Lifter',
      program: stat.title,
      when: WHEN[index] ?? '2w ago',
      gross: stat.price,
      net: round2(stat.price * (1 - PLATFORM_FEE)),
    };
  });
}

export type PayoutRow = { id: string; date: string; amount: number; status: 'Paid' | 'Pending' };

export function samplePayouts(stats: CreatorStats, now = new Date()): PayoutRow[] {
  if (stats.net <= 0) return [];
  const fmt = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const shares = [0.5, 0.3, 0.2];
  const past = shares.map((share, index) => ({
    id: `payout-${index}`,
    date: fmt(new Date(now.getFullYear(), now.getMonth() - index, 1)),
    amount: round2(stats.paidOut * share),
    status: 'Paid' as const,
  }));
  const fix = round2(stats.paidOut - past.reduce((total, row) => total + row.amount, 0));
  if (past[0]) past[0].amount = round2(past[0].amount + fix);
  return [
    { id: 'payout-next', date: fmt(new Date(now.getFullYear(), now.getMonth() + 1, 1)), amount: stats.pending, status: 'Pending' },
    ...past,
  ];
}
