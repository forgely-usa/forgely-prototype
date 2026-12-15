import { useEffect, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { usd } from './logic';
import { useNav, TAB_SCREENS } from './nav';
import { useStore } from './store';
import type { Person, Program, TabName } from './types';

type IconName =
  | 'back'
  | 'flame'
  | 'compass'
  | 'feed'
  | 'bag'
  | 'user'
  | 'bell'
  | 'check'
  | 'plus'
  | 'close'
  | 'chevron'
  | 'pin'
  | 'chat'
  | 'more'
  | 'camera'
  | 'play'
  | 'chart'
  | 'grid'
  | 'coin'
  | 'swap';

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };
  switch (name) {
    case 'back':
      return (
        <svg {...props}>
          <path d="M15 5 8 12l7 7" />
        </svg>
      );
    case 'flame':
      return (
        <svg {...props}>
          <path d="M12 21c3.6 0 6-2.4 6-5.6 0-3.4-2.4-5.2-2.6-8.2-.9 1.5-1.3 2.6-2.2 3.2.2-2.6-.6-4.6-2.2-6.4-1 3.2-3.6 5-4.4 8.2C5.8 14.6 8 21 12 21Z" />
        </svg>
      );
    case 'compass':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8" />
          <path d="m14.8 9.2-1.3 4.3-4.3 1.3 1.3-4.3 4.3-1.3Z" />
        </svg>
      );
    case 'feed':
      return (
        <svg {...props}>
          <path d="M5 7.5h14M5 12h9M5 16.5h12" />
        </svg>
      );
    case 'bag':
      return (
        <svg {...props}>
          <path d="M6.5 8h11l-.8 11h-9.4L6.5 8Z" />
          <path d="M9 8V6.8A3 3 0 0 1 12 4a3 3 0 0 1 3 2.8V8" />
        </svg>
      );
    case 'user':
      return (
        <svg {...props}>
          <circle cx="12" cy="9" r="3" />
          <path d="M6.5 19.2c1.2-2.4 3.1-3.5 5.5-3.5s4.3 1.1 5.5 3.5" />
        </svg>
      );
    case 'bell':
      return (
        <svg {...props}>
          <path d="M6.5 16.5h11l-.8-2.1a6 6 0 0 1-.6-2.6V10a4.6 4.6 0 0 0-9.2 0v1.8c0 .9-.2 1.8-.6 2.6l-.8 2.1Z" />
          <path d="M10 16.5a2 2 0 0 0 4 0" />
        </svg>
      );
    case 'check':
      return (
        <svg {...props}>
          <path d="m5 12 5 5 9-10" />
        </svg>
      );
    case 'plus':
      return (
        <svg {...props}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case 'close':
      return (
        <svg {...props}>
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      );
    case 'chevron':
      return (
        <svg {...props}>
          <path d="m9 5 7 7-7 7" />
        </svg>
      );
    case 'pin':
      return (
        <svg {...props}>
          <path d="M9 4.5h6l-1 6 2.5 2.5h-9L10 10.5 9 4.5Z" />
          <path d="M12 13v7" />
        </svg>
      );
    case 'chat':
      return (
        <svg {...props}>
          <path d="M6 16.5 4.5 19.5l3.4-1.2A8 8 0 1 0 6 16.5Z" />
        </svg>
      );
    case 'more':
      return (
        <svg {...props}>
          <circle cx="6" cy="12" r="1" fill="currentColor" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
          <circle cx="18" cy="12" r="1" fill="currentColor" />
        </svg>
      );
    case 'camera':
      return (
        <svg {...props}>
          <path d="M8 7.5 9.2 5.5h5.6L16 7.5h2.2v11H5.8v-11H8Z" />
          <circle cx="12" cy="12.5" r="2.6" />
        </svg>
      );
    case 'play':
      return (
        <svg {...props}>
          <path d="m9 7 8 5-8 5V7Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'chart':
      return (
        <svg {...props}>
          <path d="M5 19.5V11M10 19.5V5.5M15 19.5v-7M20 19.5V9" />
        </svg>
      );
    case 'grid':
      return (
        <svg {...props}>
          <rect x="4.5" y="4.5" width="6" height="6" rx="1.5" />
          <rect x="13.5" y="4.5" width="6" height="6" rx="1.5" />
          <rect x="4.5" y="13.5" width="6" height="6" rx="1.5" />
          <rect x="13.5" y="13.5" width="6" height="6" rx="1.5" />
        </svg>
      );
    case 'coin':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="8" />
          <path d="M14.6 9.4c-.4-.8-1.4-1.2-2.6-1.2-1.4 0-2.4.7-2.4 1.7 0 2.2 5 1 5 3.3 0 1-1 1.8-2.6 1.8-1.3 0-2.3-.5-2.7-1.4M12 6.8v1.4M12 15.8v1.4" />
        </svg>
      );
    case 'swap':
      return (
        <svg {...props}>
          <path d="M5 9h12l-3-3M19 15H7l3 3" />
        </svg>
      );
    default:
      return null;
  }
}

export function CreatorBadge({ small = false }: { small?: boolean }) {
  return <span className={`badge-creator ${small ? 'small' : ''}`}>Creator</span>;
}

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#ff6a2c" />
      <path d="M11 28h20.5l2.2 3.2H13.2L11 28Z" fill="#1a0d08" />
      <path d="M14.5 31.2h15.2v3.2H14.5z" fill="#1a0d08" />
      <path d="M18 34.4h8.2l1.1 4.2H16.8L18 34.4Z" fill="#1a0d08" />
      <path d="M31 11c3.2 2.8 3.4 6.8.2 10" stroke="#1a0d08" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <div className="wordmark">
      <Logo size={28} />
      <span>Forgely</span>
    </div>
  );
}

export function Btn({
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'tiny' | 'danger' }) {
  return <button type={type} className={`btn btn-${variant} ${className ?? ''}`} {...props} />;
}

export function TopBar({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  const nav = useNav();
  return (
    <header className="topbar">
      {nav.canBack ? (
        <button type="button" className="icon-btn" onClick={nav.back} aria-label="Back">
          <Icon name="back" />
        </button>
      ) : (
        <span className="icon-spacer" />
      )}
      <div className="topbar-copy">
        {title ? <h1>{title}</h1> : null}
        {sub ? <p>{sub}</p> : null}
      </div>
      <div className="topbar-right">{right}</div>
    </header>
  );
}

const TABS: { id: TabName; label: string; icon: IconName }[] = [
  { id: 'today', label: 'Today', icon: 'flame' },
  { id: 'discover', label: 'Discover', icon: 'compass' },
  { id: 'feed', label: 'Feed', icon: 'feed' },
  { id: 'grocery', label: 'Grocery', icon: 'bag' },
  { id: 'profile', label: 'You', icon: 'user' },
];

const CREATOR_TABS: { id: TabName; label: string; icon: IconName }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'chart' },
  { id: 'programs', label: 'Programs', icon: 'grid' },
  { id: 'feed', label: 'Community', icon: 'chat' },
  { id: 'earnings', label: 'Earnings', icon: 'coin' },
  { id: 'profile', label: 'Profile', icon: 'user' },
];

export function TabBar() {
  const nav = useNav();
  const { state } = useStore();
  const root = nav.stack[0];
  const active = root && TAB_SCREENS.has(root.name) ? root.name : nav.screen.name;
  const tabs = state.profile.role === 'creator' ? CREATOR_TABS : TABS;
  return (
    <nav className={`tabs ${state.profile.role === 'creator' ? 'creator-tabs' : ''}`} aria-label="Primary">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`tab ${active === tab.id ? 'on' : ''}`}
          aria-current={active === tab.id ? 'page' : undefined}
          onClick={() => nav.tab(tab.id)}
        >
          <Icon name={tab.icon} size={22} />
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="sheet-root">
      <button type="button" className="sheet-backdrop" aria-label="Close" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-handle" />
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function Avatar({ person, photo, size = 40 }: { person: Pick<Person, 'name' | 'hue'>; photo?: string; size?: number }) {
  const initials = person.name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const style = photo
    ? undefined
    : { background: `linear-gradient(145deg, hsl(${person.hue} 62% 46%), hsl(${(person.hue + 24) % 360} 48% 28%))` };
  return (
    <span className="avatar" style={{ width: size, height: size, ...style }} aria-hidden="true">
      {photo ? <img src={photo} alt="" /> : initials}
    </span>
  );
}

export function Plate({ colors, large = false }: { colors: [string, string, string]; large?: boolean }) {
  return (
    <span className={`plate ${large ? 'plate-lg' : ''}`} aria-hidden="true">
      <i style={{ background: colors[0] }} />
      <i style={{ background: colors[1] }} />
      <i style={{ background: colors[2] }} />
    </span>
  );
}

export function Cover({ program, hero = false }: { program: Program; hero?: boolean }) {
  const style = { '--from': program.cover.from, '--to': program.cover.to } as CSSProperties;
  return (
    <div className={`cover ${hero ? 'cover-hero' : ''}`} style={style}>
      <svg className="cover-motif" viewBox="0 0 200 120" aria-hidden="true">
        <path d="M16 96 72 36l52 60" />
        <path d="M78 96 138 28l52 68" />
      </svg>
      <div className="cover-shade" />
      <div className="cover-copy">
        <span className="pill">{program.price === 0 ? 'Free' : usd(program.price)}</span>
        {hero ? (
          <>
            <h1>{program.title}</h1>
            <p>
              {program.weeks} weeks · {program.daysPerWeek} days
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      <p>{body}</p>
      {action}
    </div>
  );
}

export function PhotoButton({ label, onPick }: { label: string; onPick: (file: File) => void }) {
  return (
    <label className="btn btn-ghost btn-tiny file-btn">
      <Icon name="camera" size={16} />
      {label}
      <input
        className="file"
        type="file"
        accept="image/*"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onPick(file);
          event.currentTarget.value = '';
        }}
      />
    </label>
  );
}

export function Ring({ done, total }: { done: number; total: number }) {
  const turn = total === 0 ? 0 : Math.min(1, done / total) * 360;
  return (
    <div className="ring" style={{ background: `conic-gradient(var(--ember) ${turn}deg, var(--ring-track, #2c261f) 0deg)` }} aria-hidden="true">
      <span>
        {done}/{total}
      </span>
    </div>
  );
}
