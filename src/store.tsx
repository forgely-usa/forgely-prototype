import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DRAFT_ID, defaultDraft } from './data';
import { defaultBio, getProgram, seedHistory, seedPrs, uid } from './logic';
import type {
  Comment,
  CreatorDraft,
  DraftExercise,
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
  };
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
      draft: {
        ...base.draft,
        ...parsed.draft,
        exercises: parsed.draft?.exercises?.length ? parsed.draft.exercises : base.draft.exercises,
      },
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

type StoreValue = {
  state: Persisted;
  toast: string | null;
  storageWarning: boolean;
  celebration: Celebration | null;
  notify: (message: string) => void;
  setCelebration: (value: Celebration | null) => void;
  onboard: (profile: Profile) => void;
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
  patchDraft: (patch: Partial<Omit<CreatorDraft, 'exercises'>>) => void;
  patchDraftExercise: (id: string, patch: Partial<DraftExercise>) => void;
  addDraftExercise: (exercise: DraftExercise) => void;
  removeDraftExercise: (id: string) => void;
  setPublished: (published: boolean) => void;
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
      }));
    },
    patchProfile: (patch) => setState((current) => ({ ...current, profile: { ...current.profile, ...patch } })),
    startProgram: (programId, price, weeks, purchase = false) => {
      setState((current) => {
        const owned = current.ownedIds.includes(programId) || programId === DRAFT_ID;
        if (price > 0 && !owned && !purchase) return current;
        const program = getProgram(current.draft, current.profile.name, programId);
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
        const program = getProgram(current.draft, current.profile.name, current.activeProgramId);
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
    patchDraft: (patch) => {
      setState((current) => ({ ...current, draft: { ...current.draft, ...patch, exercises: current.draft.exercises } }));
    },
    patchDraftExercise: (id, patch) => {
      setState((current) => ({
        ...current,
        draft: {
          ...current.draft,
          exercises: current.draft.exercises.map((exercise) => (exercise.id === id ? { ...exercise, ...patch } : exercise)),
        },
      }));
    },
    addDraftExercise: (exercise) => {
      setState((current) => ({ ...current, draft: { ...current.draft, exercises: [...current.draft.exercises, exercise] } }));
    },
    removeDraftExercise: (id) => {
      setState((current) => ({
        ...current,
        draft: { ...current.draft, exercises: current.draft.exercises.filter((exercise) => exercise.id !== id) },
      }));
    },
    setPublished: (published) => setState((current) => ({ ...current, draft: { ...current.draft, published } })),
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
