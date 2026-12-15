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
  gender: 'na',
  units: 'imperial',
  heightCm: 175,
  weightKg: 75,
  bodyStatsSet: false,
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

// ---- body stats ----
import { cmToFtIn, epley, formatHeight, kgToLb, liftIdForName, parseBody, seedSample, switchFormUnits, weightRows } from './bodyStats';

assert.equal(Math.round(epley(200, 5)), 233);
assert.equal(epley(315, 1), 315);
assert.deepEqual(cmToFtIn(175.26), { ft: 5, inch: 9 });
assert.equal(formatHeight(175.26, 'imperial'), '5′ 9″');
assert.equal(Math.round(kgToLb(75)), 165);

const form = { gender: 'male' as const, units: 'imperial' as const, ft: '5', inch: '9', cm: '', wt: '170' };
const ok = parseBody(form);
assert.ok(ok.ok);
if (ok.ok) {
  assert.ok(Math.abs(ok.heightCm - 175.3) < 0.2);
  assert.ok(Math.abs(ok.weightKg - 77.11) < 0.05);
}
assert.equal(parseBody({ ...form, wt: '20' }).ok, false);
assert.equal(parseBody({ ...form, wt: '900' }).ok, false);
assert.equal(parseBody({ ...form, ft: '2' }).ok, false);
assert.equal(parseBody({ ...form, ft: '9' }).ok, false);
assert.equal(parseBody({ ...form, inch: '12' }).ok, false);
assert.equal(parseBody({ ...form, units: 'metric', cm: '175', wt: '80' }).ok, true);
assert.equal(parseBody({ ...form, units: 'metric', cm: '90', wt: '80' }).ok, false);
assert.equal(parseBody({ ...form, units: 'metric', cm: '175', wt: '400' }).ok, false);
const metric = switchFormUnits(form, 'metric');
assert.equal(metric.cm, '175');
assert.equal(metric.wt, '77.1');

const rows = weightRows([
  { id: 'b', date: '2026-12-08', kg: 80 },
  { id: 'a', date: '2026-12-01', kg: 81 },
  { id: 'c', date: '2026-12-15', kg: 79.5 },
]);
assert.deepEqual(rows.map((row) => row.id), ['a', 'b', 'c']);
assert.equal(rows[0]?.change, null);
assert.equal(rows[1]?.change, -1);
assert.equal(rows[2]?.change, -0.5);

assert.equal(liftIdForName('Bench press'), 'bench');
assert.equal(liftIdForName('Dumbbell bench press'), null);
assert.equal(liftIdForName('Romanian deadlift'), null);
assert.equal(liftIdForName('Overhead press'), 'ohp');
const sample = seedSample('some', 75, new Date(2026, 11, 15));
assert.equal(sample.weightLog.length, 6);
assert.equal(sample.liftLog.length, 24);
assert.ok(sample.weightLog.every((entry) => entry.sample && entry.date < '2026-12-15'));
console.log('body stats tests passed');
