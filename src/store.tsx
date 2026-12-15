import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { SEED_PROGRAM_ID, DRAFT_ID, blankDraft, defaultDraft, defaultMealPlan, seedDraft } from './data';
import { DEFAULT_BODY, seedSample, todayStr, upsertWeight } from './bodyStats';
import { defaultBio, getProgram, isMine, seedHistory, seedPrs, uid } from './logic';
import type {
  Comment,
  CreatorDraft,
  CreatorProfile,
  Role,
  LiftId,
  Gender,
  FeedPost,
  Persisted,
  PR,
  Profile,
  SessionLog,
  SetEntry,
} from './types';

const KEY = 'forgely.v1';

export type Celebration = {
  tone: 'pr' | 'done';
  kicker: string;
  title: string;
  exercise: string;
  big: string;
  sub: string;
  post: FeedPost;
};

export function initialState(): Persisted {
  return {
    version: 1,
    onboarded: false,
    profile: {
      name: '',
      role: 'lifter',
      goal: 'muscle',
      experience: 'some',
      daysPerWeek: 4,
      equipment: 'full',
      diet: 'any',
      allergies: [],
      bio: '',
      photosPrivate: true,
      gender: DEFAULT_BODY.gender,
      units: DEFAULT_BODY.units,
      heightCm: DEFAULT_BODY.heightCm,
      weightKg: DEFAULT_BODY.weightKg,
      bodyStatsSet: false,
    },
    activeProgramId: null,
    ownedIds: [],
    week: 4,
    logs: {},
    meals: {},
    servings: {},
    groceryChecked: {},
    groceryRemoved: [],
    groceryAdded: [],
    kudos: {},
    extraComments: {},
    hiddenPostIds: [],
    blockedAuthorIds: [],
    userPosts: [],
    prs: [],
    notifs: { plan: true, social: true, updates: true, grocery: true },
    payoutConnected: false,
    progressPhotos: [],
    draft: structuredClone(defaultDraft),
    extraDrafts: {},
    creator: defaultCreator(),
    creatorSeeded: false,
    weightLog: [],
    liftLog: [],
    statsSeeded: false,
  };
}

export function defaultCreator(): CreatorProfile {
  return {
    setup: false,
    displayName: '',
    handle: '',
    bio: '',
    goals: [],
    styles: [],
    equipment: [],
    levels: ['beginner', 'intermediate'],
    payoutName: '',
    payoutCadence: 'monthly',
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeDraft(raw: any, fallback: CreatorDraft): CreatorDraft {
  const base = blankDraft();
  const merged: CreatorDraft = { ...base, ...(raw ?? {}) };
  const legacy = raw ?? {};
  if (!Array.isArray(raw?.sessions) || !raw.sessions.length) {
    merged.sessions = [
      {
        id: 'draft-sess-a',
        name: legacy.dayName || 'Day 1',
        focus: legacy.dayFocus || '',
        exercises: Array.isArray(legacy.exercises) && legacy.exercises.length ? legacy.exercises : fallback.sessions[0]?.exercises ?? [],
      },
    ];
  }
  if (!Array.isArray(merged.tags)) merged.tags = [];
  const planOk = Array.isArray(merged.mealPlan) && merged.mealPlan.length === 7 && merged.mealPlan.every((day) => Array.isArray(day) && day.length === 4);
  if (!planOk) merged.mealPlan = defaultMealPlan();
  if (typeof merged.mealPrep !== 'string') merged.mealPrep = '';
  for (const key of ['dayName', 'dayFocus', 'exercises'] as const) delete (merged as unknown as Record<string, unknown>)[key];
  return merged;
}

function loadState(): Persisted {
  const base = initialState();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    if (!parsed || parsed.version !== 1) return base;
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...parsed.profile },
      notifs: { ...base.notifs, ...parsed.notifs },
      draft: normalizeDraft(parsed.draft ?? base.draft, base.draft),
      extraDrafts: Object.fromEntries(Object.entries(parsed.extraDrafts ?? {}).map(([id, draft]) => [id, normalizeDraft(draft, base.draft)])),
      creator: { ...base.creator, ...(parsed.creator ?? {}) },
      creatorSeeded: parsed.creatorSeeded ?? false,
      weightLog: Array.isArray(parsed.weightLog) ? parsed.weightLog : [],
      liftLog: Array.isArray(parsed.liftLog) ? parsed.liftLog : [],
      statsSeeded: parsed.statsSeeded ?? false,
      progressPhotos: parsed.progressPhotos ?? [],
      userPosts: parsed.userPosts ?? [],
      prs: parsed.prs ?? [],
      logs: parsed.logs ?? {},
      meals: parsed.meals ?? {},
      servings: parsed.servings ?? {},
      groceryChecked: parsed.groceryChecked ?? {},
      groceryRemoved: parsed.groceryRemoved ?? [],
      groceryAdded: parsed.groceryAdded ?? [],
      kudos: parsed.kudos ?? {},
      extraComments: parsed.extraComments ?? {},
      hiddenPostIds: parsed.hiddenPostIds ?? [],
      blockedAuthorIds: parsed.blockedAuthorIds ?? [],
      ownedIds: parsed.ownedIds ?? [],
    };
  } catch {
    return base;
  }
}

function seedFor(current: Persisted, profile: Profile) {
  return seedSample(profile.experience, profile.weightKg || current.profile.weightKg);
}

function onboardStats(current: Persisted, profile: Profile): Pick<Persisted, 'weightLog' | 'liftLog' | 'statsSeeded'> {
  let weightLog = current.weightLog;
  let liftLog = current.liftLog;
  let statsSeeded = current.statsSeeded;
  if (!statsSeeded) {
    const seed = seedFor(current, profile);
    weightLog = [...weightLog, ...seed.weightLog];
    liftLog = [...liftLog, ...seed.liftLog];
    statsSeeded = true;
  }
  if (profile.bodyStatsSet) {
    const real = weightLog.filter((entry) => !entry.sample).sort((a, b) => a.date.localeCompare(b.date));
    const latest = real[real.length - 1];
    if (!latest) weightLog = upsertWeight(weightLog, todayStr(), profile.weightKg, 'w-onboard');
    else if (Math.abs(latest.kg - profile.weightKg) > 0.04) weightLog = upsertWeight(weightLog, todayStr(), profile.weightKg);
  }
  return { weightLog, liftLog, statsSeeded };
}

type StoreValue = {
  state: Persisted;
  toast: string | null;
  storageWarning: boolean;
  celebration: Celebration | null;
  notify: (message: string) => void;
  setCelebration: (value: Celebration | null) => void;
  onboard: (profile: Profile) => void;
  setBody: (patch: { gender?: Gender; heightCm?: number; weightKg?: number }) => void;
  addWeight: (date: string, kg: number) => void;
  deleteWeight: (id: string) => void;
  addLift: (lift: LiftId, date: string, weightLb: number, reps: number) => void;
  deleteLift: (id: string) => void;
  clearSampleStats: () => void;
  seedStats: () => void;
  patchProfile: (patch: Partial<Profile>) => void;
  startProgram: (programId: string, price: number, weeks: number, purchase?: boolean) => void;
  setWeek: (week: number) => void;
  saveSession: (key: string, log: SessionLog) => void;
  patchSet: (key: string, exerciseId: string, index: number, patch: Partial<SetEntry>, seed: SessionLog) => void;
  finishSession: (key: string, seed: SessionLog, prs: PR[]) => void;
  toggleMeal: (key: string) => void;
  setMealPhoto: (key: string, photo: string) => void;
  setServings: (recipeId: string, servings: number) => void;
  toggleGrocery: (key: string) => void;
  removeGrocery: (key: string) => void;
  addGrocery: (name: string, currentWeekKey: string) => void;
  toggleKudos: (postId: string) => void;
  addComment: (postId: string, text: string, replyTo?: string) => void;
  hidePost: (postId: string) => void;
  blockAuthor: (authorId: string) => void;
  addPost: (post: FeedPost) => void;
  updateDraft: (id: string, update: (draft: CreatorDraft) => CreatorDraft) => void;
  patchDraft: (patch: Partial<CreatorDraft>, id?: string) => void;
  setPublished: (published: boolean, id?: string) => void;
  addProgram: (id: string, draft: CreatorDraft) => void;
  deleteProgram: (id: string) => void;
  patchCreator: (patch: Partial<CreatorProfile>) => void;
  completeCreatorSetup: (creator: CreatorProfile) => void;
  setRole: (role: Role) => void;
  patchNotifs: (patch: Partial<Persisted['notifs']>) => void;
  setPayoutConnected: (connected: boolean) => void;
  setProfilePhoto: (photo?: string) => void;
  addProgressPhoto: (photo: string) => void;
  removeProgressPhoto: (index: number) => void;
  reset: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(() => loadState());
  const [toast, setToast] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState(false);
  const [celebration, setCelebration] = useState<Celebration | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      setStorageWarning(false);
    } catch {
      setStorageWarning(true);
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = (message: string) => setToast(message);

  const value: StoreValue = {
    state,
    toast,
    storageWarning,
    celebration,
    notify,
    setCelebration,
    onboard: (profile) => {
      setState((current) => ({
        ...current,
        onboarded: true,
        profile: {
          ...profile,
          name: profile.name.trim(),
          bio: current.profile.bio.trim() ? current.profile.bio : defaultBio(profile.goal),
          photosPrivate: current.onboarded ? current.profile.photosPrivate : true,
        },
        prs: [...current.prs.filter((pr) => !pr.id.startsWith('seed-')), ...seedPrs(profile.experience)],
        ...onboardStats(current, profile),
      }));
    },
    setBody: (patch) => {
      setState((current) => {
        const profile = { ...current.profile, ...patch, bodyStatsSet: true };
        const seed: Partial<ReturnType<typeof seedFor>> = current.statsSeeded ? {} : seedFor(current, profile);
        let weightLog = [...current.weightLog, ...(seed.weightLog ?? [])];
        if (patch.weightKg !== undefined && Math.abs(patch.weightKg - current.profile.weightKg) > 0.04 || !current.profile.bodyStatsSet) {
          weightLog = upsertWeight(weightLog, todayStr(), profile.weightKg, weightLog.some((e) => !e.sample) ? undefined : 'w-onboard');
        }
        return { ...current, profile, weightLog, liftLog: [...current.liftLog, ...(seed.liftLog ?? [])], statsSeeded: true };
      });
    },
    addWeight: (date, kg) => {
      setState((current) => {
        const weightLog = upsertWeight(current.weightLog, date, kg);
        const latest = [...weightLog].sort((a, b) => a.date.localeCompare(b.date)).pop();
        return {
          ...current,
          weightLog,
          profile: latest ? { ...current.profile, weightKg: latest.kg } : current.profile,
        };
      });
    },
    deleteWeight: (id) => {
      setState((current) => {
        const weightLog = current.weightLog.filter((entry) => entry.id !== id);
        const latest = [...weightLog].sort((a, b) => a.date.localeCompare(b.date)).pop();
        return { ...current, weightLog, profile: latest ? { ...current.profile, weightKg: latest.kg } : current.profile };
      });
    },
    addLift: (lift, date, weightLb, reps) => {
      setState((current) => ({
        ...current,
        liftLog: [...current.liftLog, { id: uid('lift'), lift, date, weight: Math.round(weightLb * 10) / 10, reps }],
      }));
    },
    deleteLift: (id) => setState((current) => ({ ...current, liftLog: current.liftLog.filter((entry) => entry.id !== id) })),
    clearSampleStats: () => {
      setState((current) => ({
        ...current,
        weightLog: current.weightLog.filter((entry) => !entry.sample),
        liftLog: current.liftLog.filter((entry) => !entry.sample),
        statsSeeded: true,
      }));
    },
    seedStats: () => {
      setState((current) => {
        if (current.statsSeeded) return current;
        const seed = seedFor(current, current.profile);
        return {
          ...current,
          weightLog: [...current.weightLog, ...(seed.weightLog ?? [])],
          liftLog: [...current.liftLog, ...(seed.liftLog ?? [])],
          statsSeeded: true,
        };
      });
    },
    patchProfile: (patch) => setState((current) => ({ ...current, profile: { ...current.profile, ...patch } })),
    startProgram: (programId, price, weeks, purchase = false) => {
      setState((current) => {
        const owned = current.ownedIds.includes(programId) || isMine(current, programId);
        if (price > 0 && !owned && !purchase) return current;
        const program = getProgram(current, programId);
        const switching = current.activeProgramId !== programId;
        const week = Math.min(weeks, Math.max(1, switching ? Math.min(4, weeks) : current.week));
        const hasLogs = Object.keys(current.logs).some((key) => key.startsWith(`${programId}:`));
        const seeded = !hasLogs && program ? seedHistory(program, week, current.profile.experience) : {};
        return {
          ...current,
          ownedIds: Array.from(new Set([...current.ownedIds, programId])),
          activeProgramId: programId,
          week,
          logs: { ...seeded, ...current.logs },
        };
      });
    },
    setWeek: (week) => {
      setState((current) => {
        const program = getProgram(current, current.activeProgramId);
        const max = program?.weeks ?? 12;
        return { ...current, week: Math.min(max, Math.max(1, Math.round(week))) };
      });
    },
    saveSession: (key, log) => setState((current) => ({ ...current, logs: { ...current.logs, [key]: log } })),
    patchSet: (key, exerciseId, index, patch, seed) => {
      setState((current) => {
        const base = current.logs[key] ?? seed;
        const sets = (base.sets[exerciseId] ?? []).map((set, setIndex) => (setIndex === index ? { ...set, ...patch } : set));
        return {
          ...current,
          logs: {
            ...current.logs,
            [key]: {
              ...base,
              startedAt: base.startedAt ?? Date.now(),
              sets: { ...base.sets, [exerciseId]: sets },
            },
          },
        };
      });
    },
    finishSession: (key, seed, prs) => {
      setState((current) => {
        const base = current.logs[key] ?? seed;
        if (base.completed) return { ...current, logs: { ...current.logs, [key]: base } };
        const slim: PR[] = prs.map((pr) => ({
          id: pr.id,
          exercise: pr.exercise,
          weight: pr.weight,
          reps: pr.reps,
          detail: pr.detail,
        }));
        return {
          ...current,
          logs: { ...current.logs, [key]: { ...base, completed: true, finishedAt: Date.now() } },
          prs: [...slim, ...current.prs],
        };
      });
    },
    toggleMeal: (key) => {
      setState((current) => {
        const meal = current.meals[key] ?? { eaten: false };
        return { ...current, meals: { ...current.meals, [key]: { ...meal, eaten: !meal.eaten } } };
      });
    },
    setMealPhoto: (key, photo) => {
      setState((current) => {
        const meal = current.meals[key] ?? { eaten: false };
        return { ...current, meals: { ...current.meals, [key]: { ...meal, eaten: true, photo } } };
      });
    },
    setServings: (recipeId, servings) => {
      const next = Math.min(8, Math.max(1, Math.round(servings)));
      setState((current) => ({ ...current, servings: { ...current.servings, [recipeId]: next } }));
    },
    toggleGrocery: (key) => {
      setState((current) => ({
        ...current,
        groceryChecked: { ...current.groceryChecked, [key]: !current.groceryChecked[key] },
      }));
    },
    removeGrocery: (key) => {
      setState((current) => {
        if (key.startsWith('added:')) {
          const id = key.slice('added:'.length);
          return { ...current, groceryAdded: current.groceryAdded.filter((item) => item.id !== id) };
        }
        return { ...current, groceryRemoved: Array.from(new Set([...current.groceryRemoved, key])) };
      });
    },
    addGrocery: (name, currentWeekKey) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setState((current) => ({
        ...current,
        groceryAdded: [...current.groceryAdded, { id: uid('item'), weekKey: currentWeekKey, name: trimmed, aisle: 'Other' }],
      }));
    },
    toggleKudos: (postId) => {
      setState((current) => ({ ...current, kudos: { ...current.kudos, [postId]: !current.kudos[postId] } }));
    },
    addComment: (postId, text, replyTo) => {
      const body = text.trim();
      if (!body) return;
      const comment: Comment = { id: uid('c'), authorId: 'me', text: body, time: 'Just now', replyTo };
      setState((current) => ({
        ...current,
        extraComments: {
          ...current.extraComments,
          [postId]: [...(current.extraComments[postId] ?? []), comment],
        },
      }));
    },
    hidePost: (postId) => {
      setState((current) => ({ ...current, hiddenPostIds: Array.from(new Set([...current.hiddenPostIds, postId])) }));
    },
    blockAuthor: (authorId) => {
      if (authorId === 'me') return;
      setState((current) => ({
        ...current,
        blockedAuthorIds: Array.from(new Set([...current.blockedAuthorIds, authorId])),
      }));
    },
    addPost: (post) => {
      setState((current) => {
        if (current.userPosts.some((item) => item.id === post.id)) return current;
        return { ...current, userPosts: [post, ...current.userPosts] };
      });
    },
updateDraft: (id, update) => {
      setState((current) => {
        if (id === DRAFT_ID) return { ...current, draft: update(current.draft) };
        const found = current.extraDrafts[id];
        if (!found) return current;
        return { ...current, extraDrafts: { ...current.extraDrafts, [id]: update(found) } };
      });
    },
    patchDraft: (patch, id = DRAFT_ID) => {
      setState((current) => {
        if (id === DRAFT_ID) return { ...current, draft: { ...current.draft, ...patch } };
        const found = current.extraDrafts[id];
        if (!found) return current;
        return { ...current, extraDrafts: { ...current.extraDrafts, [id]: { ...found, ...patch } } };
      });
    },
    setPublished: (published, id = DRAFT_ID) => {
      setState((current) => {
        if (id === DRAFT_ID) return { ...current, draft: { ...current.draft, published } };
        const found = current.extraDrafts[id];
        if (!found) return current;
        return { ...current, extraDrafts: { ...current.extraDrafts, [id]: { ...found, published } } };
      });
    },
    addProgram: (id, draft) => {
      setState((current) => ({ ...current, extraDrafts: { ...current.extraDrafts, [id]: draft } }));
    },
    deleteProgram: (id) => {
      setState((current) => {
        if (id === DRAFT_ID || !current.extraDrafts[id]) return current;
        const next = { ...current.extraDrafts };
        delete next[id];
        return { ...current, extraDrafts: next, activeProgramId: current.activeProgramId === id ? null : current.activeProgramId };
      });
    },
    patchCreator: (patch) => setState((current) => ({ ...current, creator: { ...current.creator, ...patch } })),
    completeCreatorSetup: (creator) => {
      setState((current) => {
        const name = creator.displayName.trim() || current.profile.name;
        const seeded = current.creatorSeeded;
        const extra = seeded ? current.extraDrafts : { ...current.extraDrafts, [SEED_PROGRAM_ID]: seedDraft() };
        const level = creator.levels.includes('advanced') && creator.levels.length === 1 ? 'advanced' : creator.levels.includes('beginner') && creator.levels.length === 1 ? 'new' : 'some';
        return {
          ...current,
          onboarded: true,
          creator: { ...creator, setup: true, displayName: name },
          creatorSeeded: true,
          extraDrafts: extra,
          profile: {
            ...current.profile,
            name,
            role: 'creator',
            bio: creator.bio.trim() || current.profile.bio,
            experience: current.onboarded ? current.profile.experience : level,
          },
          prs: current.onboarded ? current.prs : seedPrs(level),
        };
      });
    },
    setRole: (role) => setState((current) => ({ ...current, profile: { ...current.profile, role } })),
        patchNotifs: (patch) => setState((current) => ({ ...current, notifs: { ...current.notifs, ...patch } })),
    setPayoutConnected: (connected) => setState((current) => ({ ...current, payoutConnected: connected })),
    setProfilePhoto: (photo) => {
      setState((current) => {
        const next = { ...current, profilePhoto: photo };
        if (!photo) delete next.profilePhoto;
        return next;
      });
    },
    addProgressPhoto: (photo) => {
      setState((current) => ({ ...current, progressPhotos: [...current.progressPhotos, photo].slice(-4) }));
    },
    removeProgressPhoto: (index) => {
      setState((current) => ({ ...current, progressPhotos: current.progressPhotos.filter((_, item) => item !== index) }));
    },
    reset: () => {
      setCelebration(null);
      setToast(null);
      setState(initialState());
    },
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error('Store missing');
  return value;
}
