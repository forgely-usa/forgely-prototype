import { useState } from 'react';
import { Btn, Empty, Sheet, TopBar } from '../components';
import { SPECIALTIES, goalFromTags } from '../creatorData';
import { SLOT_NAMES, TRAIN_DAYS, blankSession, exerciseLibrary, recipes, recipesById } from '../data';
import { EQUIPMENT_LABEL, LEVEL_LABEL, WEEKDAY_SHORT, draftById, formatRest, isMine, payoutSplit, uid, usd } from '../logic';
import { useNav } from '../nav';
import { useStore } from '../store';
import type { CreatorDraft, DraftExercise, DraftSession, Equipment, Level } from '../types';
import { MultiChips } from './Creator';

const REST_OPTIONS = [45, 60, 90, 120, 150, 180, 240];

function clampInt(raw: string, min: number, max: number, fallback: number): number {
  const value = Number(raw);
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function Studio({ programId }: { programId: string }) {
  const { state, updateDraft, setPublished, deleteProgram, notify } = useStore();
  const nav = useNav();
  const draft = draftById(state, programId);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [pick, setPick] = useState<{ day: number; slot: number } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!draft) {
    return (
      <section className="screen" data-screen="studio">
        <TopBar title="Program builder" />
        <Empty title="Program not found" body="It may have been deleted." />
      </section>
    );
  }
  const edit = (fn: (current: CreatorDraft) => CreatorDraft) => updateDraft(programId, fn);
  const patch = (value: Partial<CreatorDraft>) => edit((current) => ({ ...current, ...value }));
  const session: DraftSession = draft.sessions.find((item) => item.id === activeId) ?? draft.sessions[0] ?? blankSession();
  const setSession = (value: Partial<DraftSession>) =>
    edit((current) => ({ ...current, sessions: current.sessions.map((item) => (item.id === session.id ? { ...item, ...value } : item)) }));
  const setLift = (liftId: string, value: Partial<DraftExercise>) =>
    setSession({ exercises: session.exercises.map((lift) => (lift.id === liftId ? { ...lift, ...value } : lift)) });
  const addLift = (lift: Omit<DraftExercise, 'id'>) => setSession({ exercises: [...session.exercises, { ...lift, id: uid('lift') }] });
  const options = state.creator.goals.length ? SPECIALTIES.filter((item) => state.creator.goals.includes(item.id)) : SPECIALTIES;
  const split = payoutSplit(draft.price);
  const trainDays = TRAIN_DAYS[Math.min(7, Math.max(1, draft.daysPerWeek))] ?? [];
  const built = draft.sessions.filter((item) => item.exercises.length);
  const schedule = trainDays
    .map((day, index) => `${WEEKDAY_SHORT[day]} ${built.length ? (built[index % built.length]?.name ?? '') : '—'}`)
    .join(' · ');

  const publish = () => {
    if (!draft.title.trim() || !built.length) {
      notify('Add a title and at least one lift.');
      return;
    }
    setPublished(!draft.published, programId);
    notify(draft.published ? 'Moved back to draft. Hidden from Discover.' : 'Published. It’s in Discover now.');
  };

  return (
    <section className="screen creator-screen" data-screen="studio">
      <TopBar
        title="Program builder"
        sub={draft.published ? 'Published' : 'Draft'}
        right={
          <button type="button" className="text-link" onClick={() => nav.push({ name: 'program', programId })}>
            Preview
          </button>
        }
      />
      <div className="card publish-card">
        <label className="switch-row compact">
          <span>
            <strong>{draft.published ? 'Published' : 'Draft'}</strong>
            <small className="block">{draft.published ? 'Showing in the athlete Discover list on this phone.' : 'Only you can see it. Publish to list it in Discover.'}</small>
          </span>
          <button type="button" className={`switch ${draft.published ? 'on' : ''}`} aria-pressed={draft.published} aria-label="Published" onClick={publish}>
            <i />
          </button>
        </label>
      </div>

      <div className="section-head">
        <h2>Basics</h2>
      </div>
      <label className="field">
        <span>Title</span>
        <input value={draft.title} maxLength={48} placeholder="Name your program" onChange={(event) => patch({ title: event.target.value })} />
      </label>
      <label className="field">
        <span>Tagline</span>
        <input value={draft.tagline} maxLength={90} onChange={(event) => patch({ tagline: event.target.value })} />
      </label>
      <label className="field">
        <span>Description</span>
        <textarea value={draft.description} maxLength={320} onChange={(event) => patch({ description: event.target.value })} />
      </label>
      <p className="kicker">Goals this program targets</p>
      <MultiChips
        items={options}
        value={draft.tags}
        onChange={(tags) => patch({ tags, goal: goalFromTags(tags, draft.goal) })}
      />
      <p className="fine">
        {state.creator.goals.length ? 'From your creator specialties. ' : ''}
        <button type="button" className="text-link inline" onClick={() => nav.push({ name: 'creatorSettings' })}>
          Edit specialties
        </button>
      </p>
      <p className="kicker">Level</p>
      <div className="chips wrap">
        {(Object.keys(LEVEL_LABEL) as Level[]).map((level) => (
          <button key={level} type="button" className={`chip ${draft.level === level ? 'on' : ''}`} onClick={() => patch({ level })}>
            {LEVEL_LABEL[level]}
          </button>
        ))}
      </div>
      <p className="kicker">Equipment</p>
      <div className="chips wrap">
        {(Object.keys(EQUIPMENT_LABEL) as Equipment[]).map((equipment) => (
          <button key={equipment} type="button" className={`chip ${draft.equipment === equipment ? 'on' : ''}`} onClick={() => patch({ equipment })}>
            {EQUIPMENT_LABEL[equipment]}
          </button>
        ))}
      </div>
      <div className="stat-row two">
        <label>
          <span>Weeks</span>
          <input inputMode="numeric" aria-label="Weeks" value={draft.weeks} onChange={(event) => patch({ weeks: clampInt(event.target.value, 1, 16, draft.weeks) })} />
        </label>
        <label>
          <span>Days per week</span>
          <input inputMode="numeric" aria-label="Days per week" value={draft.daysPerWeek} onChange={(event) => patch({ daysPerWeek: clampInt(event.target.value, 1, 7, draft.daysPerWeek) })} />
        </label>
      </div>

      <div className="section-head">
        <h2>Training</h2>
        <button
          type="button"
          className="text-link"
          onClick={() => {
            const next = blankSession(`Day ${draft.sessions.length + 1}`, '');
            patch({ sessions: [...draft.sessions, next] });
            setActiveId(next.id);
          }}
        >
          Add session
        </button>
      </div>
      <p className="fine">Week plan: {schedule || 'add a session'}</p>
      <div className="chips wrap">
        {draft.sessions.map((item) => (
          <button key={item.id} type="button" className={`chip ${item.id === session.id ? 'on' : ''}`} aria-pressed={item.id === session.id} onClick={() => setActiveId(item.id)}>
            {item.name || 'Session'}
          </button>
        ))}
      </div>
      <label className="field">
        <span>Session name</span>
        <input value={session.name} onChange={(event) => setSession({ name: event.target.value })} />
      </label>
      <label className="field">
        <span>Focus</span>
        <input value={session.focus} onChange={(event) => setSession({ focus: event.target.value })} />
      </label>
      <div className="stack">
        {session.exercises.map((exercise, index) => (
          <article key={exercise.id} className="card lift-edit">
            <div className="between">
              <input aria-label="Lift name" value={exercise.name} onChange={(event) => setLift(exercise.id, { name: event.target.value })} />
              <span className="lift-order">
                <button
                  type="button"
                  className="icon-mini"
                  aria-label="Move up"
                  disabled={index === 0}
                  onClick={() => {
                    const next = [...session.exercises];
                    const [moved] = next.splice(index, 1);
                    if (moved) next.splice(index - 1, 0, moved);
                    setSession({ exercises: next });
                  }}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="icon-mini"
                  aria-label="Move down"
                  disabled={index === session.exercises.length - 1}
                  onClick={() => {
                    const next = [...session.exercises];
                    const [moved] = next.splice(index, 1);
                    if (moved) next.splice(index + 1, 0, moved);
                    setSession({ exercises: next });
                  }}
                >
                  ↓
                </button>
              </span>
            </div>
            <input aria-label="Form cue" className="cue-input" placeholder="Short form cue" value={exercise.cue} onChange={(event) => setLift(exercise.id, { cue: event.target.value })} />
            <div className="edit-row">
              <label>
                Sets
                <input inputMode="numeric" value={exercise.sets} onChange={(event) => setLift(exercise.id, { sets: clampInt(event.target.value, 1, 10, exercise.sets) })} />
              </label>
              <label>
                Reps
                <input value={exercise.reps} onChange={(event) => setLift(exercise.id, { reps: event.target.value })} />
              </label>
              <label>
                Rest
                <select aria-label="Rest" value={exercise.restSec} onChange={(event) => setLift(exercise.id, { restSec: Number(event.target.value) })}>
                  {(REST_OPTIONS.includes(exercise.restSec) ? REST_OPTIONS : [...REST_OPTIONS, exercise.restSec].sort((a, b) => a - b)).map((sec) => (
                    <option key={sec} value={sec}>
                      {formatRest(sec)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <input aria-label="Target or note" className="cue-input" placeholder="Target weight or effort, e.g. RPE 8" value={exercise.note ?? ''} onChange={(event) => setLift(exercise.id, { note: event.target.value })} />
            <button type="button" className="text-link" onClick={() => setSession({ exercises: session.exercises.filter((lift) => lift.id !== exercise.id) })}>
              Remove
            </button>
          </article>
        ))}
        {!session.exercises.length ? <Empty title="No lifts yet" body="Add one from the library or write your own." /> : null}
      </div>
      <div className="inline-actions wrapped">
        <Btn variant="ghost" onClick={() => setLibraryOpen(true)}>
          Add from library
        </Btn>
        <Btn
          variant="ghost"
          onClick={() => addLift({ name: 'New lift', cue: '', sets: 3, reps: '8–10', restSec: 90 })}
        >
          Custom lift
        </Btn>
        {draft.sessions.length > 1 ? (
          <button
            type="button"
            className="text-link"
            onClick={() => {
              patch({ sessions: draft.sessions.filter((item) => item.id !== session.id) });
              setActiveId(null);
            }}
          >
            Remove session
          </button>
        ) : null}
      </div>

      <div className="section-head">
        <h2>Meals</h2>
      </div>
      <p className="fine">Tap a meal to swap the recipe. Lifters see this plan next to the training and get a grocery list from it.</p>
      <div className="stack tight">
        {WEEKDAY_SHORT.map((day, dayIndex) => (
          <div key={day} className="meal-day">
            <strong>{day}</strong>
            <div className="meal-slots">
              {SLOT_NAMES.map((slot, slotIndex) => {
                const id = draft.mealPlan[dayIndex]?.[slotIndex];
                return (
                  <button key={slot} type="button" className="meal-slot" onClick={() => setPick({ day: dayIndex, slot: slotIndex })}>
                    <small>{slot}</small>
                    <span>{(id && recipesById[id]?.name) || 'Pick a recipe'}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <label className="field">
        <span>Meal prep notes</span>
        <textarea
          value={draft.mealPrep}
          placeholder="What to cook on prep day for the week"
          onChange={(event) => patch({ mealPrep: event.target.value })}
        />
      </label>
      <div className="section-head">
        <h2>Your recipe</h2>
      </div>
      <label className="field">
        <span>Name</span>
        <input value={draft.recipeName} onChange={(event) => patch({ recipeName: event.target.value })} />
      </label>
      <div className="stat-row two">
        <label>
          <span>Minutes</span>
          <input inputMode="numeric" aria-label="Recipe minutes" value={draft.recipeMinutes} onChange={(event) => patch({ recipeMinutes: clampInt(event.target.value, 1, 180, draft.recipeMinutes) })} />
        </label>
        <label>
          <span>Servings</span>
          <input inputMode="numeric" aria-label="Recipe servings" value={draft.recipeServings} onChange={(event) => patch({ recipeServings: clampInt(event.target.value, 1, 12, draft.recipeServings) })} />
        </label>
      </div>
      <label className="field">
        <span>Ingredients</span>
        <textarea value={draft.recipeIngredients} onChange={(event) => patch({ recipeIngredients: event.target.value })} />
      </label>
      <label className="field">
        <span>Steps</span>
        <textarea value={draft.recipeSteps} onChange={(event) => patch({ recipeSteps: event.target.value })} />
      </label>
      <p className="fine">Your own recipes are saved with the program as notes. The meal plan above uses the shared recipe library in this prototype.</p>

      <div className="section-head">
        <h2>Price</h2>
      </div>
      <div className="seg two">
        <button type="button" className={draft.price === 0 ? 'on' : ''} onClick={() => patch({ price: 0 })}>
          Free
        </button>
        <button type="button" className={draft.price > 0 ? 'on' : ''} onClick={() => patch({ price: draft.price > 0 ? draft.price : 39 })}>
          Paid
        </button>
      </div>
      {draft.price > 0 ? (
        <>
          <label className="field">
            <span>One-time price (USD)</span>
            <input inputMode="decimal" aria-label="Price" value={draft.price} onChange={(event) => patch({ price: clampInt(event.target.value, 1, 500, draft.price) })} />
          </label>
          <p className="fine">
            Forgely keeps {usd(split.fee)} (20%). You earn {usd(split.creator)} per sale.
          </p>
          <label className="switch-row">
            <span>
              Free preview of week 1
              <small className="block">Lets lifters look inside before they buy.</small>
            </span>
            <button type="button" className={`switch ${draft.freePreview ? 'on' : ''}`} aria-pressed={draft.freePreview} aria-label="Free preview of week 1" onClick={() => patch({ freePreview: !draft.freePreview })}>
              <i />
            </button>
          </label>
          <label className="field">
            <span>Discount code (optional)</span>
            <input value={draft.discountCode} placeholder="e.g. FIRSTWEEK" autoCapitalize="characters" onChange={(event) => patch({ discountCode: event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })} />
          </label>
        </>
      ) : (
        <p className="fine">Free programs can be published by any lifter.</p>
      )}

      <div className="stack">
        <Btn className="btn-full" onClick={publish}>
          {draft.published ? 'Unpublish' : 'Publish to Discover'}
        </Btn>
        <Btn variant="ghost" className="btn-full" onClick={() => nav.push({ name: 'program', programId })}>
          Preview as a lifter
        </Btn>
        {programId !== 'my-draft' && isMine(state, programId) ? (
          <Btn variant="danger" className="btn-full" onClick={() => setConfirmDelete(true)}>
            Delete program
          </Btn>
        ) : null}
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
                  addLift(exercise);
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
      {pick ? (
        <Sheet title={`${WEEKDAY_SHORT[pick.day]} · ${SLOT_NAMES[pick.slot]}`} onClose={() => setPick(null)}>
          <div className="stack tight">
            {recipes.map((recipe) => (
              <button
                key={recipe.id}
                type="button"
                className={`line-item ${draft.mealPlan[pick.day]?.[pick.slot] === recipe.id ? 'picked' : ''}`}
                onClick={() => {
                  edit((current) => ({
                    ...current,
                    mealPlan: current.mealPlan.map((day, dayIndex) =>
                      dayIndex === pick.day ? day.map((value, slotIndex) => (slotIndex === pick.slot ? recipe.id : value)) : day,
                    ),
                  }));
                  setPick(null);
                }}
              >
                <strong>{recipe.name}</strong>
                <span>
                  {recipe.minutes} min · {recipe.protein} g protein
                </span>
              </button>
            ))}
          </div>
        </Sheet>
      ) : null}
      {confirmDelete ? (
        <Sheet title="Delete this program?" onClose={() => setConfirmDelete(false)}>
          <p className="fine">It disappears from Discover and your studio on this phone.</p>
          <Btn
            variant="danger"
            className="btn-full"
            onClick={() => {
              deleteProgram(programId);
              notify('Program deleted.');
              nav.reset({ name: 'programs' });
            }}
          >
            Delete
          </Btn>
          <Btn variant="ghost" className="btn-full" onClick={() => setConfirmDelete(false)}>
            Keep it
          </Btn>
        </Sheet>
      ) : null}
    </section>
  );
}

