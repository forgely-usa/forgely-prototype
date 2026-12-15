import assert from 'node:assert/strict';
import { programs } from './data';
import { buildGrocery, formatQty, isPR, recipeForMeal, scaleWeight } from './logic';
import type { Profile } from './types';

const profile: Profile = {
  name: 'Matt',
  role: 'lifter',
  goal: 'muscle',
  experience: 'some',
  daysPerWeek: 4,
  equipment: 'full',
  diet: 'any',
  allergies: [],
  bio: '',
  photosPrivate: true,
};

const ember = programs.find((program) => program.id === 'ember');
assert.ok(ember);

const lines = buildGrocery(ember, profile, {}, [], [], 'ember:4');
const amount = (id: string) => lines.find((line) => line.ingredientId === id)?.amount;
assert.equal(amount('chicken-breast'), 30);
assert.equal(amount('rolled-oats'), 240);

const vegan = buildGrocery(ember, { ...profile, diet: 'vegan' }, {}, [], [], 'ember:4');
assert.equal(vegan.find((line) => line.ingredientId === 'chicken-breast'), undefined);
assert.equal(vegan.find((line) => line.ingredientId === 'tofu')?.amount, 48);

const gluten = buildGrocery(ember, { ...profile, allergies: ['gluten'] }, {}, [], [], 'ember:4');
assert.equal(gluten.find((line) => line.ingredientId === 'rolled-oats'), undefined);

const doubled = buildGrocery(ember, profile, { 'chicken-bowl': 2 }, [], [], 'ember:4');
assert.equal(doubled.find((line) => line.ingredientId === 'chicken-breast')?.amount, 60);

const removedKey = lines.find((line) => line.ingredientId === 'chicken-breast')?.key;
assert.ok(removedKey);
const without = buildGrocery(ember, profile, {}, [removedKey], [], 'ember:4');
assert.equal(without.find((line) => line.ingredientId === 'chicken-breast'), undefined);

assert.equal(formatQty(0.5, 'cup'), '0.5 cup');
assert.equal(formatQty(2, 'clove'), '2 cloves');
assert.equal(scaleWeight(155, 'some'), 155);
assert.equal(scaleWeight(0, 'advanced'), 0);
assert.equal(isPR(270, 5, { weight: 265, reps: 5 }), true);
assert.equal(isPR(265, 5, { weight: 265, reps: 5 }), false);

const breakfast = ember.days[0]?.meals[0];
assert.ok(breakfast);
assert.equal(recipeForMeal(breakfast, { ...profile, diet: 'vegan' }).id, 'oats-vegan');

console.log('logic tests passed');
