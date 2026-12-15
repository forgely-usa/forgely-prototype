import { useEffect, useState } from 'react';
import { Btn, Empty, Icon, TopBar } from '../components';
import {
  clampNumber,
  detectPRs,
  formatClock,
  formatRest,
  getProgram,
  isPR,
  loadLine,
  makeSession,
  previousBest,
  sessionKey,
  sessionStats,
  uid,
} from '../logic';
import { useNav } from '../nav';
import { useStore, type Celebration } from '../store';
import type { Exercise, FeedPost, SessionLog, TrainingDay } from '../types';

export function Workout({ programId, week, dayIndex }: { programId: string; week: number; dayIndex: number }) {
  const store = useStore();
  const nav = useNav();
  const program = getProgram(store.state.draft, store.state.profile.name, programId);
  const day = program?.days[dayIndex];
  const key = sessionKey(programId, week, dayIndex);
  const [until, setUntil] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [askFinish, setAskFinish] = useState(false);

  useEffect(() => {
    if (!until) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [until]);

  if (!program || !day || !day.exercises.length) {
    return (
      <section className="screen" data-screen="workout">
        <TopBar title="Session" />
        <Empty title="Nothing to log" body="This day doesn’t have a workout." action={<Btn onClick={nav.back}>Back</Btn>} />
      </section>
    );
  }

  const seed = makeSession(day, (exercise) => previousBest(store.state.logs, programId, week, dayIndex, exercise, store.state.profile.experience));
  const log = store.state.logs[key] ?? seed;
  const stats = sessionStats(log);
  const left = until ? Math.max(0, until - now) : 0;

  const change = (exerciseId: string, index: number, patch: { weight?: number; reps?: number; done?: boolean }) => {
    const current = (log.sets[exerciseId] ?? [])[index];
    if (!current) return;
    const next = { ...current, ...patch };
    if (patch.done && next.reps <= 0) {
      store.notify('Add the reps for this set.');
      return;
    }
    if (patch.done) navigator.vibrate?.(12);
    store.patchSet(key, exerciseId, index, patch, seed);
  };

  const bump = (exercise: Exercise) => {
    const sets = (log.sets[exercise.id] ?? []).map((set) => (set.done ? set : { ...set, weight: Math.min(2000, (set.weight || 0) + 5) }));
    store.saveSession(key, { ...log, startedAt: log.startedAt ?? Date.now(), sets: { ...log.sets, [exercise.id]: sets } });
  };

  const finish = () => {
    if (stats.done === 0) {
      store.notify('Check off at least one set.');
      return;
    }
    if (!log.completed && stats.done < stats.total && !askFinish) {
      setAskFinish(true);
      return;
    }
    setAskFinish(false);
    if (log.completed) {
      store.notify('Updates saved.');
      nav.tab('today');
      return;
    }
    const prs = detectPRs(day, log, store.state.logs, programId, week, dayIndex, store.state.profile.experience);
    store.finishSession(key, seed, prs);
    store.setCelebration(buildCelebration(day, log, programId, prs, store.state.profile.name));
    if (prs.length) navigator.vibrate?.([18, 40, 18]);
  };

  return (
    <section className="screen workout" data-screen="workout">
      <TopBar title={day.name} sub={`Week ${week} · ${program.title}`} />
      <p className="lede">{day.focus}</p>
      {until ? (
        <div className={`timer ${left === 0 ? 'done' : ''}`}>
          <div>
            <p className="kicker">{left === 0 ? 'Rest done' : 'Rest'}</p>
            <strong>{formatClock(left)}</strong>
          </div>
          <button type="button" onClick={() => setUntil(null)}>
            Dismiss
          </button>
        </div>
      ) : null}
      {day.exercises.map((exercise) => {
        const last = previousBest(store.state.logs, programId, week, dayIndex, exercise, store.state.profile.experience);
        const sets = log.sets[exercise.id] ?? [];
        return (
          <article key={exercise.id} className="lift">
            <div className="lift-top">
              <h2>{exercise.name}</h2>
              <button type="button" className="text-link" onClick={() => setUntil(Date.now() + exercise.restSec * 1000)}>
                Rest {formatRest(exercise.restSec)}
              </button>
            </div>
            <p className="cue">{exercise.cue}</p>
            <div className="last-line">
              <span>
                {last?.fromHistory ? 'Last time' : 'Starting weight'} <strong>{last ? loadLine(last.weight, last.reps) : 'None yet'}</strong>
              </span>
              <button type="button" className="text-link" onClick={() => bump(exercise)}>
                +5 lb
              </button>
            </div>
            <div className="set-grid set-head">
              <span>Set</span>
              <span>Lb</span>
              <span>Reps</span>
              <span />
            </div>
            {sets.map((set, index) => {
              const record = set.done && isPR(set.weight, set.reps, last);
              return (
                <div key={index} className={`set-grid ${set.done ? 'done' : ''}`}>
                  <span className="set-no">{index + 1}</span>
                  <input
                    inputMode="decimal"
                    aria-label={`${exercise.name} set ${index + 1} weight`}
                    value={set.weight === 0 ? '' : String(set.weight)}
                    placeholder={set.weight === 0 ? 'BW' : '0'}
                    onChange={(event) => change(exercise.id, index, { weight: clampNumber(event.target.value, 2000) })}
                  />
                  <input
                    inputMode="numeric"
                    aria-label={`${exercise.name} set ${index + 1} reps`}
                    value={set.reps === 0 ? '' : String(set.reps)}
                    placeholder="0"
                    onChange={(event) => change(exercise.id, index, { reps: clampNumber(event.target.value, 100) })}
                  />
                  <button
                    type="button"
                    className={`check ${set.done ? 'on' : ''}`}
                    aria-pressed={set.done}
                    aria-label={`${set.done ? 'Uncheck' : 'Complete'} set ${index + 1}${record ? ' personal record' : ''}`}
                    onClick={() => change(exercise.id, index, { done: !set.done })}
                  >
                    {record ? <em className="pr-pill">PR</em> : null}
                    {set.done ? <Icon name="check" size={16} /> : null}
                  </button>
                </div>
              );
            })}
          </article>
        );
      })}
      <div className="dock column">
        <p className="fine">
          {stats.done} of {stats.total} sets
          {stats.volume > 0 ? ` · ${Math.round(stats.volume).toLocaleString()} lb` : ''}
        </p>
        {askFinish ? (
          <div className="finish-ask">
            <p>Finish with {stats.total - stats.done} sets still open?</p>
            <div className="inline-actions">
              <Btn variant="ghost" onClick={() => setAskFinish(false)}>
                Keep going
              </Btn>
              <Btn onClick={finish}>{log.completed ? 'Save' : 'Finish'}</Btn>
            </div>
          </div>
        ) : (
          <Btn className="btn-full" onClick={finish}>
            {log.completed ? 'Save changes' : 'Finish session'}
          </Btn>
        )}
      </div>
    </section>
  );
}

function buildCelebration(
  day: TrainingDay,
  log: SessionLog,
  programId: string,
  prs: ReturnType<typeof detectPRs>,
  name: string,
): Celebration {
  const stats = sessionStats(log);
  const id = uid('post');
  if (!prs.length) {
    const post: FeedPost = {
      id,
      programId,
      authorId: 'me',
      kind: 'workout',
      time: 'Just now',
      text: `${day.name} is done. ${stats.done} sets logged${name ? ` by ${name}` : ''}.`.replace(` by ${name}`, '.'),
      kudos: 0,
      stats: [
        { label: 'Session', value: day.name },
        { label: 'Sets', value: `${stats.done}` },
        { label: 'Volume', value: stats.volume > 0 ? `${Math.round(stats.volume).toLocaleString()} lb` : 'Bodyweight' },
      ],
      comments: [],
    };
    post.text = `${day.name} is in. ${stats.done} sets logged.`;
    return {
      tone: 'done',
      kicker: 'Session forged',
      title: day.name,
      exercise: programId ? 'Logged on this phone' : '',
      big: `${stats.done} sets`,
      sub: stats.volume > 0 ? `${Math.round(stats.volume).toLocaleString()} lb moved` : 'Bodyweight work counts.',
      post,
    };
  }
  const top = [...prs].sort((a, b) => b.weight - b.previousWeight - (a.weight - a.previousWeight) || b.reps - a.reps)[0];
  const summary = prs.map((pr) => `${pr.exercise} ${loadLine(pr.weight, pr.reps)}`).join(', ');
  const post: FeedPost = {
    id,
    programId,
    authorId: 'me',
    kind: 'pr',
    time: 'Just now',
    text: `New PR${prs.length > 1 ? 's' : ''}: ${summary}.`,
    kudos: 0,
    stats: [
      { label: 'Lift', value: top.exercise },
      { label: 'Load', value: loadLine(top.weight, top.reps) },
      { label: 'Session', value: day.name },
    ],
    comments: [],
  };
  const delta = top.weight - top.previousWeight;
  return {
    tone: 'pr',
    kicker: 'New personal record',
    title: top.exercise,
    exercise: day.name,
    big: loadLine(top.weight, top.reps),
    sub:
      (delta > 0 ? `${delta} lb over last time. ` : `More reps than last time. `) +
      (prs.length > 1 ? `${prs.length - 1} more in this session.` : `Last time ${loadLine(top.previousWeight, top.previousReps)}.`),
    post,
  };
}
