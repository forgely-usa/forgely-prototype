import { Btn, Empty, Icon, PhotoButton, Plate, Ring, TopBar, Wordmark } from '../components';
import { shrinkImage } from '../photos';
import {
  WEEKDAY_SHORT,
  formatToday,
  getProgram,
  mealKey,
  nextTrainingIndex,
  plannedProtein,
  recipeForMeal,
  sessionKey,
  weekProgress,
  weekdayIndex,
} from '../logic';
import { useNav } from '../nav';
import { useStore } from '../store';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function Today() {
  const { state, toggleMeal, setMealPhoto, notify } = useStore();
  const nav = useNav();
  const program = getProgram(state.draft, state.profile.name, state.activeProgramId);
  const today = weekdayIndex();
  const alertsOn = state.notifs.plan || state.notifs.social || state.notifs.updates || state.notifs.grocery;

  if (!program) {
    return (
      <section className="screen" data-screen="today">
        <header className="hero-head">
          <Wordmark />
        </header>
        <Empty title="No program yet" body="Pick one to put today’s workout and meals on this screen." action={<Btn onClick={() => nav.tab('discover')}>Browse programs</Btn>} />
      </section>
    );
  }

  const day = program.days[today];
  const progress = weekProgress(program, state.logs, state.week);
  const protein = plannedProtein(program, state.profile, today);
  const nextIndex = day.exercises.length ? today : nextTrainingIndex(program, today);
  const photoMeal = day.meals[0];

  return (
    <section className="screen" data-screen="today">
      <header className="hero-head">
        <Wordmark />
        <button type="button" className="icon-btn" aria-label="Notifications" onClick={() => nav.push({ name: 'notifications' })}>
          <Icon name="bell" />
          {alertsOn ? <i className="dot" /> : null}
        </button>
      </header>
      <p className="date-line">{formatToday()}</p>
      <h1 className="hello">
        {greeting()}, {state.profile.name.split(' ')[0] || 'lifter'}.
      </h1>
      <button type="button" className="program-link" onClick={() => nav.push({ name: 'program', programId: program.id })}>
        {program.title}
        <Icon name="chevron" size={16} />
      </button>

      <div className="card progress-card">
        <Ring done={progress.done} total={progress.total} />
        <div>
          <p className="kicker">
            Week {state.week} of {program.weeks}
          </p>
          <strong>
            {progress.done} of {progress.total} sessions logged
          </strong>
          <button type="button" className="text-link" onClick={() => nav.push({ name: 'week' })}>
            See the week
          </button>
        </div>
      </div>

      <div className="week-dots" aria-label="This week">
        {program.days.map((item, index) => {
          const done = Boolean(state.logs[sessionKey(program.id, state.week, index)]?.completed);
          return (
            <button
              key={WEEKDAY_SHORT[index]}
              type="button"
              className={`dot-btn ${index === today ? 'today' : ''} ${done ? 'done' : ''} ${item.exercises.length ? '' : 'rest'}`}
              onClick={() => nav.push({ name: 'day', dayIndex: index })}
            >
              <span>{WEEKDAY_SHORT[index]}</span>
              <i />
            </button>
          );
        })}
      </div>

      {day.exercises.length ? (
        <article className="card session-card">
          <p className="kicker">Today’s work</p>
          <h2>{day.name}</h2>
          <p>{day.focus}</p>
          <p className="muted">
            {day.exercises.length} lifts · about {day.minutes} min
          </p>
          <ul className="preview-lifts">
            {day.exercises.slice(0, 4).map((exercise) => (
              <li key={exercise.id}>{exercise.name}</li>
            ))}
          </ul>
          <Btn className="btn-full" onClick={() => nav.push({ name: 'workout', programId: program.id, week: state.week, dayIndex: today })}>
            {state.logs[sessionKey(program.id, state.week, today)]?.completed ? 'Review session' : 'Start session'}
          </Btn>
        </article>
      ) : (
        <article className="card session-card">
          <p className="kicker">Today</p>
          <h2>Rest</h2>
          <p>{day.focus}</p>
          <Btn className="btn-full" onClick={() => nav.push({ name: 'workout', programId: program.id, week: state.week, dayIndex: nextIndex })}>
            Open {WEEKDAY_SHORT[nextIndex]} · {program.days[nextIndex]?.name}
          </Btn>
        </article>
      )}

      <div className="section-head">
        <h2>Today’s meals</h2>
        <span>{protein}g protein planned</span>
      </div>
      <div className="stack">
        {day.meals.map((meal) => {
          const recipe = recipeForMeal(meal, state.profile);
          const key = mealKey(program.id, state.week, meal.id);
          const mark = state.meals[key];
          return (
            <div key={meal.id} className={`meal-row ${mark?.eaten ? 'eaten' : ''}`}>
              <button
                type="button"
                className={`check ${mark?.eaten ? 'on' : ''}`}
                aria-label={mark?.eaten ? `Mark ${meal.slot} not eaten` : `Mark ${meal.slot} eaten`}
                aria-pressed={Boolean(mark?.eaten)}
                onClick={() => toggleMeal(key)}
              >
                {mark?.eaten ? <Icon name="check" size={16} /> : null}
              </button>
              <button type="button" className="meal-main" onClick={() => nav.push({ name: 'recipe', recipeId: recipe.id })}>
                <Plate colors={recipe.plate} />
                <span>
                  <small>{meal.slot}</small>
                  <strong>{recipe.name}</strong>
                  <em>
                    {recipe.protein}g protein · {recipe.minutes} min
                  </em>
                </span>
              </button>
              {mark?.photo ? <img className="meal-photo" src={mark.photo} alt="" /> : null}
            </div>
          );
        })}
      </div>
      <div className="inline-actions">
        {photoMeal ? (
          <PhotoButton
            label="Meal photo"
            onPick={(file) => {
              shrinkImage(file)
                .then((photo) => {
                  setMealPhoto(mealKey(program.id, state.week, photoMeal.id), photo);
                  notify('Photo saved on this phone.');
                })
                .catch(() => notify('Could not read that photo.'));
            }}
          />
        ) : null}
        <Btn variant="ghost" onClick={() => nav.tab('grocery')}>
          Grocery list
        </Btn>
      </div>
    </section>
  );
}

export function Week() {
  const { state, setWeek } = useStore();
  const nav = useNav();
  const program = getProgram(state.draft, state.profile.name, state.activeProgramId);
  if (!program) {
    return (
      <section className="screen" data-screen="week">
        <TopBar title="This week" />
        <Empty title="No program yet" body="Follow a program to see the week." action={<Btn onClick={() => nav.tab('discover')}>Discover</Btn>} />
      </section>
    );
  }
  const today = weekdayIndex();
  return (
    <section className="screen" data-screen="week">
      <TopBar title="This week" sub={program.title} />
      <div className="week-switch">
        <button type="button" className="icon-btn" aria-label="Previous week" disabled={state.week <= 1} onClick={() => setWeek(state.week - 1)}>
          <Icon name="back" />
        </button>
        <div>
          <p className="kicker">Your week</p>
          <strong>
            {state.week} of {program.weeks}
          </strong>
        </div>
        <button type="button" className="icon-btn flip" aria-label="Next week" disabled={state.week >= program.weeks} onClick={() => setWeek(state.week + 1)}>
          <Icon name="back" />
        </button>
      </div>
      <div className="stack">
        {program.days.map((day, index) => {
          const done = Boolean(state.logs[sessionKey(program.id, state.week, index)]?.completed);
          return (
            <button key={`${day.name}-${index}`} type="button" className="day-card" onClick={() => nav.push({ name: 'day', dayIndex: index })}>
              <span className={`day-badge ${index === today ? 'today' : ''}`}>{WEEKDAY_SHORT[index]}</span>
              <span>
                <strong>{day.exercises.length ? day.name : 'Rest'}</strong>
                <small>{day.exercises.length ? `${day.exercises.length} lifts · ${day.meals.length} meals` : `${day.meals.length} meals`}</small>
              </span>
              <em>{done ? 'Logged' : index === today ? 'Today' : ''}</em>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function Day({ dayIndex }: { dayIndex: number }) {
  const { state, toggleMeal, setMealPhoto, notify } = useStore();
  const nav = useNav();
  const program = getProgram(state.draft, state.profile.name, state.activeProgramId);
  const day = program?.days[dayIndex];
  if (!program || !day) {
    return (
      <section className="screen" data-screen="day">
        <TopBar title="Day" />
        <Empty title="That day isn’t here" body="Head back to the week." />
      </section>
    );
  }
  return (
    <section className="screen" data-screen="day">
      <TopBar title={`${WEEKDAY_SHORT[dayIndex]} · ${day.exercises.length ? day.name : 'Rest'}`} sub={`Week ${state.week}`} />
      <p className="lede">{day.focus}</p>
      {day.exercises.length ? (
        <>
          <div className="stack tight">
            {day.exercises.map((exercise) => (
              <div key={exercise.id} className="line-item">
                <strong>{exercise.name}</strong>
                <span>
                  {exercise.sets} × {exercise.reps}
                </span>
              </div>
            ))}
          </div>
          <Btn className="btn-full" onClick={() => nav.push({ name: 'workout', programId: program.id, week: state.week, dayIndex })}>
            {state.logs[sessionKey(program.id, state.week, dayIndex)]?.completed ? 'Review session' : 'Log this session'}
          </Btn>
        </>
      ) : null}
      <div className="section-head">
        <h2>Meals</h2>
      </div>
      <div className="stack">
        {day.meals.map((meal) => {
          const recipe = recipeForMeal(meal, state.profile);
          const key = mealKey(program.id, state.week, meal.id);
          const mark = state.meals[key];
          return (
            <div key={meal.id} className={`meal-row ${mark?.eaten ? 'eaten' : ''}`}>
              <button type="button" className={`check ${mark?.eaten ? 'on' : ''}`} aria-pressed={Boolean(mark?.eaten)} aria-label={`Toggle ${meal.slot}`} onClick={() => toggleMeal(key)}>
                {mark?.eaten ? <Icon name="check" size={16} /> : null}
              </button>
              <button type="button" className="meal-main" onClick={() => nav.push({ name: 'recipe', recipeId: recipe.id })}>
                <Plate colors={recipe.plate} />
                <span>
                  <small>{meal.slot}</small>
                  <strong>{recipe.name}</strong>
                </span>
              </button>
              <PhotoButton
                label="Photo"
                onPick={(file) => {
                  shrinkImage(file)
                    .then((photo) => {
                      setMealPhoto(key, photo);
                      notify('Photo saved on this phone.');
                    })
                    .catch(() => notify('Could not read that photo.'));
                }}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
