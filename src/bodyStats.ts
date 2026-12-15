import { getProgram, scaleWeight } from './logic';
import type { Experience, Gender, LiftEntry, LiftId, Persisted, Units, WeightEntry } from './types';

export const KG_PER_LB = 0.45359237;
export const lbToKg = (lb: number) => lb * KG_PER_LB;
export const kgToLb = (kg: number) => kg / KG_PER_LB;
export const round1 = (value: number) => Math.round(value * 10) / 10;

export const GENDER_OPTIONS: { id: Gender; label: string }[] = [
  { id: 'male', label: 'Male' },
  { id: 'female', label: 'Female' },
  { id: 'nonbinary', label: 'Non-binary' },
  { id: 'na', label: 'Prefer not to say' },
];

export const GENDER_LABEL: Record<Gender, string> = {
  male: 'Male',
  female: 'Female',
  nonbinary: 'Non-binary',
  na: 'Prefer not to say',
};

export const DEFAULT_BODY = { gender: 'na' as Gender, units: 'imperial' as Units, heightCm: 175, weightKg: 75 };

export const RANGE = {
  heightCm: [122, 229] as const,
  weightKg: [30, 300] as const,
  weightLb: [66, 660] as const,
  liftLb: [5, 900] as const,
  liftKg: [2.5, 410] as const,
  reps: [1, 20] as const,
};

export function cmToFtIn(cm: number): { ft: number; inch: number } {
  const totalIn = Math.round(cm / 2.54);
  return { ft: Math.floor(totalIn / 12), inch: totalIn % 12 };
}

export function ftInToCm(ft: number, inch: number): number {
  return (ft * 12 + inch) * 2.54;
}

export function formatHeight(cm: number, units: Units): string {
  if (units === 'metric') return `${Math.round(cm)} cm`;
  const { ft, inch } = cmToFtIn(cm);
  return `${ft}′ ${inch}″`;
}

export function formatWeight(kg: number, units: Units): string {
  return units === 'metric' ? `${round1(kg)} kg` : `${round1(kgToLb(kg))} lb`;
}

export function weightValue(kg: number, units: Units): number {
  return units === 'metric' ? round1(kg) : round1(kgToLb(kg));
}

export function liftValue(lb: number, units: Units): number {
  return units === 'metric' ? Math.round(lbToKg(lb) * 2) / 2 : Math.round(lb);
}

export function formatLift(lb: number, units: Units): string {
  return `${liftValue(lb, units)} ${units === 'metric' ? 'kg' : 'lb'}`;
}

export const weightUnit = (units: Units) => (units === 'metric' ? 'kg' : 'lb');

export function epley(weight: number, reps: number): number {
  if (reps <= 1) return weight;
  return weight * (1 + reps / 30);
}

// ---- body form ----

export type BodyForm = { gender: Gender | null; units: Units; ft: string; inch: string; cm: string; wt: string };

export function formFromProfile(p: { gender: Gender; units: Units; heightCm: number; weightKg: number; bodyStatsSet: boolean }): BodyForm {
  if (!p.bodyStatsSet) return { gender: null, units: p.units, ft: '', inch: '', cm: '', wt: '' };
  const { ft, inch } = cmToFtIn(p.heightCm);
  return {
    gender: p.gender,
    units: p.units,
    ft: String(ft),
    inch: String(inch),
    cm: String(Math.round(p.heightCm)),
    wt: String(weightValue(p.weightKg, p.units)),
  };
}

export type BodyParse =
  | { ok: true; heightCm: number; weightKg: number }
  | { ok: false; heightError?: string; weightError?: string };

export function parseBody(form: BodyForm): BodyParse {
  let heightCm = NaN;
  let heightError: string | undefined;
  if (form.units === 'metric') {
    heightCm = Number(form.cm);
    if (!form.cm.trim() || !Number.isFinite(heightCm)) heightError = 'Enter your height in cm.';
  } else {
    const ft = Number(form.ft);
    const inch = form.inch.trim() === '' ? 0 : Number(form.inch);
    if (!form.ft.trim() || !Number.isFinite(ft) || !Number.isFinite(inch) || inch < 0 || inch >= 12 || !Number.isInteger(ft)) {
      heightError = 'Enter feet and inches (inches 0–11).';
    } else {
      heightCm = ftInToCm(ft, inch);
    }
  }
  if (!heightError && (heightCm < RANGE.heightCm[0] - 0.5 || heightCm > RANGE.heightCm[1] + 0.5)) {
    heightError = form.units === 'metric' ? `Enter a height between ${RANGE.heightCm[0]} and ${RANGE.heightCm[1]} cm.` : 'Enter a height between 4′0″ and 7′6″.';
  }
  let weightKg = NaN;
  let weightError: string | undefined;
  const raw = Number(form.wt);
  if (!form.wt.trim() || !Number.isFinite(raw)) {
    weightError = `Enter your weight in ${weightUnit(form.units)}.`;
  } else if (form.units === 'metric') {
    weightKg = raw;
    if (raw < RANGE.weightKg[0] || raw > RANGE.weightKg[1]) weightError = `Enter a weight between ${RANGE.weightKg[0]} and ${RANGE.weightKg[1]} kg.`;
  } else {
    weightKg = lbToKg(raw);
    if (raw < RANGE.weightLb[0] || raw > RANGE.weightLb[1]) weightError = `Enter a weight between ${RANGE.weightLb[0]} and ${RANGE.weightLb[1]} lb.`;
  }
  if (heightError || weightError) return { ok: false, heightError, weightError };
  return { ok: true, heightCm: Math.round(heightCm * 10) / 10, weightKg: Math.round(weightKg * 100) / 100 };
}

export function switchFormUnits(form: BodyForm, units: Units): BodyForm {
  if (form.units === units) return form;
  const next: BodyForm = { ...form, units };
  const cmNow = form.units === 'metric' ? Number(form.cm) : ftInToCm(Number(form.ft), Number(form.inch || 0));
  if (form.units === 'metric' ? form.cm.trim() !== '' : form.ft.trim() !== '') {
    if (Number.isFinite(cmNow) && cmNow > 0) {
      const f = cmToFtIn(cmNow);
      next.ft = String(f.ft);
      next.inch = String(f.inch);
      next.cm = String(Math.round(cmNow));
    }
  }
  const w = Number(form.wt);
  if (form.wt.trim() !== '' && Number.isFinite(w) && w > 0) {
    next.wt = String(units === 'metric' ? round1(lbToKg(w)) : round1(kgToLb(w)));
  }
  return next;
}

// ---- dates ----

const pad = (n: number) => String(n).padStart(2, '0');

export function dateStr(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const todayStr = () => dateStr(new Date());

export function dateTs(str: string): number {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1, 12).getTime();
}

export function fmtDate(str: string): string {
  return new Date(dateTs(str)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function fmtDateLong(str: string): string {
  return new Date(dateTs(str)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function daysAgo(n: number, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 12);
  return dateStr(d);
}

// ---- weight log ----

export function upsertWeight(log: WeightEntry[], date: string, kg: number, id?: string): WeightEntry[] {
  const existing = log.find((entry) => entry.date === date);
  const rest = log.filter((entry) => entry.date !== date);
  return [...rest, { id: id ?? existing?.id ?? `w-${Math.random().toString(36).slice(2, 8)}`, date, kg }];
}

export type WeightRow = WeightEntry & { change: number | null };

export function weightRows(log: WeightEntry[]): WeightRow[] {
  const sorted = [...log].sort((a, b) => a.date.localeCompare(b.date));
  return sorted.map((entry, index) => ({ ...entry, change: index === 0 ? null : (entry.kg - (sorted[index - 1]?.kg ?? entry.kg)) }));
}

// ---- lifts ----

export const LIFTS: { id: LiftId; label: string; names: string[]; base: number }[] = [
  { id: 'bench', label: 'Bench', names: ['bench press'], base: 155 },
  { id: 'squat', label: 'Squat', names: ['back squat', 'squat'], base: 185 },
  { id: 'deadlift', label: 'Deadlift', names: ['deadlift', 'conventional deadlift'], base: 225 },
  { id: 'ohp', label: 'Overhead press', names: ['overhead press', 'military press'], base: 95 },
];

export function liftIdForName(name: string): LiftId | null {
  const n = name.trim().toLowerCase();
  return LIFTS.find((lift) => lift.names.includes(n))?.id ?? null;
}

export type LiftRow = { id: string; lift: LiftId; date: string; weight: number; reps: number; e1rm: number; source: 'sample' | 'logged' | 'workout' };

export function liftRows(state: Pick<Persisted, 'liftLog' | 'logs' | 'draft' | 'extraDrafts' | 'profile'>): LiftRow[] {
  const rows: LiftRow[] = state.liftLog.map((entry) => ({
    id: entry.id,
    lift: entry.lift,
    date: entry.date,
    weight: entry.weight,
    reps: entry.reps,
    e1rm: epley(entry.weight, entry.reps),
    source: entry.sample ? 'sample' : 'logged',
  }));
  for (const [key, log] of Object.entries(state.logs)) {
    if (log.seeded) continue;
    const stamp = log.finishedAt ?? log.startedAt;
    if (!stamp) continue;
    const [programId, , dayRaw] = key.split(':');
    const program = getProgram(state, programId ?? null);
    const day = program?.days[Number(dayRaw)];
    if (!day) continue;
    for (const exercise of day.exercises) {
      const lift = liftIdForName(exercise.name);
      if (!lift) continue;
      const done = (log.sets[exercise.id] ?? []).filter((set) => set.done && set.reps > 0 && set.weight > 0);
      if (!done.length) continue;
      const top = done.reduce((best, set) => (epley(set.weight, set.reps) > epley(best.weight, best.reps) ? set : best));
      rows.push({
        id: `wk:${key}:${exercise.id}`,
        lift,
        date: dateStr(new Date(stamp)),
        weight: top.weight,
        reps: top.reps,
        e1rm: epley(top.weight, top.reps),
        source: 'workout',
      });
    }
  }
  return rows;
}

export function bestPerDate(rows: LiftRow[]): LiftRow[] {
  const map = new Map<string, LiftRow>();
  for (const row of rows) {
    const current = map.get(row.date);
    if (!current || row.e1rm > current.e1rm) map.set(row.date, row);
  }
  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
}

// ---- sample data ----

export function seedSample(experience: Experience, kg: number, now = new Date()): { weightLog: WeightEntry[]; liftLog: LiftEntry[] } {
  const offsets = [1.9, 1.5, 1.2, 0.8, 0.5, 0.3];
  const weightLog: WeightEntry[] = offsets.map((offset, index) => ({
    id: `sample-w-${index}`,
    date: daysAgo((offsets.length - index) * 7, now),
    kg: Math.round((kg + offset) * 10) / 10,
    sample: true,
  }));
  const liftLog: LiftEntry[] = [];
  for (const lift of LIFTS) {
    const top = scaleWeight(lift.base, experience);
    for (let index = 0; index < 6; index += 1) {
      const factor = 0.86 + index * 0.028;
      liftLog.push({
        id: `sample-l-${lift.id}-${index}`,
        lift: lift.id,
        date: daysAgo((6 - index) * 7 + (lift.id === 'squat' ? 1 : lift.id === 'deadlift' ? 2 : lift.id === 'ohp' ? 3 : 0), now),
        weight: Math.max(5, Math.round((top * factor) / 5) * 5),
        reps: index % 3 === 2 ? 3 : 5,
        sample: true,
      });
    }
  }
  return { weightLog, liftLog };
}
