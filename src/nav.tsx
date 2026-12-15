import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useStore } from './store';
import type { Screen, TabName } from './types';

type Motion = 'push' | 'pop' | 'fade';

type NavValue = {
  screen: Screen;
  stack: Screen[];
  motion: Motion;
  canBack: boolean;
  push: (screen: Screen) => void;
  back: () => void;
  tab: (name: TabName) => void;
  reset: (screen: Screen) => void;
};

const NavContext = createContext<NavValue | null>(null);

export const TAB_SCREENS = new Set<Screen['name']>(['today', 'discover', 'feed', 'grocery', 'profile', 'week', 'dashboard', 'programs', 'earnings']);

export function screenKey(screen: Screen): string {
  switch (screen.name) {
    case 'day':
      return `day-${screen.dayIndex}`;
    case 'workout':
      return `workout-${screen.programId}-${screen.week}-${screen.dayIndex}`;
    case 'recipe':
      return `recipe-${screen.recipeId}`;
    case 'program':
      return `program-${screen.programId}`;
    case 'checkout':
      return `checkout-${screen.programId}`;
    case 'creator':
      return `creator-${screen.creatorId}`;
    case 'post':
      return `post-${screen.postId}`;
    case 'studio':
      return `studio-${screen.programId ?? 'my-draft'}`;
    default:
      return screen.name;
  }
}

export function NavProvider({ children }: { children: ReactNode }) {
  const { state } = useStore();
  const [stack, setStack] = useState<Screen[]>(() =>
    state.onboarded ? [state.profile.role === 'creator' && state.creator.setup ? { name: 'dashboard' } : { name: 'today' }] : [{ name: 'splash' }],
  );
  const [motion, setMotion] = useState<Motion>('fade');

  const value = useMemo<NavValue>(() => {
    const screen = stack[stack.length - 1] ?? { name: 'splash' };
    return {
      screen,
      stack,
      motion,
      canBack: stack.length > 1,
      push: (next) => {
        setMotion('push');
        setStack((current) => [...current, next]);
      },
      back: () => {
        setMotion('pop');
        setStack((current) => (current.length > 1 ? current.slice(0, -1) : current));
      },
      tab: (name) => {
        setMotion('fade');
        setStack([{ name }]);
      },
      reset: (next) => {
        setMotion('fade');
        setStack([next]);
      },
    };
  }, [motion, stack]);

  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useNav(): NavValue {
  const value = useContext(NavContext);
  if (!value) throw new Error('Nav missing');
  return value;
}
