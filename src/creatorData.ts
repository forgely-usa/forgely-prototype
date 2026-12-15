import type { CreatorDraft, FeedPost, Goal } from './types';

export type Specialty = { id: string; label: string; blurb: string };

export const SPECIALTIES: Specialty[] = [
  { id: 'muscle', label: 'Build muscle', blurb: 'Hypertrophy blocks and volume work.' },
  { id: 'strength', label: 'Strength', blurb: 'Heavy, low-rep progression.' },
  { id: 'fat-loss', label: 'Fat loss', blurb: 'Training and meals for a cut.' },
  { id: 'endurance', label: 'Endurance', blurb: 'Conditioning and engine work.' },
  { id: 'mobility', label: 'Mobility', blurb: 'Range, control, and recovery.' },
  { id: 'athletic', label: 'Athletic performance', blurb: 'Power, speed, and sport support.' },
  { id: 'beginner', label: 'Beginner-friendly', blurb: 'Clear starts for new lifters.' },
  { id: 'nutrition', label: 'Nutrition-focused', blurb: 'Meal plans lead the program.' },
];

export const STYLES: Specialty[] = [
  { id: 'powerlifting', label: 'Powerlifting', blurb: '' },
  { id: 'bodybuilding', label: 'Bodybuilding', blurb: '' },
  { id: 'hybrid', label: 'Hybrid / functional', blurb: '' },
  { id: 'calisthenics', label: 'Calisthenics', blurb: '' },
  { id: 'kettlebell', label: 'Kettlebell', blurb: '' },
  { id: 'circuits', label: 'Circuits / HIIT', blurb: '' },
  { id: 'home', label: 'Home workouts', blurb: '' },
  { id: 'conditioning', label: 'Run / conditioning', blurb: '' },
];

export const CREATOR_EQUIPMENT: Specialty[] = [
  { id: 'full', label: 'Full gym', blurb: '' },
  { id: 'barbell', label: 'Barbell & rack', blurb: '' },
  { id: 'dumbbells', label: 'Dumbbells', blurb: '' },
  { id: 'machines', label: 'Machines & cables', blurb: '' },
  { id: 'bodyweight', label: 'Bodyweight', blurb: '' },
  { id: 'bands', label: 'Bands', blurb: '' },
  { id: 'kettlebells', label: 'Kettlebells', blurb: '' },
];

export function specialtyLabel(id: string): string {
  return SPECIALTIES.find((item) => item.id === id)?.label ?? id;
}

export function goalFromTags(tags: string[], fallback: Goal = 'muscle'): Goal {
  for (const tag of tags) {
    if (tag === 'muscle') return 'muscle';
    if (tag === 'strength') return 'strength';
    if (tag === 'fat-loss') return 'fat';
  }
  return fallback;
}

export function handleFrom(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
  return slug ? `@${slug}` : '@yourhandle';
}

export function hashOf(text: string): number {
  let h = 7;
  for (const ch of text) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  return h;
}

export function creatorSamplePosts(programId: string, title: string, draft?: CreatorDraft): FeedPost[] {
  const h = hashOf(programId);
  const id = (n: number) => `cs:${programId}:${n}`;
  const name = title.trim() || 'your program';
  const week = draft ? Math.min(draft.weeks, 2) : 2;
  return [
    {
      id: id(1),
      programId,
      authorId: 'riley',
      kind: 'workout',
      time: '3h',
      text: `Week ${week} is in for ${name}. The first sets felt almost too easy, so I left a rep in the tank like the note said.`,
      kudos: 14 + (h % 9),
      stats: [
        { label: 'Session', value: 'Day 1' },
        { label: 'Sets', value: '14' },
        { label: 'Volume', value: '9,840 lb' },
      ],
      comments: [
        { id: id(1) + ':c1', authorId: 'noor', text: 'Is the first week supposed to feel this light?', time: '2h' },
        { id: id(1) + ':c2', authorId: 'casey', text: 'Same here. I’m trusting the plan.', time: '1h' },
      ],
    },
    {
      id: id(2),
      programId,
      authorId: 'harper',
      kind: 'pr',
      time: '6h',
      text: 'New squat PR on the top set. Brace and pause did the work.',
      kudos: 22 + (h % 13),
      stats: [
        { label: 'Lift', value: 'Back squat' },
        { label: 'Top set', value: '205 lb × 5' },
      ],
      comments: [{ id: id(2) + ':c1', authorId: 'quinn', text: 'What was your brace cue on the way down?', time: '4h' }],
    },
    {
      id: id(3),
      programId,
      authorId: 'blake',
      kind: 'meal',
      time: 'Yesterday',
      text: 'Sunday prep done. Four bowls, overnight oats, and the grocery list got me out of the store in 20 minutes.',
      kudos: 9 + (h % 7),
      comments: [{ id: id(3) + ':c1', authorId: 'theo', text: 'Do the bowls hold up through Thursday?', time: '20h' }],
    },
    {
      id: id(4),
      programId,
      authorId: 'mina',
      kind: 'form',
      time: '2d',
      text: 'Can someone look at my deadlift setup? It feels like my hips shoot up first.',
      kudos: 6 + (h % 5),
      comments: [],
    },
  ];
}
