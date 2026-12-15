import { useState } from 'react';
import { Avatar, Btn, Cover, Empty, Icon, Sheet, TopBar } from '../components';
import { specialtyLabel } from '../creatorData';
import {
  DIET_LABEL,
  EQUIPMENT_LABEL,
  GOAL_LABEL,
  LEVEL_LABEL,
  WEEKDAY_SHORT,
  catalog,
  feedFor,
  getPerson,
  getProgram,
  isMine,
  payoutSplit,
  programsForCreator,
  recipeForMeal,
  usd,
} from '../logic';
import { useNav } from '../nav';
import { useStore } from '../store';
import type { Goal, Level, Program } from '../types';

type PriceFilter = 'all' | 'free' | 'paid';

export function Discover() {
  const { state } = useStore();
  const nav = useNav();
  const [goal, setGoal] = useState<Goal | 'all'>('all');
  const [level, setLevel] = useState<Level | 'all'>('all');
  const [price, setPrice] = useState<PriceFilter>('all');
  const list = catalog(state).filter((program) => {
    if (goal !== 'all' && program.goal !== goal) return false;
    if (level !== 'all' && program.level !== level) return false;
    if (price === 'free' && program.price !== 0) return false;
    if (price === 'paid' && program.price === 0) return false;
    return true;
  });

  return (
    <section className="screen" data-screen="discover">
      <header className="hero-head">
        <div>
          <p className="kicker">Library</p>
          <h1>Discover</h1>
        </div>
      </header>
      <div className="chips wrap">
        <Filter label="All goals" on={goal === 'all'} onClick={() => setGoal('all')} />
        {(Object.keys(GOAL_LABEL) as Goal[]).map((item) => (
          <Filter key={item} label={GOAL_LABEL[item]} on={goal === item} onClick={() => setGoal(item)} />
        ))}
        <Filter label="All levels" on={level === 'all'} onClick={() => setLevel('all')} />
        {(Object.keys(LEVEL_LABEL) as Level[]).map((item) => (
          <Filter key={item} label={LEVEL_LABEL[item]} on={level === item} onClick={() => setLevel(item)} />
        ))}
        <Filter label="Free & paid" on={price === 'all'} onClick={() => setPrice('all')} />
        <Filter label="Free" on={price === 'free'} onClick={() => setPrice('free')} />
        <Filter label="Paid" on={price === 'paid'} onClick={() => setPrice('paid')} />
      </div>
      <div className="stack">
        {list.map((program) => {
          const creator = getPerson(state.profile, program.creatorId);
          return (
            <button key={program.id} type="button" className="pcard" onClick={() => nav.push({ name: 'program', programId: program.id })}>
              <Cover program={program} />
              <div className="pcard-body">
                <h2>{program.title}</h2>
                <p>{creator.name}</p>
                <p className="muted">
                  {program.weeks} wk · {LEVEL_LABEL[program.level]} · {GOAL_LABEL[program.goal]}
                </p>
                {program.tags?.length ? <p className="muted tags-line">{program.tags.map(specialtyLabel).join(' · ')}</p> : null}
              </div>
            </button>
          );
        })}
      </div>
      {!list.length ? <Empty title="Nothing in this filter" body="Clear a chip and the library comes back." /> : null}
    </section>
  );
}

function Filter({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={onClick}>
      {label}
    </button>
  );
}

export function ProgramDetail({ programId }: { programId: string }) {
  const { state, startProgram, notify } = useStore();
  const nav = useNav();
  const program = getProgram(state, programId);
  const [tab, setTab] = useState<'overview' | 'training' | 'meals'>('overview');
  const [confirm, setConfirm] = useState(false);
  if (!program) {
    return (
      <section className="screen" data-screen="program">
        <TopBar title="Program" />
        <Empty title="Program missing" body="It may have been unpublished." />
      </section>
    );
  }
  const creator = getPerson(state.profile, program.creatorId);
  const owned = state.ownedIds.includes(program.id) || isMine(state, program.id);
  const active = state.activeProgramId === program.id;
  const preview = feedFor(state, program.id).slice(0, 2);

  const begin = () => {
    startProgram(program.id, program.price, program.weeks, false);
    notify(active ? 'You’re already on this program.' : 'Program started.');
    nav.reset({ name: 'today' });
  };

  const primary = () => {
    if (program.price > 0 && !owned) {
      nav.push({ name: 'checkout', programId: program.id });
      return;
    }
    if (state.activeProgramId && state.activeProgramId !== program.id) {
      setConfirm(true);
      return;
    }
    begin();
  };

  return (
    <section className="screen" data-screen="program">
      <TopBar title="" />
      <Cover program={program} hero />
      <p className="lede hero-tag">{program.tagline}</p>
      <button type="button" className="creator-row" onClick={() => nav.push({ name: 'creator', creatorId: creator.id })}>
        <Avatar person={creator} photo={creator.id === 'me' ? state.profilePhoto : undefined} />
        <span>
          <strong>{creator.name}</strong>
          <small>{creator.kind === 'creator' ? 'Sample creator' : 'Sample lifter'}</small>
        </span>
        <Icon name="chevron" size={18} />
      </button>
      <div className="meta-row">
        <span>{LEVEL_LABEL[program.level]}</span>
        <span>{EQUIPMENT_LABEL[program.equipment]}</span>
        <span>{GOAL_LABEL[program.goal]}</span>
      </div>
      <div className="seg" role="tablist">
        {(['overview', 'training', 'meals'] as const).map((item) => (
          <button key={item} type="button" role="tab" aria-selected={tab === item} className={tab === item ? 'on' : ''} onClick={() => setTab(item)}>
            {item}
          </button>
        ))}
      </div>
      {tab === 'overview' ? <Overview program={program} preview={preview} onOpenFeed={() => (active ? nav.tab('feed') : notify('Start the program to join the feed.'))} /> : null}
      {tab === 'training' ? (
        <div className="stack tight">
          {program.days.map((day, index) => (
            <div key={`${day.name}-${index}`} className="line-item column">
              <div className="between">
                <strong>
                  {WEEKDAY_SHORT[index]} · {day.exercises.length ? day.name : 'Rest'}
                </strong>
                <span>{day.exercises.length ? `${day.minutes} min` : 'Meals'}</span>
              </div>
              {day.exercises.length ? <p className="muted">{day.exercises.map((exercise) => exercise.name).join(' · ')}</p> : <p className="muted">{day.focus}</p>}
            </div>
          ))}
        </div>
      ) : null}
      {tab === 'meals' ? (
        <div className="stack tight">
          <p className="fine">Meals follow your {DIET_LABEL[state.profile.diet].toLowerCase()} setting{state.profile.allergies.length ? ` and skip ${state.profile.allergies.join(', ')}` : ''}.</p>
          {program.days.map((day, index) => (
            <div key={`meals-${index}`} className="line-item column">
              <strong>{WEEKDAY_SHORT[index]}</strong>
              {day.meals.map((meal) => {
                const recipe = recipeForMeal(meal, state.profile);
                return (
                  <button key={meal.id} type="button" className="text-link left" onClick={() => nav.push({ name: 'recipe', recipeId: recipe.id })}>
                    {meal.slot}: {recipe.name}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ) : null}
      <div className="dock">
        <Btn className="btn-full" onClick={primary}>
          {active ? 'Open today' : owned || program.price === 0 ? (state.activeProgramId && state.activeProgramId !== program.id ? 'Switch to this program' : 'Start program') : `Buy · ${usd(program.price)}`}
        </Btn>
      </div>
      {confirm ? (
        <Sheet title="One program at a time" onClose={() => setConfirm(false)}>
          <p>Starting {program.title} replaces the program on Today. Logs already on this phone stay put.</p>
          <Btn
            className="btn-full"
            onClick={() => {
              setConfirm(false);
              begin();
            }}
          >
            Switch
          </Btn>
        </Sheet>
      ) : null}
    </section>
  );
}

function Overview({ program, preview, onOpenFeed }: { program: Program; preview: { id: string; text: string; authorId: string }[]; onOpenFeed: () => void }) {
  const { state } = useStore();
  return (
    <div className="stack">
      {program.description.split('\n\n').map((paragraph) => (
        <p key={paragraph.slice(0, 24)}>{paragraph}</p>
      ))}
      <ul className="includes">
        {program.includes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {program.price > 0 ? <p className="fine">One-time purchase. Creators keep 80%.</p> : <p className="fine">Free to follow.</p>}
      {preview.length ? (
        <div className="card">
          <p className="kicker">On this program</p>
          {preview.map((post) => (
            <p key={post.id} className="preview-post">
              <strong>{getPerson(state.profile, post.authorId).name.split(' ')[0]}</strong> {post.text}
            </p>
          ))}
          <button type="button" className="text-link" onClick={onOpenFeed}>
            Open the feed
          </button>
        </div>
      ) : (
        <p className="fine">The feed fills in once people are on the program.</p>
      )}
    </div>
  );
}

export function Checkout({ programId }: { programId: string }) {
  const { state, startProgram, notify } = useStore();
  const nav = useNav();
  const program = getProgram(state, programId);
  if (!program) {
    return (
      <section className="screen" data-screen="checkout">
        <TopBar title="Checkout" />
        <Empty title="Nothing to buy" body="That program isn’t available." />
      </section>
    );
  }
  const owned = state.ownedIds.includes(program.id);
  const split = payoutSplit(program.price);
  const creator = getPerson(state.profile, program.creatorId);
  return (
    <section className="screen" data-screen="checkout">
      <TopBar title="Checkout" />
      {owned ? (
        <div className="card success-card">
          <p className="kicker">Unlocked</p>
          <h1>{program.title} is yours.</h1>
          <p>Access is on this phone. Nothing was charged.</p>
          <Btn className="btn-full" onClick={() => nav.reset({ name: 'today' })}>
            Open today
          </Btn>
        </div>
      ) : (
        <>
          <h1>{program.title}</h1>
          <p className="lede">One-time purchase from {creator.name}.</p>
          <div className="card split-card">
            <div className="between">
              <span>Program</span>
              <strong>{usd(program.price)}</strong>
            </div>
            <div className="between">
              <span>Forgely fee · 20%</span>
              <strong>{usd(split.fee)}</strong>
            </div>
            <div className="between total">
              <span>{creator.name.split(' ')[0]} earns</span>
              <strong>{usd(split.creator)}</strong>
            </div>
          </div>
          <Btn
            className="btn-full"
            onClick={() => {
              startProgram(program.id, program.price, program.weeks, true);
              notify('Saved on this phone. Nothing was charged.');
            }}
          >
            Confirm purchase
          </Btn>
          <p className="fine">Simulated checkout. No card is stored and no payment is sent.</p>
        </>
      )}
    </section>
  );
}

export function CreatorPage({ creatorId }: { creatorId: string }) {
  const { state } = useStore();
  const nav = useNav();
  const person = getPerson(state.profile, creatorId);
  const list = programsForCreator(creatorId, state);
  return (
    <section className="screen" data-screen="creator">
      <TopBar title={person.name} />
      <div className="creator-hero">
        <Avatar person={person} size={72} photo={person.id === 'me' ? state.profilePhoto : undefined} />
        <p className="kicker">{person.kind === 'creator' ? 'Sample creator' : 'Sample lifter'}</p>
        <h1>{person.name}</h1>
        <p className="muted">{person.handle}</p>
        <p>{person.bio}</p>
        <p className="fine">{person.focus}</p>
      </div>
      <h2>Programs</h2>
      <div className="stack">
        {list.map((program) => (
          <button key={program.id} type="button" className="pcard" onClick={() => nav.push({ name: 'program', programId: program.id })}>
            <Cover program={program} />
            <div className="pcard-body">
              <h2>{program.title}</h2>
              <p>{program.price === 0 ? 'Free' : usd(program.price)}</p>
            </div>
          </button>
        ))}
      </div>
      {!list.length ? <Empty title="No programs yet" body="Published programs show up here." /> : null}
    </section>
  );
}
