import { Component, useEffect, type ReactNode } from 'react';
import { Btn, TabBar } from './components';
import { TAB_SCREENS, screenKey, useNav } from './nav';
import { Checkout, CreatorPage, Discover, ProgramDetail } from './screens/Discover';
import { Feed, PostDetail } from './screens/Feed';
import { Grocery, Recipe } from './screens/Meals';
import { Onboarding, Splash } from './screens/Onboarding';
import { Notifications, Profile } from './screens/Profile';
import { CreatorCommunity, CreatorProfileScreen, CreatorSettings, CreatorSetup, Dashboard, Earnings, Programs, RoleChoice } from './screens/Creator';
import { Studio } from './screens/Studio';
import { Day, Today, Week } from './screens/Today';
import { Workout } from './screens/Workout';
import { NavProvider } from './nav';
import { StoreProvider, useStore, type Celebration } from './store';
import type { Screen } from './types';
import { DRAFT_ID } from './data';

export function App() {
  return (
    <StoreProvider>
      <NavProvider>
        <Boundary>
          <Shell />
        </Boundary>
      </NavProvider>
    </StoreProvider>
  );
}

function Shell() {
  const nav = useNav();
  const store = useStore();
  const showTabs = TAB_SCREENS.has(nav.screen.name);

  useEffect(() => {
    const titles: Record<Screen['name'], string> = {
      splash: 'Forgely',
      onboarding: 'Get started',
      today: 'Today',
      discover: 'Discover',
      feed: 'Feed',
      grocery: 'Grocery',
      profile: 'You',
      week: 'This week',
      day: 'Day',
      workout: 'Session',
      recipe: 'Recipe',
      program: 'Program',
      checkout: 'Checkout',
      creator: 'Creator',
      post: 'Post',
      notifications: 'Notifications',
      studio: 'Studio',
      payouts: 'Earnings',
      role: 'Welcome',
      creatorSetup: 'Creator setup',
      creatorSettings: 'Creator settings',
      dashboard: 'Dashboard',
      programs: 'Programs',
      earnings: 'Earnings',
    };
    document.title = `${titles[nav.screen.name]} · Forgely`;
  }, [nav.screen]);

  const creatorTheme = (store.state.profile.role === 'creator' && store.state.onboarded) || nav.screen.name === 'creatorSetup';

  return (
    <div className="stage">
      <div className={`phone ${creatorTheme ? 'creator' : ''}`}>
        <div key={screenKey(nav.screen)} className={`scroll ${showTabs ? 'has-tabs' : ''}`} data-motion={nav.motion}>
          {renderScreen(nav.screen, store.state.profile.role)}
        </div>
        {showTabs ? <TabBar /> : null}
        {store.storageWarning ? <p className="storage-banner">This phone is out of room for more photos.</p> : null}
        {store.toast ? (
          <div className={`toast ${showTabs ? 'up' : ''}`} role="status">
            {store.toast}
          </div>
        ) : null}
        {store.celebration ? <CelebrationView data={store.celebration} /> : null}
      </div>
    </div>
  );
}

function renderScreen(screen: Screen, role: string) {
  switch (screen.name) {
    case 'splash':
      return <Splash />;
    case 'onboarding':
      return <Onboarding />;
    case 'today':
      return <Today />;
    case 'discover':
      return <Discover />;
    case 'feed':
      return role === 'creator' ? <CreatorCommunity /> : <Feed />;
    case 'grocery':
      return <Grocery />;
    case 'profile':
      return role === 'creator' ? <CreatorProfileScreen /> : <Profile />;
    case 'week':
      return <Week />;
    case 'day':
      return <Day dayIndex={screen.dayIndex} />;
    case 'workout':
      return <Workout programId={screen.programId} week={screen.week} dayIndex={screen.dayIndex} />;
    case 'recipe':
      return <Recipe recipeId={screen.recipeId} />;
    case 'program':
      return <ProgramDetail programId={screen.programId} />;
    case 'checkout':
      return <Checkout programId={screen.programId} />;
    case 'creator':
      return <CreatorPage creatorId={screen.creatorId} />;
    case 'post':
      return <PostDetail postId={screen.postId} />;
    case 'notifications':
      return <Notifications />;
    case 'studio':
      return <Studio key={screen.programId ?? DRAFT_ID} programId={screen.programId ?? DRAFT_ID} />;
    case 'payouts':
    case 'earnings':
      return <Earnings />;
    case 'role':
      return <RoleChoice />;
    case 'creatorSetup':
      return <CreatorSetup />;
    case 'creatorSettings':
      return <CreatorSettings />;
    case 'dashboard':
      return <Dashboard />;
    case 'programs':
      return <Programs />;
    default: {
      const neverScreen: never = screen;
      return neverScreen;
    }
  }
}

function CelebrationView({ data }: { data: Celebration }) {
  const { addPost, setCelebration } = useStore();
  const nav = useNav();
  return (
    <div className={`celebrate ${data.tone === 'pr' ? 'is-pr' : ''}`} role="dialog" aria-label={data.kicker}>
      <div className="burst" aria-hidden="true" />
      <p className="kicker">{data.kicker}</p>
      <p className="celebrate-session">{data.exercise}</p>
      <h2>{data.title}</h2>
      <p className="celebrate-big">{data.big}</p>
      <p className="lede">{data.sub}</p>
      <Btn
        className="btn-full"
        onClick={() => {
          addPost(data.post);
          setCelebration(null);
          nav.tab('feed');
        }}
      >
        Share to the feed
      </Btn>
      <Btn
        variant="ghost"
        className="btn-full"
        onClick={() => {
          setCelebration(null);
          nav.tab('today');
        }}
      >
        Not now
      </Btn>
    </div>
  );
}

class Boundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };

  static getDerivedStateFromError(error: Error) {
    return { error: error.message || 'Something broke' };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="stage">
        <div className="phone crash">
          <h1>Forgely hit a snag</h1>
          <p>{this.state.error}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              localStorage.removeItem('forgely.v1');
              location.reload();
            }}
          >
            Reset this phone
          </button>
        </div>
      </div>
    );
  }
}
