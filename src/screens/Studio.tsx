import { useState } from 'react';
import { Btn, Empty, Sheet, TopBar } from '../components';
import { exerciseLibrary, studioMealLines } from '../data';
import { EQUIPMENT_LABEL, GOAL_LABEL, LEVEL_LABEL, formatRest, payoutSplit, uid, usd } from '../logic';
import { useNav } from '../nav';
import { useStore } from '../store';
import type { Equipment, Goal, Level } from '../types';

export function Studio() {
  const { state, patchDraft, patchDraftExercise, addDraftExercise, removeDraftExercise, setPublished, notify } = useStore();
  const nav = useNav();
  const draft = state.draft;
  const [libraryOpen, setLibraryOpen] = useState(false);
  const meals = studioMealLines();
  const publish = () => {
    if (!draft.title.trim() || !draft.exercises.length) {
      notify('Add a title and at least one lift.');
      return;
    }
    setPublished(!draft.published);
    notify(draft.published ? 'Moved back to draft.' : 'Published to Discover.');
  };
  return (
    <section className="screen" data-screen="studio">
      <TopBar
        title="Studio"
        sub={draft.published ? 'Published' : 'Draft'}
        right={
          <button type="button" className="text-link" onClick={() => nav.push({ name: 'program', programId: 'my-draft' })}>
            Preview
          </button>
        }
      />
      <p className="lede">Build the program the way a lifter will meet it: the work, the week of meals, the recipe, and a price.</p>
      <label className="field">
        <span>Title</span>
        <input value={draft.title} maxLength={48} onChange={(event) => patchDraft({ title: event.target.value })} />
      </label>
      <label className="field">
        <span>Tagline</span>
        <input value={draft.tagline} maxLength={90} onChange={(event) => patchDraft({ tagline: event.target.value })} />
      </label>
      <label className="field">
        <span>Description</span>
        <textarea value={draft.description} maxLength={320} onChange={(event) => patchDraft({ description: event.target.value })} />
      </label>
      <p className="kicker">Goal</p>
      <div className="chips wrap">
        {(Object.keys(GOAL_LABEL) as Goal[]).map((goal) => (
          <button key={goal} type="button" className={`chip ${draft.goal === goal ? 'on' : ''}`} onClick={() => patchDraft({ goal })}>
            {GOAL_LABEL[goal]}
          </button>
        ))}
      </div>
      <p className="kicker">Level</p>
      <div className="chips wrap">
        {(Object.keys(LEVEL_LABEL) as Level[]).map((level) => (
          <button key={level} type="button" className={`chip ${draft.level === level ? 'on' : ''}`} onClick={() => patchDraft({ level })}>
            {LEVEL_LABEL[level]}
          </button>
        ))}
      </div>
      <p className="kicker">Equipment</p>
      <div className="chips wrap">
        {(Object.keys(EQUIPMENT_LABEL) as Equipment[]).map((equipment) => (
          <button key={equipment} type="button" className={`chip ${draft.equipment === equipment ? 'on' : ''}`} onClick={() => patchDraft({ equipment })}>
            {EQUIPMENT_LABEL[equipment]}
          </button>
        ))}
      </div>
      <div className="stat-row">
        <label>
          <span>Weeks</span>
          <input inputMode="numeric" aria-label="Weeks" value={draft.weeks} onChange={(event) => patchDraft({ weeks: clampInt(event.target.value, 1, 16, draft.weeks) })} />
        </label>
        <label>
          <span>Days</span>
          <input inputMode="numeric" aria-label="Days per week" value={draft.daysPerWeek} onChange={(event) => patchDraft({ daysPerWeek: clampInt(event.target.value, 2, 6, draft.daysPerWeek) })} />
        </label>
      </div>
      <div className="section-head">
        <h2>{draft.dayName || 'Day 1'}</h2>
        <button type="button" className="text-link" onClick={() => setLibraryOpen(true)}>
          Add lift
        </button>
      </div>
      <label className="field">
        <span>Session name</span>
        <input value={draft.dayName} onChange={(event) => patchDraft({ dayName: event.target.value })} />
      </label>
      <label className="field">
        <span>Focus</span>
        <input value={draft.dayFocus} onChange={(event) => patchDraft({ dayFocus: event.target.value })} />
      </label>
      <div className="stack">
        {draft.exercises.map((exercise) => (
          <article key={exercise.id} className="card lift-edit">
            <input aria-label="Lift name" value={exercise.name} onChange={(event) => patchDraftExercise(exercise.id, { name: event.target.value })} />
            <p className="cue">{exercise.cue}</p>
            <div className="edit-row">
              <label>
                Sets
                <input inputMode="numeric" value={exercise.sets} onChange={(event) => patchDraftExercise(exercise.id, { sets: clampInt(event.target.value, 1, 8, exercise.sets) })} />
              </label>
              <label>
                Reps
                <input value={exercise.reps} onChange={(event) => patchDraftExercise(exercise.id, { reps: event.target.value })} />
              </label>
              <span>{formatRest(exercise.restSec)}</span>
            </div>
            <button type="button" className="text-link" onClick={() => removeDraftExercise(exercise.id)}>
              Remove
            </button>
          </article>
        ))}
        {!draft.exercises.length ? <Empty title="No lifts yet" body="Add one from the library." /> : null}
      </div>
      <div className="section-head">
        <h2>Week of meals</h2>
      </div>
      <p className="fine">A sample week linked to recipes. The full editor for every day can wait; this is the shape of the plan.</p>
      <div className="stack tight">
        {meals.map((line) => (
          <div key={line.day} className="line-item column">
            <strong>{line.day}</strong>
            <span>{line.meals}</span>
          </div>
        ))}
      </div>
      <div className="section-head">
        <h2>Recipe</h2>
      </div>
      <label className="field">
        <span>Name</span>
        <input value={draft.recipeName} onChange={(event) => patchDraft({ recipeName: event.target.value })} />
      </label>
      <div className="stat-row">
        <label>
          <span>Minutes</span>
          <input inputMode="numeric" aria-label="Recipe minutes" value={draft.recipeMinutes} onChange={(event) => patchDraft({ recipeMinutes: clampInt(event.target.value, 1, 180, draft.recipeMinutes) })} />
        </label>
        <label>
          <span>Servings</span>
          <input inputMode="numeric" aria-label="Recipe servings" value={draft.recipeServings} onChange={(event) => patchDraft({ recipeServings: clampInt(event.target.value, 1, 12, draft.recipeServings) })} />
        </label>
      </div>
      <label className="field">
        <span>Ingredients</span>
        <textarea value={draft.recipeIngredients} onChange={(event) => patchDraft({ recipeIngredients: event.target.value })} />
      </label>
      <label className="field">
        <span>Steps</span>
        <textarea value={draft.recipeSteps} onChange={(event) => patchDraft({ recipeSteps: event.target.value })} />
      </label>
      <div className="section-head">
        <h2>Price</h2>
      </div>
      <div className="seg">
        <button type="button" className={draft.price === 0 ? 'on' : ''} onClick={() => patchDraft({ price: 0 })}>
          Free
        </button>
        <button type="button" className={draft.price > 0 ? 'on' : ''} onClick={() => patchDraft({ price: draft.price > 0 ? draft.price : 39 })}>
          Paid
        </button>
      </div>
      {draft.price > 0 ? (
        <>
          <label className="field">
            <span>One-time price</span>
            <input inputMode="decimal" aria-label="Price" value={draft.price} onChange={(event) => patchDraft({ price: clampInt(event.target.value, 1, 500, draft.price) })} />
          </label>
          <p className="fine">
            Forgely keeps {usd(payoutSplit(draft.price).fee)}. You earn {usd(payoutSplit(draft.price).creator)}.
          </p>
        </>
      ) : (
        <p className="fine">Free programs can be published by any lifter.</p>
      )}
      <div className="stack">
        <Btn className="btn-full" onClick={publish}>
          {draft.published ? 'Unpublish' : 'Publish'}
        </Btn>
        <Btn variant="ghost" className="btn-full" onClick={() => nav.push({ name: 'program', programId: 'my-draft' })}>
          Preview as a lifter
        </Btn>
      </div>
      {libraryOpen ? (
        <Sheet title="Exercise library" onClose={() => setLibraryOpen(false)}>
          <div className="stack tight">
            {exerciseLibrary.map((exercise) => (
              <button
                key={exercise.name}
                type="button"
                className="line-item"
                onClick={() => {
                  addDraftExercise({ ...exercise, id: uid('lift') });
                  setLibraryOpen(false);
                }}
              >
                <strong>{exercise.name}</strong>
                <span>
                  {exercise.sets} × {exercise.reps}
                </span>
              </button>
            ))}
          </div>
        </Sheet>
      ) : null}
    </section>
  );
}

function clampInt(raw: string, min: number, max: number, fallback: number): number {
  const value = Number(raw);
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function Payouts() {
  const { state, setPayoutConnected } = useStore();
  const example = payoutSplit(49);
  return (
    <section className="screen" data-screen="payouts">
      <TopBar title="Sales and payouts" />
      <p className="lede">One-time program sales. Forgely keeps 20% and pays out the rest.</p>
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
        <p className="fine">This row is an illustration, not a real charge.</p>
      </div>
      <div className="card">
        <p className="kicker">Payout account</p>
        <strong>{state.payoutConnected ? 'Connected · sample account' : 'Not connected'}</strong>
        <p className="fine">A real build would connect a payout provider. This toggle only lives on your phone.</p>
        <Btn variant="ghost" onClick={() => setPayoutConnected(!state.payoutConnected)}>
          {state.payoutConnected ? 'Disconnect sample account' : 'Connect sample account'}
        </Btn>
      </div>
      <h2>Your programs</h2>
      <div className="line-item column">
        <strong>{state.draft.title || 'Untitled'}</strong>
        <span>{state.draft.published ? 'Published' : 'Draft'} · {state.draft.price === 0 ? 'Free' : usd(state.draft.price)} · 0 sales · {usd(0)}</span>
      </div>
    </section>
  );
}
