import { creatorSamplePosts } from './creatorData';
import { DRAFT_ID, draftToProgram, people, posts, programs, recipes, recipesById } from './data';
import type {
  CreatorDraft,
  Diet,
  Equipment,
  Exercise,
  Experience,
  FeedPost,
  Goal,
  Level,
  MealSlot,
  PR,
  Persisted,
  Person,
  Profile,
  Program,
  Recipe,
  SessionLog,
  TrainingDay,
} from './types';

export const PLATFORM_FEE = 0.2;

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const WEEKDAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export const GOAL_LABEL: Record<Goal, string> = {
  muscle: 'Build muscle',
  strength: 'Get stronger',
  fat: 'Lose fat',
};

export const LEVEL_LABEL: Record<Level, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  full: 'Full gym',
  barbell: 'Barbell & rack',
  home: 'Home dumbbells',
};

export const DIET_LABEL: Record<Diet, string> = {
  any: 'No preference',
  'high-protein': 'High protein',
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
};

export const EXPERIENCE_LABEL: Record<Experience, string> = {
  new: 'New to the bar',
  some: 'Some experience',
  advanced: 'Years of training',
};

export const ALLERGENS = [
  { id: 'dairy', label: 'Dairy' },
  { id: 'gluten', label: 'Gluten' },
  { id: 'eggs', label: 'Eggs' },
  { id: 'nuts', label: 'Nuts' },
  { id: 'shellfish', label: 'Shellfish' },
] as const;

export const AISLES = ['Produce', 'Meat & seafood', 'Dairy & eggs', 'Dry goods', 'Pantry', 'Frozen', 'Other'] as const;

export function weekdayIndex(date = new Date()): number {
  return (date.getDay() + 6) % 7;
}

export function formatToday(date = new Date()): string {
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
}

export function sessionKey(programId: string, week: number, dayIndex: number): string {
  return `${programId}:${week}:${dayIndex}`;
}

export function mealKey(programId: string, week: number, mealId: string): string {
  return `${programId}:${week}:${mealId}`;
}

export function weekKey(programId: string, week: number): string {
  return `${programId}:${week}`;
}

export function defaultBio(goal: Goal): string {
  if (goal === 'strength') return 'Here to get stronger on the big lifts.';
  if (goal === 'fat') return 'Here to lose fat and keep the muscle.';
  return 'Here to build muscle and eat like it matters.';
}

export function scaleWeight(weight: number, experience: Experience): number {
  if (weight <= 0) return 0;
  const factor = experience === 'new' ? 0.7 : experience === 'advanced' ? 1.15 : 1;
  return Math.round((weight * factor) / 5) * 5;
}

export function usd(amount: number): string {
  const cents = Math.round(amount * 100) % 100;
  return amount.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function payoutSplit(price: number): { fee: number; creator: number } {
  const fee = Math.round(price * PLATFORM_FEE * 100) / 100;
  const creator = Math.round((price - fee) * 100) / 100;
  return { fee, creator };
}

export function formatRest(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remain = seconds % 60;
  return `${minutes}:${remain.toString().padStart(2, '0')}`;
}

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function formatQty(amount: number, unit: string): string {
  const rounded = amount >= 20 ? Math.round(amount) : Math.round(amount * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  if (unit === 'count') return text;
  const pluralUnit = unit === 'cup' || unit === 'clove' ? (rounded > 1.05 ? `${unit}s` : unit) : unit;
  return `${text} ${pluralUnit}`;
}

export function clampNumber(raw: string, max: number): number {
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(max, Math.round(value * 10) / 10);
}

export function seedPrs(experience: Experience): PR[] {
  const weight = (value: number) => scaleWeight(value, experience);
  return [
    { id: 'seed-bench', exercise: 'Bench press', weight: weight(155), reps: 8, detail: 'Week 2 · Push' },
    { id: 'seed-squat', exercise: 'Back squat', weight: weight(185), reps: 6, detail: 'Week 3 · Legs' },
    { id: 'seed-row', exercise: 'Barbell row', weight: weight(125), reps: 8, detail: 'Week 3 · Pull' },
  ];
}

export type DraftHolder = Pick<Persisted, 'draft' | 'extraDrafts' | 'profile'>;

export function draftList(holder: Pick<Persisted, 'draft' | 'extraDrafts'>): { id: string; draft: CreatorDraft }[] {
  return [{ id: DRAFT_ID, draft: holder.draft }, ...Object.entries(holder.extraDrafts ?? {}).map(([id, draft]) => ({ id, draft }))];
}

export function draftById(holder: Pick<Persisted, 'draft' | 'extraDrafts'>, id: string): CreatorDraft | undefined {
  if (id === DRAFT_ID) return holder.draft;
  return holder.extraDrafts?.[id];
}

export function isMine(holder: Pick<Persisted, 'draft' | 'extraDrafts'>, id: string): boolean {
  return Boolean(draftById(holder, id));
}

export function catalog(holder: DraftHolder): Program[] {
  const mine = draftList(holder)
    .filter((item) => item.draft.published)
    .map((item) => draftToProgram(item.id, item.draft, holder.profile.name));
  return [...mine, ...programs];
}

export function getProgram(holder: DraftHolder, id: string | null): Program | undefined {
  if (!id) return undefined;
  const draft = draftById(holder, id);
  if (draft) return draftToProgram(id, draft, holder.profile.name);
  return programs.find((program) => program.id === id);
}

export function programsForCreator(creatorId: string, holder: DraftHolder): Program[] {
  const mine = draftList(holder)
    .filter((item) => creatorId === 'me' || item.draft.published)
    .map((item) => draftToProgram(item.id, item.draft, holder.profile.name));
  return [...mine, ...programs].filter((program) => program.creatorId === creatorId);
}

export function getPerson(profile: Profile, id: string): Person {
  if (id === 'me') {
    return {
      id: 'me',
      name: profile.name || 'You',
      handle: '@you',
      hue: 22,
      kind: profile.role === 'creator' ? 'creator' : 'lifter',
      focus: profile.role === 'creator' ? 'Your studio' : 'Lifter',
      bio: profile.bio,
    };
  }
  return (
    people.find((person) => person.id === id) ?? {
      id,
      name: 'Lifter',
      handle: '@lifter',
      hue: 24,
      kind: 'lifter',
      focus: 'Lifter',
      bio: '',
    }
  );
}

function levelFor(experience: Experience): Level {
  if (experience === 'new') return 'beginner';
  if (experience === 'advanced') return 'advanced';
  return 'intermediate';
}

export function suggestPrograms(profile: Profile, list: Program[] = programs): Program[] {
  return [...list]
    .map((program) => {
      let score = 0;
      if (program.goal === profile.goal) score += 5;
      if (program.level === levelFor(profile.experience)) score += 3;
      if (profile.experience === 'advanced' && program.level === 'intermediate') score += 2;
      if (profile.experience === 'new' && program.level === 'beginner') score += 1;
      if (program.equipment === profile.equipment) score += 3;
      if (profile.equipment === 'full' && program.equipment !== 'home') score += 1;
      if (profile.equipment === 'home') score += program.equipment === 'home' ? 2 : -2;
      score -= Math.abs(program.daysPerWeek - profile.daysPerWeek) * 0.5;
      return { program, score };
    })
    .sort((a, b) => b.score - a.score || a.program.title.localeCompare(b.program.title))
    .slice(0, 3)
    .map((entry) => entry.program);
}

export function matchReason(program: Program, profile: Profile): string {
  const bits: string[] = [];
  bits.push(program.goal === profile.goal ? 'Matches your goal' : GOAL_LABEL[program.goal]);
  bits.push(LEVEL_LABEL[program.level]);
  if (program.equipment === profile.equipment) bits.push(EQUIPMENT_LABEL[program.equipment]);
  bits.push(program.price === 0 ? 'Free' : usd(program.price));
  return bits.join(' · ');
}

function hasAllergen(recipe: Recipe, allergies: string[]): boolean {
  return recipe.allergens.some((allergen) => allergies.includes(allergen));
}

export function recipeForMeal(meal: MealSlot, profile: Profile): Recipe {
  const preferred =
    profile.diet === 'vegan'
      ? (meal.swaps?.vegan ?? meal.swaps?.vegetarian ?? meal.recipeId)
      : profile.diet === 'vegetarian'
        ? (meal.swaps?.vegetarian ?? meal.recipeId)
        : meal.recipeId;
  const order = [
    preferred,
    meal.swaps?.vegan,
    meal.swaps?.vegetarian,
    meal.recipeId,
    'maple-rice',
    'tofu-scramble',
    'greens-bowl',
    'lentil-stew',
    'chia-cup',
  ];
  const seen = new Set<string>();
  let fallback: Recipe | null = null;
  for (const id of order) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const recipe = recipesById[id];
    if (!recipe) continue;
    if (!fallback) fallback = recipe;
    if (!hasAllergen(recipe, profile.allergies)) return recipe;
  }
  return fallback ?? recipes[0];
}

export type GroceryLine = {
  key: string;
  ingredientId: string;
  name: string;
  aisle: string;
  amount: number;
  unit: string;
  added?: boolean;
};

export function buildGrocery(
  program: Program,
  profile: Profile,
  servings: Record<string, number>,
  removed: string[],
  added: Persisted['groceryAdded'],
  currentWeekKey: string,
): GroceryLine[] {
  const map = new Map<string, GroceryLine>();
  for (const day of program.days) {
    for (const meal of day.meals) {
      const recipe = recipeForMeal(meal, profile);
      const chosen = servings[recipe.id] ?? recipe.servings;
      const multiplier = chosen / Math.max(1, recipe.servings);
      for (const item of recipe.ingredients) {
        const existing = map.get(item.id);
        if (existing) {
          if (existing.unit === item.unit) existing.amount += item.amount * multiplier;
        } else {
          map.set(item.id, {
            key: `${currentWeekKey}:${item.id}`,
            ingredientId: item.id,
            name: item.name,
            aisle: item.aisle,
            amount: item.amount * multiplier,
            unit: item.unit,
          });
        }
      }
    }
  }
  const lines = [...map.values()].filter((line) => !removed.includes(line.key));
  for (const item of added) {
    if (item.weekKey !== currentWeekKey) continue;
    lines.push({
      key: `added:${item.id}`,
      ingredientId: item.id,
      name: item.name,
      aisle: item.aisle || 'Other',
      amount: 1,
      unit: 'count',
      added: true,
    });
  }
  return lines;
}

export function previousBest(
  logs: Record<string, SessionLog>,
  programId: string,
  week: number,
  dayIndex: number,
  exercise: Exercise,
  experience: Experience,
): { weight: number; reps: number; fromHistory: boolean } | null {
  for (let cursor = week - 1; cursor >= 1; cursor -= 1) {
    const log = logs[sessionKey(programId, cursor, dayIndex)];
    const done = (log?.sets[exercise.id] ?? []).filter((set) => set.done && set.reps > 0);
    if (!done.length) continue;
    const best = done.reduce((current, set) => {
      if (set.weight > current.weight) return set;
      if (set.weight === current.weight && set.reps > current.reps) return set;
      return current;
    });
    return { weight: best.weight, reps: best.reps, fromHistory: true };
  }
  if (!exercise.last) return null;
  return {
    weight: scaleWeight(exercise.last.weight, experience),
    reps: exercise.last.reps,
    fromHistory: false,
  };
}

export function isPR(weight: number, reps: number, last: { weight: number; reps: number } | null): boolean {
  if (reps <= 0 || !last) return false;
  if (last.weight <= 0 && weight <= 0) return reps > last.reps;
  if (weight > last.weight && reps >= last.reps) return true;
  if (weight === last.weight && reps > last.reps) return true;
  return false;
}

export function makeSession(
  day: TrainingDay,
  lastFor: (exercise: Exercise) => { weight: number; reps: number } | null,
): SessionLog {
  const sets: SessionLog['sets'] = {};
  for (const exercise of day.exercises) {
    const last = lastFor(exercise);
    sets[exercise.id] = Array.from({ length: Math.max(1, exercise.sets) }, () => ({
      weight: last?.weight ?? 0,
      reps: last?.reps ?? 0,
      done: false,
    }));
  }
  return { sets, completed: false, startedAt: Date.now() };
}

export function seedHistory(program: Program, week: number, experience: Experience): Record<string, SessionLog> {
  if (week <= 1) return {};
  const prior = week - 1;
  const when = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const logs: Record<string, SessionLog> = {};
  program.days.forEach((day, dayIndex) => {
    if (!day.exercises.length) return;
    const sets: SessionLog['sets'] = {};
    for (const exercise of day.exercises) {
      const weight = exercise.last ? scaleWeight(exercise.last.weight, experience) : 0;
      const reps = exercise.last?.reps ?? 8;
      sets[exercise.id] = Array.from({ length: exercise.sets }, () => ({ weight, reps, done: true }));
    }
    logs[sessionKey(program.id, prior, dayIndex)] = {
      sets,
      completed: true,
      seeded: true,
      startedAt: when,
      finishedAt: when + 50 * 60 * 1000,
    };
  });
  return logs;
}

export type DetectedPR = PR & { previousWeight: number; previousReps: number };

export function detectPRs(
  day: TrainingDay,
  log: SessionLog,
  logs: Record<string, SessionLog>,
  programId: string,
  week: number,
  dayIndex: number,
  experience: Experience,
): DetectedPR[] {
  const found: DetectedPR[] = [];
  for (const exercise of day.exercises) {
    const last = previousBest(logs, programId, week, dayIndex, exercise, experience);
    if (!last) continue;
    const beating = (log.sets[exercise.id] ?? []).filter((set) => set.done && isPR(set.weight, set.reps, last));
    if (!beating.length) continue;
    const best = beating.reduce((current, set) =>
      set.weight > current.weight || (set.weight === current.weight && set.reps > current.reps) ? set : current,
    );
    found.push({
      id: uid('pr'),
      exercise: exercise.name,
      weight: best.weight,
      reps: best.reps,
      detail: `Week ${week} · ${day.name}`,
      previousWeight: last.weight,
      previousReps: last.reps,
    });
  }
  return found;
}

export function sessionStats(log: SessionLog): { done: number; total: number; volume: number } {
  let done = 0;
  let total = 0;
  let volume = 0;
  for (const sets of Object.values(log.sets)) {
    for (const set of sets) {
      total += 1;
      if (!set.done) continue;
      done += 1;
      volume += set.weight * set.reps;
    }
  }
  return { done, total, volume };
}

export function eatenMeals(meals: Persisted['meals']): number {
  return Object.values(meals).filter((meal) => meal.eaten).length;
}

export function loggedSessions(logs: Record<string, SessionLog>, programId?: string): number {
  return Object.entries(logs).filter(([key, log]) => {
    if (!log.completed || log.seeded) return false;
    if (programId && !key.startsWith(`${programId}:`)) return false;
    return true;
  }).length;
}

export function weekProgress(program: Program, logs: Record<string, SessionLog>, week: number): { done: number; total: number } {
  let total = 0;
  let done = 0;
  program.days.forEach((day, index) => {
    if (!day.exercises.length) return;
    total += 1;
    if (logs[sessionKey(program.id, week, index)]?.completed) done += 1;
  });
  return { done, total };
}

export function nextTrainingIndex(program: Program, from: number): number {
  for (let step = 1; step <= 7; step += 1) {
    const index = (from + step) % 7;
    if (program.days[index]?.exercises.length) return index;
  }
  return from;
}

export function plannedProtein(program: Program, profile: Profile, dayIndex: number): number {
  const day = program.days[dayIndex];
  if (!day) return 0;
  return day.meals.reduce((sum, meal) => sum + recipeForMeal(meal, profile).protein, 0);
}

export function allComments(post: FeedPost, extra: Persisted['extraComments']) {
  return [...post.comments, ...(extra[post.id] ?? [])];
}

export function feedFor(
  state: Pick<Persisted, 'userPosts' | 'hiddenPostIds' | 'blockedAuthorIds'> & Partial<Pick<Persisted, 'draft' | 'extraDrafts'>>,
  programId: string,
): FeedPost[] {
  const draft = state.draft ? draftById({ draft: state.draft, extraDrafts: state.extraDrafts ?? {} }, programId) : undefined;
  const sample = draft?.published ? creatorSamplePosts(programId, draft.title, draft) : [];
  return [
    ...state.userPosts.filter((post) => post.programId === programId),
    ...sample,
    ...posts.filter((post) => post.programId === programId),
  ]
    .filter((post) => !state.hiddenPostIds.includes(post.id) && !state.blockedAuthorIds.includes(post.authorId))
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
}

export function findPost(userPosts: FeedPost[], id: string, holder?: Pick<Persisted, 'draft' | 'extraDrafts'>): FeedPost | undefined {
  const own = userPosts.find((post) => post.id === id) ?? posts.find((post) => post.id === id);
  if (own || !id.startsWith('cs:')) return own;
  const programId = id.split(':')[1] ?? '';
  const draft = holder ? draftById(holder, programId) : undefined;
  return creatorSamplePosts(programId, draft?.title ?? '', draft).find((post) => post.id === id);
}

export function loadLine(weight: number, reps: number): string {
  if (weight <= 0) return `${reps} reps`;
  return `${weight} lb × ${reps}`;
}
