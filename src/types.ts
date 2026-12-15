export type Goal = 'muscle' | 'strength' | 'fat';
export type Level = 'beginner' | 'intermediate' | 'advanced';
export type Equipment = 'full' | 'barbell' | 'home';
export type Diet = 'any' | 'high-protein' | 'vegetarian' | 'vegan';
export type Experience = 'new' | 'some' | 'advanced';
export type Role = 'lifter' | 'creator';
export type Gender = 'male' | 'female' | 'nonbinary' | 'na';
export type Units = 'imperial' | 'metric';
export type LiftId = 'bench' | 'squat' | 'deadlift' | 'ohp';

export type WeightEntry = { id: string; date: string; kg: number; sample?: boolean };
// Lift weights are stored in pounds, the unit the workout logger uses.
export type LiftEntry = { id: string; lift: LiftId; date: string; weight: number; reps: number; sample?: boolean };

export type Ingredient = {
  id: string;
  name: string;
  amount: number;
  unit: string;
  aisle: string;
};

export type Recipe = {
  id: string;
  name: string;
  blurb: string;
  minutes: number;
  servings: number;
  calories: number;
  protein: number;
  allergens: string[];
  plate: [string, string, string];
  ingredients: Ingredient[];
  steps: string[];
};

export type MealSlotName = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export type MealSlot = {
  id: string;
  slot: MealSlotName;
  recipeId: string;
  swaps?: { vegetarian?: string; vegan?: string };
};

export type Exercise = {
  id: string;
  name: string;
  cue: string;
  sets: number;
  reps: string;
  restSec: number;
  last: { weight: number; reps: number } | null;
};

export type TrainingDay = {
  name: string;
  focus: string;
  minutes: number;
  rest?: boolean;
  exercises: Exercise[];
  meals: MealSlot[];
};

export type Program = {
  id: string;
  title: string;
  tagline: string;
  description: string;
  creatorId: string;
  goal: Goal;
  level: Level;
  weeks: number;
  daysPerWeek: number;
  equipment: Equipment;
  price: number;
  includes: string[];
  cover: { from: string; to: string };
  days: TrainingDay[];
  tags?: string[];
  mealPrep?: string;
  freePreview?: boolean;
};

export type Person = {
  id: string;
  name: string;
  handle: string;
  hue: number;
  kind: 'creator' | 'lifter';
  focus: string;
  bio: string;
};

export type Comment = {
  id: string;
  authorId: string;
  text: string;
  time: string;
  replyTo?: string;
};

export type PostKind = 'workout' | 'pr' | 'meal' | 'form' | 'note' | 'progress';

export type FeedPost = {
  id: string;
  programId: string;
  authorId: string;
  kind: PostKind;
  pinned?: boolean;
  time: string;
  text: string;
  kudos: number;
  stats?: { label: string; value: string }[];
  image?: string;
  comments: Comment[];
};

export type DraftExercise = {
  id: string;
  name: string;
  cue: string;
  sets: number;
  reps: string;
  restSec: number;
  note?: string;
};

export type DraftSession = {
  id: string;
  name: string;
  focus: string;
  exercises: DraftExercise[];
};

export type CreatorDraft = {
  title: string;
  tagline: string;
  description: string;
  goal: Goal;
  tags: string[];
  level: Level;
  weeks: number;
  daysPerWeek: number;
  equipment: Equipment;
  price: number;
  published: boolean;
  freePreview: boolean;
  discountCode: string;
  sessions: DraftSession[];
  mealPlan: string[][];
  mealPrep: string;
  recipeName: string;
  recipeMinutes: number;
  recipeServings: number;
  recipeIngredients: string;
  recipeSteps: string;
};

export type CreatorProfile = {
  setup: boolean;
  displayName: string;
  handle: string;
  bio: string;
  goals: string[];
  styles: string[];
  equipment: string[];
  levels: Level[];
  payoutName: string;
  payoutCadence: 'weekly' | 'monthly';
};

export type Profile = {
  name: string;
  role: Role;
  goal: Goal;
  experience: Experience;
  daysPerWeek: number;
  equipment: Equipment;
  diet: Diet;
  allergies: string[];
  bio: string;
  photosPrivate: boolean;
  gender: Gender;
  units: Units;
  heightCm: number;
  weightKg: number;
  bodyStatsSet: boolean;
};

export type SetEntry = { weight: number; reps: number; done: boolean };

export type SessionLog = {
  sets: Record<string, SetEntry[]>;
  completed: boolean;
  seeded?: boolean;
  startedAt?: number;
  finishedAt?: number;
};

export type AddedGrocery = { id: string; weekKey: string; name: string; aisle: string };

export type PR = {
  id: string;
  exercise: string;
  weight: number;
  reps: number;
  detail: string;
};

export type Persisted = {
  version: 1;
  onboarded: boolean;
  profile: Profile;
  activeProgramId: string | null;
  ownedIds: string[];
  week: number;
  logs: Record<string, SessionLog>;
  meals: Record<string, { eaten: boolean; photo?: string }>;
  servings: Record<string, number>;
  groceryChecked: Record<string, boolean>;
  groceryRemoved: string[];
  groceryAdded: AddedGrocery[];
  kudos: Record<string, boolean>;
  extraComments: Record<string, Comment[]>;
  hiddenPostIds: string[];
  blockedAuthorIds: string[];
  userPosts: FeedPost[];
  prs: PR[];
  notifs: { plan: boolean; social: boolean; updates: boolean; grocery: boolean };
  payoutConnected: boolean;
  profilePhoto?: string;
  progressPhotos: string[];
  draft: CreatorDraft;
  extraDrafts: Record<string, CreatorDraft>;
  creator: CreatorProfile;
  creatorSeeded: boolean;
  weightLog: WeightEntry[];
  liftLog: LiftEntry[];
  statsSeeded: boolean;
};

export type Screen =
  | { name: 'splash' }
  | { name: 'onboarding' }
  | { name: 'today' }
  | { name: 'discover' }
  | { name: 'feed' }
  | { name: 'grocery' }
  | { name: 'profile' }
  | { name: 'week' }
  | { name: 'day'; dayIndex: number }
  | { name: 'workout'; programId: string; week: number; dayIndex: number }
  | { name: 'recipe'; recipeId: string }
  | { name: 'program'; programId: string }
  | { name: 'checkout'; programId: string }
  | { name: 'creator'; creatorId: string }
  | { name: 'post'; postId: string }
  | { name: 'notifications' }
  | { name: 'studio'; programId?: string }
  | { name: 'payouts' }
  | { name: 'role' }
  | { name: 'creatorSetup' }
  | { name: 'creatorSettings' }
  | { name: 'dashboard' }
  | { name: 'programs' }
  | { name: 'earnings' };

export type TabName = 'today' | 'discover' | 'feed' | 'grocery' | 'profile' | 'dashboard' | 'programs' | 'earnings';
