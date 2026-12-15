import { useState } from 'react';
import { Btn, Empty, Plate, TopBar } from '../components';
import { recipesById } from '../data';
import { AISLES, buildGrocery, formatQty, getProgram, weekKey } from '../logic';
import { useNav } from '../nav';
import { useStore } from '../store';

export function Recipe({ recipeId }: { recipeId: string }) {
  const { state, setServings } = useStore();
  const nav = useNav();
  const recipe = recipesById[recipeId];
  if (!recipe) {
    return (
      <section className="screen" data-screen="recipe">
        <TopBar title="Recipe" />
        <Empty title="Recipe missing" body="That plate isn’t in this prototype." />
      </section>
    );
  }
  const servings = state.servings[recipe.id] ?? recipe.servings;
  const scale = servings / Math.max(1, recipe.servings);
  const program = getProgram(state.draft, state.profile.name, state.activeProgramId);
  return (
    <section className="screen" data-screen="recipe">
      <TopBar title={recipe.name} sub={`${recipe.minutes} min`} />
      <div className="recipe-hero">
        <Plate colors={recipe.plate} large />
        <p>{recipe.blurb}</p>
        <div className="meta-row">
          <span>{Math.round(recipe.calories * scale)} cal</span>
          <span>{Math.round(recipe.protein * scale)}g protein</span>
          <span>{recipe.minutes} min</span>
        </div>
      </div>
      <div className="servings">
        <span>Servings</span>
        <div>
          <button type="button" aria-label="Fewer servings" onClick={() => setServings(recipe.id, servings - 1)} disabled={servings <= 1}>
            −
          </button>
          <strong>{servings}</strong>
          <button type="button" aria-label="More servings" onClick={() => setServings(recipe.id, servings + 1)} disabled={servings >= 8}>
            +
          </button>
        </div>
      </div>
      <p className="fine">Servings scale every time this recipe shows up on the grocery list.</p>
      {recipe.allergens.length ? <p className="fine">Contains {recipe.allergens.join(', ')}.</p> : null}
      <h2>Ingredients</h2>
      <ul className="ingredient-list">
        {recipe.ingredients.map((item) => (
          <li key={item.id}>
            <span>{item.name}</span>
            <strong>{formatQty(item.amount * scale, item.unit)}</strong>
          </li>
        ))}
      </ul>
      <h2>Steps</h2>
      <ol className="steps">
        {recipe.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {program ? (
        <Btn variant="ghost" className="btn-full" onClick={() => nav.tab('grocery')}>
          Open grocery list
        </Btn>
      ) : null}
      <p className="fine quiet">Calories and protein are for the plate. This is not a full food log.</p>
    </section>
  );
}

export function Grocery() {
  const { state, toggleGrocery, removeGrocery, addGrocery } = useStore();
  const nav = useNav();
  const program = getProgram(state.draft, state.profile.name, state.activeProgramId);
  const [draft, setDraft] = useState('');
  if (!program) {
    return (
      <section className="screen" data-screen="grocery">
        <header className="hero-head">
          <h1>Grocery</h1>
        </header>
        <Empty title="No list yet" body="Follow a program and the week’s meals become a shopping list." action={<Btn onClick={() => nav.tab('discover')}>Discover</Btn>} />
      </section>
    );
  }
  const currentWeekKey = weekKey(program.id, state.week);
  const lines = buildGrocery(program, state.profile, state.servings, state.groceryRemoved, state.groceryAdded, currentWeekKey);
  const checked = lines.filter((line) => state.groceryChecked[line.key]).length;
  return (
    <section className="screen" data-screen="grocery">
      <header className="hero-head">
        <div>
          <p className="kicker">
            Week {state.week} · {program.title}
          </p>
          <h1>Grocery</h1>
        </div>
      </header>
      <p className="lede">
        {checked} of {lines.length} checked. Combined from this week’s meals.
      </p>
      {AISLES.map((aisle) => {
        const group = lines.filter((line) => line.aisle === aisle);
        if (!group.length) return null;
        return (
          <section key={aisle}>
            <h2 className="aisle">{aisle}</h2>
            <ul className="g-list">
              {group.map((line) => {
                const on = Boolean(state.groceryChecked[line.key]);
                return (
                  <li key={line.key}>
                    <button type="button" className={`g-row ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => toggleGrocery(line.key)}>
                      <span className="box" />
                      <span>{line.name}</span>
                      {line.added ? null : <strong>{formatQty(line.amount, line.unit)}</strong>}
                    </button>
                    <button type="button" className="g-x" aria-label={`Remove ${line.name}`} onClick={() => removeGrocery(line.key)}>
                      ×
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <form
        className="g-add"
        onSubmit={(event) => {
          event.preventDefault();
          addGrocery(draft, currentWeekKey);
          setDraft('');
        }}
      >
        <input aria-label="Add a grocery item" placeholder="Add an item" value={draft} onChange={(event) => setDraft(event.target.value)} />
        <Btn type="submit" variant="tiny">
          Add
        </Btn>
      </form>
    </section>
  );
}
