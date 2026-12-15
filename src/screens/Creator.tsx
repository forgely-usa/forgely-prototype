import { useState, type ReactNode } from 'react';
import { Avatar, Btn, Cover, CreatorBadge, Empty, Icon, Logo, TopBar } from '../components';
import { CREATOR_EQUIPMENT, SPECIALTIES, STYLES, creatorSamplePosts, goalFromTags, handleFrom, specialtyLabel } from '../creatorData';
import { creatorStats, samplePayouts, sampleSales } from '../creatorStats';
import { DRAFT_ID, blankDraft } from '../data';
import { LEVEL_LABEL, allComments, draftById, draftList, feedFor, getProgram, payoutSplit, uid, usd } from '../logic';
import { useNav } from '../nav';
import { defaultCreator, useStore } from '../store';
import type { Comment, CreatorProfile, FeedPost, Level } from '../types';
import { PostCard } from './Feed';
import { Sheet } from '../components';

const LEVELS: Level[] = ['beginner', 'intermediate', 'advanced'];

export function MultiChips({
  items,
  value,
  onChange,
}: {
  items: { id: string; label: string }[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="chips wrap">
      {items.map((item) => {
        const on = value.includes(item.id);
        return (
          <button
            key={item.id}
            type="button"
            className={`chip ${on ? 'on' : ''}`}
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((entry) => entry !== item.id) : [...value, item.id])}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function RoleChoice() {
  const { patchProfile } = useStore();
  const nav = useNav();
  const choose = (role: 'lifter' | 'creator') => {
    patchProfile({ role });
    nav.reset({ name: role === 'creator' ? 'creatorSetup' : 'onboarding' });
  };
  return (
    <section className="onboard role-choice" data-screen="role">
      <div className="role-top">
        <Logo size={44} />
        <p className="kicker">Welcome to Forgely</p>
        <h1>How will you use it?</h1>
        <p className="lede">Pick a starting point. You can switch views any time from your profile.</p>
      </div>
      <div className="stack">
        <button type="button" className="role-card" onClick={() => choose('lifter')}>
          <span className="role-ic">
            <Icon name="flame" size={28} />
          </span>
          <span className="role-copy">
            <small>Lifter</small>
            <strong>I’m here to train</strong>
            <em>Follow a program, log the work, and shop the week’s meals.</em>
          </span>
          <Icon name="chevron" size={18} />
        </button>
        <button type="button" className="role-card creator" onClick={() => choose('creator')}>
          <span className="role-ic">
            <Icon name="chart" size={28} />
          </span>
          <span className="role-copy">
            <small>Creator</small>
            <strong>I’m a creator / coach</strong>
            <em>Build programs with training and meals, sell them once, and coach in the program feed.</em>
          </span>
          <Icon name="chevron" size={18} />
        </button>
      </div>
      <p className="fine">Prototype with sample data. Nothing here is charged or sent anywhere.</p>
    </section>
  );
}

type Draft = Omit<CreatorProfile, 'setup'>;

function normalizeHandle(raw: string): string {
  const cleaned = raw.toLowerCase().replace(/[^a-z0-9._]/g, '');
  return cleaned ? `@${cleaned}` : '';
}

export function CreatorSetup() {
  const { state, completeCreatorSetup } = useStore();
  const nav = useNav();
  const base = state.creator;
  const [step, setStep] = useState(0);
  const [name, setName] = useState(base.displayName || state.profile.name);
  const [handle, setHandle] = useState(base.handle);
  const [bio, setBio] = useState(base.bio || '');
  const [goals, setGoals] = useState<string[]>(base.goals);
  const [styles, setStyles] = useState<string[]>(base.styles);
  const [equipment, setEquipment] = useState<string[]>(base.equipment);
  const [levels, setLevels] = useState<Level[]>(base.levels);
  const [payoutName, setPayoutName] = useState(base.payoutName);
  const [cadence, setCadence] = useState<'weekly' | 'monthly'>(base.payoutCadence);
  const shownHandle = handle || handleFrom(name);

  const ready = step === 0 ? name.trim().length > 0 : step === 1 ? goals.length > 0 : step === 2 ? levels.length > 0 : true;
  const build = (): Draft => ({
    displayName: name.trim(),
    handle: shownHandle,
    bio: bio.trim(),
    goals,
    styles,
    equipment,
    levels,
    payoutName: payoutName.trim(),
    payoutCadence: cadence,
  });
  const next = () => {
    if (!ready) return;
    if (step < 4) {
      setStep(step + 1);
      return;
    }
    completeCreatorSetup({ ...build(), setup: true });
    nav.reset({ name: 'dashboard' });
  };
  const back = () => {
    if (step > 0) setStep(step - 1);
    else if (nav.canBack) nav.back();
    else nav.reset({ name: 'role' });
  };

  return (
    <section className="onboard" data-screen="creator-setup">
      <div className="setup-top">
        <CreatorBadge />
        <span className="fine">Creator setup · step {step + 1} of 5</span>
      </div>
      <div className="step-pips" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <i key={index} className={index <= step ? 'on' : ''} />
        ))}
      </div>
      <div className="onboard-body">
        {step === 0 ? (
          <>
            <p className="kicker">Your creator profile</p>
            <h1>Who are lifters following?</h1>
            <label className="field">
              <span>Display name</span>
              <input value={name} autoCapitalize="words" placeholder="Name on your programs" onChange={(event) => setName(event.target.value)} />
            </label>
            <label className="field">
              <span>Handle</span>
              <input value={handle} placeholder={handleFrom(name)} autoCapitalize="none" onChange={(event) => setHandle(normalizeHandle(event.target.value))} />
            </label>
            <label className="field">
              <span>Bio</span>
              <textarea
                maxLength={160}
                value={bio}
                placeholder="What you coach and who it’s for"
                onChange={(event) => setBio(event.target.value)}
              />
            </label>
          </>
        ) : null}
        {step === 1 ? (
          <>
            <p className="kicker">Goals and specialties</p>
            <h1>What do your programs help people do?</h1>
            <p className="lede">Pick every goal your programs target. Tag each program with these later.</p>
            <div className="stack">
              {SPECIALTIES.map((item) => (
                <Option
                  key={item.id}
                  title={item.label}
                  copy={item.blurb}
                  on={goals.includes(item.id)}
                  onClick={() => setGoals(goals.includes(item.id) ? goals.filter((entry) => entry !== item.id) : [...goals, item.id])}
                />
              ))}
            </div>
          </>
        ) : null}
        {step === 2 ? (
          <>
            <p className="kicker">Style and audience</p>
            <h1>How do you train people?</h1>
            <p className="fine">Training styles</p>
            <MultiChips items={STYLES} value={styles} onChange={setStyles} />
            <p className="fine">Equipment you program for</p>
            <MultiChips items={CREATOR_EQUIPMENT} value={equipment} onChange={setEquipment} />
            <p className="fine">Target experience level</p>
            <MultiChips
              items={LEVELS.map((level) => ({ id: level, label: LEVEL_LABEL[level] }))}
              value={levels}
              onChange={(next) => setLevels(LEVELS.filter((level) => next.includes(level)))}
            />
          </>
        ) : null}
        {step === 3 ? (
          <>
            <p className="kicker">Payouts</p>
            <h1>Where should earnings go?</h1>
            <p className="lede">Forgely keeps 20% of each sale and pays out the rest. This is a placeholder: no bank, card, or tax details are collected here.</p>
            <label className="field">
              <span>Payout account nickname (optional)</span>
              <input value={payoutName} placeholder="e.g. Main checking" onChange={(event) => setPayoutName(event.target.value)} />
            </label>
            <p className="fine">Payout schedule</p>
            <div className="seg two">
              <button type="button" className={cadence === 'weekly' ? 'on' : ''} onClick={() => setCadence('weekly')}>
                Weekly
              </button>
              <button type="button" className={cadence === 'monthly' ? 'on' : ''} onClick={() => setCadence('monthly')}>
                Monthly
              </button>
            </div>
          </>
        ) : null}
        {step === 4 ? (
          <>
            <p className="kicker">Review</p>
            <h1>Your studio is ready.</h1>
            <div className="card review">
              <strong>{name.trim()}</strong>
              <span>{shownHandle}</span>
              <p>{bio.trim() || 'No bio yet.'}</p>
              <div className="chips wrap">
                {goals.map((goal) => (
                  <span key={goal} className="chip on">
                    {specialtyLabel(goal)}
                  </span>
                ))}
              </div>
              <p className="fine">
                {levels.map((level) => LEVEL_LABEL[level]).join(', ')}
                {styles.length ? ` · ${styles.length} style${styles.length === 1 ? '' : 's'}` : ''}
                {equipment.length ? ` · ${equipment.length} equipment type${equipment.length === 1 ? '' : 's'}` : ''}
              </p>
              <p className="fine">Payouts {cadence}{payoutName.trim() ? ` to ${payoutName.trim()}` : ''} (placeholder).</p>
            </div>
            <p className="fine">A sample program, Iron Basics, comes with your studio so the dashboard has numbers to show. Edit or unpublish it any time.</p>
          </>
        ) : null}
      </div>
      <div className="dock">
        <Btn variant="ghost" onClick={back}>
          Back
        </Btn>
        <Btn disabled={!ready} onClick={next}>
          {step === 4 ? 'Create my studio' : 'Continue'}
        </Btn>
      </div>
    </section>
  );
}

function Option({ title, copy, on, onClick }: { title: string; copy?: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`option ${on ? 'on' : ''}`} aria-pressed={on} onClick={onClick}>
      <span>
        <strong>{title}</strong>
        {copy ? <small>{copy}</small> : null}
      </span>
      <i />
    </button>
  );
}

export function CreatorSettings() {
  const { state, patchCreator, patchProfile, setPayoutConnected } = useStore();
  const c = state.creator;
  return (
    <section className="screen" data-screen="creator-settings">
      <TopBar title="Creator settings" sub="Saved as you type" />
      <label className="field">
        <span>Display name</span>
        <input
          value={c.displayName}
          onChange={(event) => {
            patchCreator({ displayName: event.target.value });
            patchProfile({ name: event.target.value });
          }}
        />
      </label>
      <label className="field">
        <span>Handle</span>
        <input value={c.handle} autoCapitalize="none" onChange={(event) => patchCreator({ handle: normalizeHandle(event.target.value) })} />
      </label>
      <label className="field">
        <span>Bio</span>
        <textarea
          maxLength={160}
          value={c.bio}
          onChange={(event) => {
            patchCreator({ bio: event.target.value });
            patchProfile({ bio: event.target.value });
          }}
        />
      </label>
      <div className="section-head">
        <h2>Goals and specialties</h2>
        <span>{c.goals.length} selected</span>
      </div>
      <MultiChips items={SPECIALTIES} value={c.goals} onChange={(goals) => patchCreator({ goals })} />
      <div className="section-head">
        <h2>Training styles</h2>
      </div>
      <MultiChips items={STYLES} value={c.styles} onChange={(styles) => patchCreator({ styles })} />
      <div className="section-head">
        <h2>Equipment</h2>
      </div>
      <MultiChips items={CREATOR_EQUIPMENT} value={c.equipment} onChange={(equipment) => patchCreator({ equipment })} />
      <div className="section-head">
        <h2>Target experience</h2>
      </div>
      <MultiChips
        items={LEVELS.map((level) => ({ id: level, label: LEVEL_LABEL[level] }))}
        value={c.levels}
        onChange={(next) => patchCreator({ levels: LEVELS.filter((level) => next.includes(level)) })}
      />
      <div className="section-head">
        <h2>Payouts</h2>
        <span>Placeholder</span>
      </div>
      <label className="field">
        <span>Account nickname</span>
        <input value={c.payoutName} placeholder="e.g. Main checking" onChange={(event) => patchCreator({ payoutName: event.target.value })} />
      </label>
      <div className="seg two">
        <button type="button" className={c.payoutCadence === 'weekly' ? 'on' : ''} onClick={() => patchCreator({ payoutCadence: 'weekly' })}>
          Weekly
        </button>
        <button type="button" className={c.payoutCadence === 'monthly' ? 'on' : ''} onClick={() => patchCreator({ payoutCadence: 'monthly' })}>
          Monthly
        </button>
      </div>
      <label className="switch-row">
        <span>Sample payout account connected</span>
        <button type="button" className={`switch ${state.payoutConnected ? 'on' : ''}`} aria-pressed={state.payoutConnected} onClick={() => setPayoutConnected(!state.payoutConnected)}>
          <i />
        </button>
      </label>
      <p className="fine">No bank or card details are collected in this prototype.</p>
      <Btn
        variant="ghost"
        className="btn-full"
        onClick={() => {
          patchCreator({ ...defaultCreator(), setup: true, displayName: c.displayName, handle: c.handle, bio: c.bio });
        }}
      >
        Clear goals and style choices
      </Btn>
    </section>
  );
}

export function SwitchRoleCard() {
  const { state, setRole } = useStore();
  const nav = useNav();
  const creator = state.profile.role === 'creator';
  const go = () => {
    if (creator) {
      setRole('lifter');
      nav.reset({ name: 'today' });
    } else if (!state.creator.setup) {
      nav.push({ name: 'creatorSetup' });
    } else {
      setRole('creator');
      nav.reset({ name: 'dashboard' });
    }
  };
  return (
    <div className="card switch-card">
      <p className="kicker">Demo both sides</p>
      <strong>{creator ? 'You’re in creator view' : 'You’re in athlete view'}</strong>
      <p className="fine">{creator || state.creator.setup ? 'Switching keeps all your data. Nothing is cleared.' : 'First time, you’ll set up your creator profile. Your athlete data stays put.'}</p>
      <Btn variant="ghost" className="btn-full" onClick={go}>
        <Icon name="swap" size={18} /> {creator ? 'Switch to athlete view' : 'Switch to creator view'}
      </Btn>
    </div>
  );
}

type Pending = { post: FeedPost; comment: Comment; programTitle: string };

function pendingReplies(state: ReturnType<typeof useStore>['state']): Pending[] {
  const out: Pending[] = [];
  for (const item of draftList(state)) {
    for (const post of feedFor(state, item.id)) {
      const all = allComments(post, state.extraComments);
      for (const comment of all) {
        if (comment.authorId === 'me' || comment.replyTo) continue;
        if (all.some((reply) => reply.replyTo === comment.id && reply.authorId === 'me')) continue;
        out.push({ post, comment, programTitle: item.draft.title || 'Untitled program' });
      }
    }
  }
  return out;
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
      {sub ? <small>{sub}</small> : null}
    </div>
  );
}

function CreatorHead({ kicker, title, right }: { kicker: string; title: string; right?: ReactNode }) {
  return (
    <header className="hero-head">
      <div>
        <p className="kicker">{kicker}</p>
        <h1>{title}</h1>
      </div>
      {right ?? <CreatorBadge />}
    </header>
  );
}

export function Dashboard() {
  const { state } = useStore();
  const nav = useNav();
  const list = draftList(state);
  const stats = creatorStats(list);
  const pending = pendingReplies(state);
  const first = (state.creator.displayName || state.profile.name).split(' ')[0] || 'there';
  const recent = list
    .filter((item) => item.draft.published)
    .flatMap((item) => creatorSamplePosts(item.id, item.draft.title, item.draft).map((post) => ({ post, title: item.draft.title })))
    .sort((a, b) => b.post.kudos - a.post.kudos)
    .slice(0, 4);
  const max = Math.max(1, ...stats.weekly);
  const live = stats.programs.filter((stat) => stat.published);
  return (
    <section className="screen creator-screen" data-screen="dashboard">
      <CreatorHead kicker="Creator dashboard" title={`Hi, ${first}`} />
      <p className="lede">Here’s how your programs are doing. Numbers are sample data that follow what you publish.</p>
      <div className="stat-grid">
        <Stat label="Subscribers" value={stats.followers.toLocaleString('en-US')} sub={`across ${live.length} live program${live.length === 1 ? '' : 's'}`} />
        <Stat label="Revenue" value={usd(stats.net)} sub={`after 20% fee (${usd(stats.fee)})`} />
        <Stat label="Completions" value={stats.completions.toLocaleString('en-US')} sub="finished a program" />
        <Stat label="Kudos" value={stats.kudos.toLocaleString('en-US')} sub="on member posts" />
      </div>
      <div className="card chart-card">
        <div className="between">
          <strong>Revenue, last 6 weeks</strong>
          <span className="fine">sample</span>
        </div>
        <div className="bars" role="img" aria-label="Weekly revenue after fee, last six weeks">
          {stats.weekly.map((value, index) => (
            <div key={index} className="bar-col">
              <i style={{ height: `${Math.max(6, Math.round((value / max) * 100))}%` }} />
              <small>W{index + 1}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="quick-row">
        <Btn variant="tiny" onClick={() => nav.tab('programs')}>
          <Icon name="plus" size={16} /> New program
        </Btn>
        <Btn variant="ghost" className="btn-tiny" onClick={() => nav.tab('feed')}>
          Post update
        </Btn>
        <Btn variant="ghost" className="btn-tiny" onClick={() => nav.tab('earnings')}>
          Earnings
        </Btn>
      </div>
      {pending.length ? (
        <button type="button" className="card nudge" onClick={() => nav.tab('feed')}>
          <span>
            <strong>
              {pending.length} member comment{pending.length === 1 ? '' : 's'} waiting
            </strong>
            <small>Reply in Community to keep people coming back.</small>
          </span>
          <Icon name="chevron" size={18} />
        </button>
      ) : null}
      <div className="section-head">
        <h2>Your programs</h2>
        <button type="button" className="text-link" onClick={() => nav.tab('programs')}>
          Manage
        </button>
      </div>
      <div className="stack tight">
        {stats.programs.map((stat) => (
          <button key={stat.id} type="button" className="line-item column prog-line" onClick={() => nav.push({ name: 'studio', programId: stat.id })}>
            <span className="between">
              <strong>{stat.title}</strong>
              <span className={`status ${stat.published ? 'live' : ''}`}>{stat.published ? 'Published' : 'Draft'}</span>
            </span>
            <span>
              {stat.published
                ? `${stat.followers} subscribers · ${stat.price === 0 ? 'Free' : usd(stat.net) + ' net'} · ${stat.completions} completions`
                : 'Not visible in Discover yet'}
            </span>
          </button>
        ))}
      </div>
      <div className="section-head">
        <h2>Recent kudos</h2>
        <span>sample</span>
      </div>
      <div className="stack tight">
        {recent.map(({ post, title }) => (
          <button key={post.id} type="button" className="line-item column" onClick={() => nav.push({ name: 'post', postId: post.id })}>
            <span className="between">
              <strong>{getName(post.authorId)}</strong>
              <span className="kudos-count">
                <Icon name="flame" size={15} /> {post.kudos}
              </span>
            </span>
            <span>
              {post.kind === 'pr' ? 'PR · ' : ''}
              {post.text.slice(0, 74)}
              {post.text.length > 74 ? '…' : ''}
            </span>
            <small className="fine">{title}</small>
          </button>
        ))}
        {!recent.length ? <p className="fine">Publish a program and member kudos show up here.</p> : null}
      </div>
    </section>
  );
}

const NAMES: Record<string, string> = {
  riley: 'Riley Moss',
  casey: 'Casey Nguyen',
  quinn: 'Quinn Adler',
  harper: 'Harper Lin',
  noor: 'Noor El-Sayed',
  blake: 'Blake Okonkwo',
  mina: 'Mina Brooks',
  theo: 'Theo Marsh',
};

function getName(id: string): string {
  return NAMES[id] ?? 'A lifter';
}

export function Programs() {
  const { state, setPublished, addProgram, notify } = useStore();
  const nav = useNav();
  const list = draftList(state);
  const stats = creatorStats(list);

  const create = () => {
    const id = uid('cp');
    const tags = state.creator.goals.slice(0, 2);
    addProgram(
      id,
      blankDraft({
        tags,
        goal: goalFromTags(tags),
        level: state.creator.levels[0] ?? 'beginner',
        title: '',
      }),
    );
    nav.push({ name: 'studio', programId: id });
  };

  const duplicate = (id: string) => {
    const source = draftById(state, id);
    if (!source) return;
    const copy = structuredClone(source);
    copy.title = `${source.title || 'Untitled'} (copy)`;
    copy.published = false;
    const nextId = uid('cp');
    addProgram(nextId, copy);
    notify('Duplicated as a draft.');
  };

  const toggle = (id: string) => {
    const draft = draftById(state, id);
    if (!draft) return;
    if (!draft.published && (!draft.title.trim() || !draft.sessions.some((session) => session.exercises.length))) {
      notify('Add a title and at least one lift first.');
      nav.push({ name: 'studio', programId: id });
      return;
    }
    setPublished(!draft.published, id);
    notify(draft.published ? 'Moved back to draft. Hidden from Discover.' : 'Published. It’s in Discover now.');
  };

  return (
    <section className="screen creator-screen" data-screen="programs">
      <CreatorHead
        kicker="Studio"
        title="Programs"
        right={
          <Btn variant="tiny" onClick={create}>
            <Icon name="plus" size={16} /> New
          </Btn>
        }
      />
      <p className="lede">Build, price, and publish. Published programs appear in the athlete Discover list on this phone.</p>
      <div className="stack">
        {list.map((item) => {
          const program = getProgram(state, item.id);
          const stat = stats.programs.find((entry) => entry.id === item.id);
          if (!program) return null;
          return (
            <article key={item.id} className="card prog-card">
              <button type="button" className="prog-main" onClick={() => nav.push({ name: 'studio', programId: item.id })}>
                <div className="prog-cover">
                  <Cover program={program} />
                </div>
                <div className="prog-body">
                  <span className="between">
                    <strong>{program.title}</strong>
                    <span className={`status ${item.draft.published ? 'live' : ''}`}>{item.draft.published ? 'Published' : 'Draft'}</span>
                  </span>
                  <small>
                    {program.weeks} wk · {program.daysPerWeek} days · {program.price === 0 ? 'Free' : usd(program.price)}
                  </small>
                  <small>{item.draft.tags.length ? item.draft.tags.map(specialtyLabel).join(' · ') : 'No goals tagged yet'}</small>
                  {stat?.published ? (
                    <small className="accent">
                      {stat.followers} subscribers{stat.price > 0 ? ` · ${usd(stat.net)} net` : ''}
                    </small>
                  ) : null}
                </div>
              </button>
              <div className="prog-actions">
                <label className="switch-row compact">
                  <span>{item.draft.published ? 'Published' : 'Publish'}</span>
                  <button
                    type="button"
                    className={`switch ${item.draft.published ? 'on' : ''}`}
                    aria-pressed={item.draft.published}
                    aria-label={`Publish ${program.title}`}
                    onClick={() => toggle(item.id)}
                  >
                    <i />
                  </button>
                </label>
                <button type="button" className="text-link" onClick={() => duplicate(item.id)}>
                  Duplicate
                </button>
                <button type="button" className="text-link" onClick={() => nav.push({ name: 'studio', programId: item.id })}>
                  Edit
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function CreatorCommunity() {
  const { state, toggleKudos, addComment, addPost, notify } = useStore();
  const nav = useNav();
  const list = draftList(state);
  const firstLive = list.find((item) => item.draft.published)?.id ?? list[0]?.id ?? DRAFT_ID;
  const [pid, setPid] = useState(firstLive);
  const [composer, setComposer] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const current = draftById(state, pid) ?? list[0]?.draft;
  const posts = feedFor(state, pid);
  const pending = pendingReplies(state).filter((entry) => entry.post.programId === pid);
  return (
    <section className="screen creator-screen" data-screen="community">
      <CreatorHead
        kicker="Community"
        title="Your feeds"
        right={
          <Btn variant="tiny" onClick={() => setComposer(true)}>
            Announce
          </Btn>
        }
      />
      <div className="chips wrap">
        {list.map((item) => (
          <button key={item.id} type="button" className={`chip ${pid === item.id ? 'on' : ''}`} aria-pressed={pid === item.id} onClick={() => setPid(item.id)}>
            {item.draft.title || 'Untitled'}
          </button>
        ))}
      </div>
      {current && !current.published ? <p className="fine">This program is a draft. Members only show up after you publish it.</p> : null}
      {pending.length ? (
        <>
          <div className="section-head">
            <h2>Needs your reply</h2>
            <span>{pending.length}</span>
          </div>
          <div className="stack tight">
            {pending.map(({ post, comment }) => (
              <div key={comment.id} className="card reply-card">
                <div className="reply-head">
                  <Avatar person={{ name: getName(comment.authorId), hue: (comment.authorId.length * 53) % 360 }} size={34} />
                  <span>
                    <strong>{getName(comment.authorId)}</strong>
                    <small> {comment.time}</small>
                  </span>
                </div>
                <p>{comment.text}</p>
                <small className="fine">
                  On: {post.text.slice(0, 60)}
                  {post.text.length > 60 ? '…' : ''}
                </small>
                {open === comment.id ? (
                  <form
                    className="composer"
                    onSubmit={(event) => {
                      event.preventDefault();
                      addComment(post.id, reply, comment.id);
                      setReply('');
                      setOpen(null);
                      notify('Reply posted to the feed.');
                    }}
                  >
                    <input aria-label="Reply" autoFocus placeholder="Write a reply" value={reply} onChange={(event) => setReply(event.target.value)} />
                    <Btn type="submit" variant="tiny" disabled={!reply.trim()}>
                      Send
                    </Btn>
                  </form>
                ) : (
                  <button type="button" className="text-link" onClick={() => { setOpen(comment.id); setReply(''); }}>
                    Reply
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      ) : null}
      <div className="section-head">
        <h2>Program feed</h2>
        <span>{posts.length} posts</span>
      </div>
      <div className="stack">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            pressed={Boolean(state.kudos[post.id])}
            onKudos={() => toggleKudos(post.id)}
            onOpen={() => nav.push({ name: 'post', postId: post.id })}
            onPerson={() => nav.push({ name: 'post', postId: post.id })}
          />
        ))}
      </div>
      {!posts.length ? <Empty title="Quiet in here" body="Post an announcement to start the conversation." /> : null}
      {composer ? (
        <AnnounceSheet
          onClose={() => setComposer(false)}
          onPost={(text, pinned) => {
            addPost({
              id: uid('post'),
              programId: pid,
              authorId: 'me',
              kind: 'note',
              pinned,
              time: 'Just now',
              text,
              kudos: 0,
              comments: [],
            });
            setComposer(false);
            notify(pinned ? 'Pinned to the top of the feed.' : 'Posted to the feed.');
          }}
        />
      ) : null}
    </section>
  );
}

function AnnounceSheet({ onClose, onPost }: { onClose: () => void; onPost: (text: string, pinned: boolean) => void }) {
  const [text, setText] = useState('');
  const [pinned, setPinned] = useState(true);
  return (
    <Sheet title="Post to your program" onClose={onClose}>
      <div className="seg two">
        <button type="button" className={pinned ? 'on' : ''} onClick={() => setPinned(true)}>
          Pinned announcement
        </button>
        <button type="button" className={!pinned ? 'on' : ''} onClick={() => setPinned(false)}>
          Tip or note
        </button>
      </div>
      <textarea value={text} placeholder="Week focus, a form cue, or a shout-out" onChange={(event) => setText(event.target.value)} />
      <Btn className="btn-full" disabled={!text.trim()} onClick={() => onPost(text.trim(), pinned)}>
        Post as creator
      </Btn>
    </Sheet>
  );
}

export function Earnings() {
  const { state, setPayoutConnected } = useStore();
  const nav = useNav();
  const list = draftList(state);
  const stats = creatorStats(list);
  const sales = sampleSales(stats);
  const payouts = samplePayouts(stats);
  const example = payoutSplit(49);
  const paid = stats.programs.filter((stat) => stat.published && stat.price > 0);
  return (
    <section className="screen creator-screen" data-screen="earnings">
      {nav.canBack ? <TopBar title="Earnings" sub="Sales and payouts" /> : <CreatorHead kicker="Sales and payouts" title="Earnings" />}
      <div className="card balance-card">
        <p className="kicker">Net earnings</p>
        <strong className="big">{usd(stats.net)}</strong>
        <div className="between">
          <span>Gross sales</span>
          <span>{usd(stats.gross)}</span>
        </div>
        <div className="between">
          <span>Platform fee (20%)</span>
          <span>−{usd(stats.fee)}</span>
        </div>
        <div className="between total">
          <span>Next payout (pending)</span>
          <strong>{usd(stats.pending)}</strong>
        </div>
        <p className="fine">Sample numbers based on what you have published. Nothing is real money.</p>
      </div>
      <div className="section-head">
        <h2>By program</h2>
      </div>
      <div className="stack tight">
        {paid.map((stat) => (
          <div key={stat.id} className="line-item column">
            <span className="between">
              <strong>{stat.title}</strong>
              <strong>{usd(stat.net)}</strong>
            </span>
            <span>
              {stat.sales} sales at {usd(stat.price)} · {usd(stat.gross - stat.net)} fee
            </span>
          </div>
        ))}
        {!paid.length ? (
          <Empty
            title="No paid sales yet"
            body="Publish a paid program and sample sales appear here."
            action={
              <Btn variant="ghost" onClick={() => nav.tab('programs')}>
                Go to Programs
              </Btn>
            }
          />
        ) : null}
      </div>
      {sales.length ? (
        <>
          <div className="section-head">
            <h2>Recent sales</h2>
            <span>sample</span>
          </div>
          <div className="stack tight">
            {sales.map((sale) => (
              <div key={sale.id} className="line-item">
                <span>
                  <strong>{sale.buyer}</strong>
                  <small className="block">
                    {sale.program} · {sale.when}
                  </small>
                </span>
                <span className="sale-amt">
                  <strong>+{usd(sale.net)}</strong>
                  <small className="block">of {usd(sale.gross)}</small>
                </span>
              </div>
            ))}
          </div>
        </>
      ) : null}
      {payouts.length ? (
        <>
          <div className="section-head">
            <h2>Payouts</h2>
            <span>{state.creator.payoutCadence}</span>
          </div>
          <div className="stack tight">
            {payouts.map((row) => (
              <div key={row.id} className="line-item">
                <span>
                  <strong>{row.date}</strong>
                  <small className="block">{row.status === 'Paid' ? 'Sent to your account' : 'Scheduled'}</small>
                </span>
                <span className="sale-amt">
                  <strong>{usd(row.amount)}</strong>
                  <small className={`block status ${row.status === 'Paid' ? 'live' : ''}`}>{row.status}</small>
                </span>
              </div>
            ))}
          </div>
        </>
      ) : null}
      <div className="card split-card">
        <p className="kicker">How a sale splits</p>
        <div className="between">
          <span>Example program</span>
          <strong>{usd(49)}</strong>
        </div>
        <div className="between">
          <span>Platform fee</span>
          <strong>{usd(example.fee)}</strong>
        </div>
        <div className="between total">
          <span>Creator payout</span>
          <strong>{usd(example.creator)}</strong>
        </div>
        <p className="fine">One-time purchases only. This row is an illustration, not a real charge.</p>
      </div>
      <div className="card">
        <p className="kicker">Payout account</p>
        <strong>{state.payoutConnected ? `Connected · ${state.creator.payoutName || 'sample account'}` : 'Not connected'}</strong>
        <p className="fine">A placeholder. A real build would connect a payout provider; no bank or card details are collected here.</p>
        <div className="inline-actions">
          <Btn variant="ghost" onClick={() => setPayoutConnected(!state.payoutConnected)}>
            {state.payoutConnected ? 'Disconnect sample account' : 'Connect sample account'}
          </Btn>
          <button type="button" className="text-link" onClick={() => nav.push({ name: 'creatorSettings' })}>
            Settings
          </button>
        </div>
      </div>
    </section>
  );
}

export function CreatorProfileScreen() {
  const { state } = useStore();
  const nav = useNav();
  const c = state.creator;
  const list = draftList(state);
  const stats = creatorStats(list);
  return (
    <section className="screen creator-screen" data-screen="creator-profile">
      <CreatorHead kicker="Creator" title="Profile" />
      <div className="profile-hero">
        <Avatar person={{ name: c.displayName || state.profile.name || 'You', hue: 170 }} size={76} photo={state.profilePhoto} />
        <h2>{c.displayName || state.profile.name || 'Your name'}</h2>
        <span className="handle">{c.handle || handleFrom(c.displayName)}</span>
        <p>{c.bio || state.profile.bio}</p>
      </div>
      <div className="chips wrap">
        {c.goals.map((goal) => (
          <span key={goal} className="chip on">
            {specialtyLabel(goal)}
          </span>
        ))}
        {c.levels.map((level) => (
          <span key={level} className="chip">
            {LEVEL_LABEL[level]}
          </span>
        ))}
      </div>
      <div className="stat-row">
        <div>
          <strong>{stats.programs.filter((stat) => stat.published).length}</strong>
          <span>Live programs</span>
        </div>
        <div>
          <strong>{stats.followers}</strong>
          <span>Subscribers</span>
        </div>
        <div>
          <strong>{stats.completions}</strong>
          <span>Completions</span>
        </div>
      </div>
      <SwitchRoleCard />
      <div className="stack link-list">
        <button type="button" onClick={() => nav.push({ name: 'creatorSettings' })}>
          Creator settings <Icon name="chevron" size={16} />
        </button>
        <button type="button" onClick={() => nav.push({ name: 'creator', creatorId: 'me' })}>
          Public storefront preview <Icon name="chevron" size={16} />
        </button>
        <button type="button" onClick={() => nav.push({ name: 'notifications' })}>
          Notifications <Icon name="chevron" size={16} />
        </button>
      </div>
      <p className="fine">Fictional sample data. Nothing here is charged, and nobody is a real person.</p>
    </section>
  );
}
