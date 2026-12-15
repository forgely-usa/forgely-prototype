import type {
  CreatorDraft,
  DraftExercise,
  DraftSession,
  Exercise,
  FeedPost,
  Ingredient,
  MealSlot,
  MealSlotName,
  Person,
  Program,
  Recipe,
  TrainingDay,
} from './types';

export const DRAFT_ID = 'my-draft';

const Produce = 'Produce';
const Meat = 'Meat & seafood';
const Dairy = 'Dairy & eggs';
const Dry = 'Dry goods';
const Pantry = 'Pantry';
const Frozen = 'Frozen';

function ing(id: string, name: string, amount: number, unit: string, aisle: string): Ingredient {
  return { id, name, amount, unit, aisle };
}

export const people: Person[] = [
  {
    id: 'avery',
    name: 'Avery Cole',
    handle: '@avery.builds',
    hue: 18,
    kind: 'creator',
    focus: 'Hypertrophy',
    bio: 'Writes five-day muscle blocks with meals that repeat on purpose. The feed is part of the program, not a side room.',
  },
  {
    id: 'jordan',
    name: 'Jordan Hale',
    handle: '@jordan.lifts',
    hue: 205,
    kind: 'creator',
    focus: 'Strength',
    bio: 'Keeps the week to four barbell days and enough food to recover. Add weight only when every set hits the top.',
  },
  {
    id: 'samira',
    name: 'Samira Voss',
    handle: '@samira.voss',
    hue: 338,
    kind: 'creator',
    focus: 'Fat loss',
    bio: 'Builds cuts that still include the big lifts. The plates are the plan. Nobody is logging every bite.',
  },
  {
    id: 'leo',
    name: 'Leo Park',
    handle: '@leo.at.home',
    hue: 152,
    kind: 'creator',
    focus: 'Home gym',
    bio: 'Programs for a pair of dumbbells and a patch of floor. The work still counts if the gym is the living room.',
  },
  {
    id: 'riley',
    name: 'Riley Moss',
    handle: '@riley.moss',
    hue: 28,
    kind: 'lifter',
    focus: 'Lifter',
    bio: 'On Ember Hypertrophy. Posts the sessions that were actually hard.',
  },
  {
    id: 'casey',
    name: 'Casey Nguyen',
    handle: '@casey.nguyen',
    hue: 212,
    kind: 'lifter',
    focus: 'Lifter',
    bio: 'Chasing a quiet bench PR this block.',
  },
  {
    id: 'quinn',
    name: 'Quinn Adler',
    handle: '@quinn.adler',
    hue: 262,
    kind: 'lifter',
    focus: 'Lifter',
    bio: 'Cooks on Sunday and tries not to renegotiate the list on Wednesday.',
  },
  {
    id: 'harper',
    name: 'Harper Lin',
    handle: '@harper.lin',
    hue: 48,
    kind: 'lifter',
    focus: 'Lifter',
    bio: 'Films the third rep when a lift feels off.',
  },
  {
    id: 'noor',
    name: 'Noor El-Sayed',
    handle: '@noor.elsayed',
    hue: 312,
    kind: 'lifter',
    focus: 'Lifter',
    bio: 'Leaves notes on other people’s rows.',
  },
  {
    id: 'blake',
    name: 'Blake Okonkwo',
    handle: '@blake.okonkwo',
    hue: 174,
    kind: 'lifter',
    focus: 'Lifter',
    bio: 'Running the Anvil base and adding the smallest plate that matters.',
  },
  {
    id: 'mina',
    name: 'Mina Brooks',
    handle: '@mina.brooks',
    hue: 8,
    kind: 'lifter',
    focus: 'Lifter',
    bio: 'On Kiln Cut. Shops before the week starts.',
  },
  {
    id: 'theo',
    name: 'Theo Marsh',
    handle: '@theo.marsh',
    hue: 88,
    kind: 'lifter',
    focus: 'Lifter',
    bio: 'Lifts at home with the Hearth block.',
  },
];

export const recipes: Recipe[] = [
  {
    id: 'forge-oats',
    name: 'Forge oats',
    blurb: 'Thick oats with whey stirred in off the heat so the bowl actually keeps you full.',
    minutes: 12,
    servings: 1,
    calories: 480,
    protein: 38,
    allergens: ['dairy', 'gluten'],
    plate: ['#d8b07a', '#f2efe6', '#8d3d22'],
    ingredients: [
      ing('rolled-oats', 'Rolled oats', 60, 'g', Dry),
      ing('milk', 'Milk', 1, 'cup', Dairy),
      ing('whey-protein', 'Whey protein', 30, 'g', Pantry),
      ing('frozen-berries', 'Frozen berries', 80, 'g', Frozen),
      ing('honey', 'Honey', 1, 'tbsp', Pantry),
    ],
    steps: [
      'Bring the milk to a simmer and stir in the oats with a pinch of salt.',
      'Cook until a spoon stands up in the pot, about four minutes.',
      'Take it off the heat, beat in the whey, and top with berries and honey.',
    ],
  },
  {
    id: 'oats-vegan',
    name: 'Pea-protein oats',
    blurb: 'The same thick bowl, stirred with pea protein and coconut milk.',
    minutes: 12,
    servings: 1,
    calories: 450,
    protein: 28,
    allergens: ['gluten'],
    plate: ['#e4c99a', '#f6f1e6', '#6e8b4e'],
    ingredients: [
      ing('rolled-oats', 'Rolled oats', 60, 'g', Dry),
      ing('coconut-milk', 'Coconut milk', 0.75, 'cup', Pantry),
      ing('pea-protein', 'Pea protein', 30, 'g', Pantry),
      ing('frozen-berries', 'Frozen berries', 80, 'g', Frozen),
      ing('maple-syrup', 'Maple syrup', 1, 'tbsp', Pantry),
    ],
    steps: [
      'Simmer the coconut milk, then stir in the oats.',
      'Cook until thick, about four minutes.',
      'Off the heat, beat in the pea protein and finish with berries and maple.',
    ],
  },
  {
    id: 'maple-rice',
    name: 'Maple rice bowl',
    blurb: 'Warm rice, berries, and maple. A plain breakfast when oats are out.',
    minutes: 15,
    servings: 1,
    calories: 380,
    protein: 8,
    allergens: [],
    plate: ['#f3f0e4', '#c4553a', '#e2b85a'],
    ingredients: [
      ing('jasmine-rice', 'Jasmine rice', 70, 'g', Dry),
      ing('frozen-berries', 'Frozen berries', 80, 'g', Frozen),
      ing('maple-syrup', 'Maple syrup', 1, 'tbsp', Pantry),
    ],
    steps: [
      'Simmer the rice in water with a pinch of salt until the pot goes quiet.',
      'Warm the berries in a small pan until they slump.',
      'Spoon the rice into a bowl, top with berries, and finish with maple.',
    ],
  },
  {
    id: 'skillet-eggs',
    name: 'Iron skillet eggs',
    blurb: 'Three eggs with spinach, mushrooms, and tomatoes. Ten minutes, one pan.',
    minutes: 10,
    servings: 1,
    calories: 420,
    protein: 32,
    allergens: ['eggs'],
    plate: ['#f4d35e', '#3d6b45', '#e07a3d'],
    ingredients: [
      ing('eggs', 'Eggs', 3, 'count', Dairy),
      ing('spinach', 'Spinach', 50, 'g', Produce),
      ing('mushrooms', 'Mushrooms', 60, 'g', Produce),
      ing('cherry-tomatoes', 'Cherry tomatoes', 60, 'g', Produce),
      ing('olive-oil', 'Olive oil', 1, 'tbsp', Pantry),
    ],
    steps: [
      'Warm the oil and brown the mushrooms until they stop steaming.',
      'Add tomatoes and spinach. Salt them while the spinach collapses.',
      'Pour in the eggs and fold until just set. Eat from the pan.',
    ],
  },
  {
    id: 'tofu-scramble',
    name: 'Tofu scramble',
    blurb: 'Crumpled tofu with spinach and a little turmeric so it eats like a hot breakfast.',
    minutes: 12,
    servings: 1,
    calories: 380,
    protein: 30,
    allergens: [],
    plate: ['#f0d48a', '#2f6b45', '#efe6d4'],
    ingredients: [
      ing('tofu', 'Firm tofu', 6, 'oz', Produce),
      ing('spinach', 'Spinach', 60, 'g', Produce),
      ing('onion', 'Onion', 0.25, 'count', Produce),
      ing('garlic', 'Garlic', 1, 'clove', Produce),
      ing('olive-oil', 'Olive oil', 1, 'tbsp', Pantry),
      ing('turmeric', 'Turmeric', 0.5, 'tsp', Pantry),
    ],
    steps: [
      'Crumble the tofu with a fork so it looks like curds, not cubes.',
      'Soften the onion and garlic in oil, then stir in turmeric and tofu.',
      'Fold in the spinach and cook until the pan looks dry. Salt at the end.',
    ],
  },
  {
    id: 'chicken-bowl',
    name: 'Ember chicken bowl',
    blurb: 'Roasted chicken, rice, and broccoli. The bowl the rest of the week leans on.',
    minutes: 30,
    servings: 1,
    calories: 640,
    protein: 52,
    allergens: [],
    plate: ['#c9843a', '#efe6d2', '#3f7d4e'],
    ingredients: [
      ing('chicken-breast', 'Chicken breast', 6, 'oz', Meat),
      ing('jasmine-rice', 'Jasmine rice', 60, 'g', Dry),
      ing('broccoli', 'Broccoli', 150, 'g', Produce),
      ing('tamari', 'Tamari', 1, 'tbsp', Pantry),
      ing('olive-oil', 'Olive oil', 1, 'tbsp', Pantry),
      ing('garlic', 'Garlic', 1, 'clove', Produce),
    ],
    steps: [
      'Heat the oven to 425°F. Toss chicken and broccoli with oil, tamari, and garlic.',
      'Roast on a sheet pan until the chicken hits 165°F, about 18 minutes.',
      'Simmer the rice. Slice the chicken and pack the bowl.',
    ],
  },
  {
    id: 'beef-bowl',
    name: 'Anvil beef bowl',
    blurb: 'Seared beef with peppers and rice. Cook it hot and don’t crowd the pan.',
    minutes: 25,
    servings: 1,
    calories: 700,
    protein: 48,
    allergens: [],
    plate: ['#8f2f24', '#e7c56a', '#3e6b3a'],
    ingredients: [
      ing('lean-beef', 'Lean ground beef', 6, 'oz', Meat),
      ing('jasmine-rice', 'Jasmine rice', 60, 'g', Dry),
      ing('bell-pepper', 'Bell pepper', 1, 'count', Produce),
      ing('onion', 'Onion', 0.5, 'count', Produce),
      ing('tamari', 'Tamari', 1, 'tbsp', Pantry),
      ing('olive-oil', 'Olive oil', 1, 'tbsp', Pantry),
      ing('garlic', 'Garlic', 1, 'clove', Produce),
    ],
    steps: [
      'Start the rice. Slice the pepper and onion.',
      'Sear the beef in a hot pan until it browns, then push it aside.',
      'Cook the vegetables in the same pan, add garlic and tamari, and toss it all together.',
    ],
  },
  {
    id: 'salmon-plate',
    name: 'Kiln salmon plate',
    blurb: 'Roasted salmon, a sweet potato, and a handful of greens.',
    minutes: 28,
    servings: 1,
    calories: 610,
    protein: 44,
    allergens: [],
    plate: ['#e07a5f', '#f2cc8f', '#5c7a4a'],
    ingredients: [
      ing('salmon', 'Salmon', 6, 'oz', Meat),
      ing('sweet-potato', 'Sweet potato', 200, 'g', Produce),
      ing('mixed-greens', 'Mixed greens', 60, 'g', Produce),
      ing('olive-oil', 'Olive oil', 1, 'tbsp', Pantry),
      ing('lemon', 'Lemon', 0.5, 'count', Produce),
    ],
    steps: [
      'Heat the oven to 425°F. Cut the sweet potato into wedges and start them on a pan with oil and salt.',
      'After 12 minutes, add the salmon. Roast until it flakes, about 10 minutes more.',
      'Plate with greens and a squeeze of lemon.',
    ],
  },
  {
    id: 'lentil-stew',
    name: 'Lentil hearth stew',
    blurb: 'A pot of lentils, tomato, and spinach. It reheats better than it has any right to.',
    minutes: 35,
    servings: 1,
    calories: 520,
    protein: 30,
    allergens: [],
    plate: ['#a33b24', '#e6b15a', '#2f5d38'],
    ingredients: [
      ing('lentils', 'Dry lentils', 80, 'g', Dry),
      ing('canned-tomatoes', 'Canned tomatoes', 120, 'g', Pantry),
      ing('carrot', 'Carrot', 80, 'g', Produce),
      ing('onion', 'Onion', 0.5, 'count', Produce),
      ing('spinach', 'Spinach', 40, 'g', Produce),
      ing('olive-oil', 'Olive oil', 1, 'tbsp', Pantry),
      ing('garlic', 'Garlic', 1, 'clove', Produce),
      ing('vegetable-broth', 'Vegetable broth', 1, 'cup', Pantry),
    ],
    steps: [
      'Soften the onion, carrot, and garlic in oil.',
      'Add lentils, tomatoes, and broth. Simmer until the lentils are tender, about 25 minutes.',
      'Stir in the spinach and salt until the leaves relax.',
    ],
  },
  {
    id: 'yogurt-bowl',
    name: 'Coal-spoon yogurt',
    blurb: 'Thick yogurt, cold berries, and honey. The snack that keeps the evening from wandering.',
    minutes: 3,
    servings: 1,
    calories: 280,
    protein: 32,
    allergens: ['dairy'],
    plate: ['#f7f3ea', '#6d2e4f', '#e7c98a'],
    ingredients: [
      ing('greek-yogurt', 'Greek yogurt', 250, 'g', Dairy),
      ing('frozen-berries', 'Frozen berries', 60, 'g', Frozen),
      ing('honey', 'Honey', 1, 'tbsp', Pantry),
    ],
    steps: [
      'Spoon the yogurt into a bowl.',
      'Add the berries while they are still cold.',
      'Finish with honey and a pinch of salt.',
    ],
  },
  {
    id: 'night-pudding',
    name: 'Night ember pudding',
    blurb: 'Milk, cocoa, and whey shaken together. Dessert that still belongs to the program.',
    minutes: 5,
    servings: 1,
    calories: 310,
    protein: 28,
    allergens: ['dairy'],
    plate: ['#4a2c24', '#c9843a', '#f0e2cf'],
    ingredients: [
      ing('milk', 'Milk', 1, 'cup', Dairy),
      ing('cocoa', 'Cocoa powder', 1, 'tbsp', Pantry),
      ing('whey-protein', 'Whey protein', 25, 'g', Pantry),
      ing('maple-syrup', 'Maple syrup', 1, 'tbsp', Pantry),
    ],
    steps: [
      'Put milk, cocoa, whey, and maple into a jar.',
      'Shake until the cocoa disappears.',
      'Chill ten minutes if you want it thicker, or drink it cold now.',
    ],
  },
  {
    id: 'tofu-bowl',
    name: 'Tofu forge bowl',
    blurb: 'Crisped tofu on rice and broccoli, sauced like the chicken bowl.',
    minutes: 25,
    servings: 1,
    calories: 540,
    protein: 36,
    allergens: [],
    plate: ['#e6d3a3', '#3f7d4e', '#c4552a'],
    ingredients: [
      ing('tofu', 'Firm tofu', 6, 'oz', Produce),
      ing('jasmine-rice', 'Jasmine rice', 60, 'g', Dry),
      ing('broccoli', 'Broccoli', 150, 'g', Produce),
      ing('tamari', 'Tamari', 1, 'tbsp', Pantry),
      ing('olive-oil', 'Olive oil', 1, 'tbsp', Pantry),
      ing('garlic', 'Garlic', 1, 'clove', Produce),
    ],
    steps: [
      'Press the tofu for a few minutes, then cube it.',
      'Roast tofu and broccoli at 425°F with oil, tamari, and garlic until the edges brown.',
      'Serve over rice.',
    ],
  },
  {
    id: 'chickpea-hash',
    name: 'Chickpea skillet',
    blurb: 'Crisped chickpeas and sweet potato with spinach. A full plate without a separate protein.',
    minutes: 25,
    servings: 1,
    calories: 480,
    protein: 22,
    allergens: [],
    plate: ['#e09f3e', '#bc6c25', '#606c38'],
    ingredients: [
      ing('chickpeas', 'Chickpeas', 120, 'g', Pantry),
      ing('sweet-potato', 'Sweet potato', 180, 'g', Produce),
      ing('spinach', 'Spinach', 50, 'g', Produce),
      ing('onion', 'Onion', 0.25, 'count', Produce),
      ing('garlic', 'Garlic', 1, 'clove', Produce),
      ing('olive-oil', 'Olive oil', 1, 'tbsp', Pantry),
    ],
    steps: [
      'Dice the sweet potato and start it in a covered pan with a splash of water.',
      'Uncover, add oil, onion, and chickpeas, and cook until the chickpeas blister.',
      'Stir in garlic and spinach. Salt it and eat from the skillet.',
    ],
  },
  {
    id: 'turkey-plate',
    name: 'Turkey quinoa plate',
    blurb: 'Lean turkey, quinoa, and a sharp pile of greens.',
    minutes: 25,
    servings: 1,
    calories: 520,
    protein: 48,
    allergens: [],
    plate: ['#ddbea9', '#6b705c', '#cb997e'],
    ingredients: [
      ing('turkey-breast', 'Turkey breast', 6, 'oz', Meat),
      ing('quinoa', 'Quinoa', 60, 'g', Dry),
      ing('mixed-greens', 'Mixed greens', 70, 'g', Produce),
      ing('cucumber', 'Cucumber', 0.5, 'count', Produce),
      ing('olive-oil', 'Olive oil', 1, 'tbsp', Pantry),
      ing('lemon', 'Lemon', 0.5, 'count', Produce),
    ],
    steps: [
      'Simmer the quinoa in salted water until the tails unfurl.',
      'Sear the turkey in a hot pan with a little oil until cooked through.',
      'Plate with greens, cucumber, lemon, and the rest of the oil.',
    ],
  },
  {
    id: 'greens-bowl',
    name: 'Bright greens bowl',
    blurb: 'Chickpeas, cucumber, and tomatoes over a big pile of greens.',
    minutes: 10,
    servings: 1,
    calories: 360,
    protein: 18,
    allergens: [],
    plate: ['#606c38', '#f0efe6', '#bc6c25'],
    ingredients: [
      ing('mixed-greens', 'Mixed greens', 80, 'g', Produce),
      ing('chickpeas', 'Chickpeas', 100, 'g', Pantry),
      ing('cucumber', 'Cucumber', 0.5, 'count', Produce),
      ing('cherry-tomatoes', 'Cherry tomatoes', 80, 'g', Produce),
      ing('olive-oil', 'Olive oil', 1, 'tbsp', Pantry),
      ing('lemon', 'Lemon', 0.5, 'count', Produce),
    ],
    steps: [
      'Pile the greens into a bowl.',
      'Add chickpeas, cucumber, and tomatoes.',
      'Dress with oil, lemon, and salt. Toss with your hands.',
    ],
  },
  {
    id: 'chia-cup',
    name: 'Chia cocoa cup',
    blurb: 'Chia, coconut milk, and cocoa. Stir it at night and it’s breakfast.',
    minutes: 5,
    servings: 1,
    calories: 260,
    protein: 8,
    allergens: [],
    plate: ['#6b3a2a', '#f3e6d4', '#d4a373'],
    ingredients: [
      ing('chia-seeds', 'Chia seeds', 2, 'tbsp', Pantry),
      ing('coconut-milk', 'Coconut milk', 0.75, 'cup', Pantry),
      ing('cocoa', 'Cocoa powder', 1, 'tbsp', Pantry),
      ing('maple-syrup', 'Maple syrup', 1, 'tbsp', Pantry),
    ],
    steps: [
      'Stir chia, coconut milk, cocoa, maple, and a pinch of salt.',
      'Wait five minutes and stir again so it doesn’t clump.',
      'Chill, or eat it soft if you are hungry now.',
    ],
  },
  {
    id: 'apple-almond',
    name: 'Apple and almonds',
    blurb: 'A piece of fruit and a small handful of almonds. That is the whole snack.',
    minutes: 1,
    servings: 1,
    calories: 250,
    protein: 6,
    allergens: ['nuts'],
    plate: ['#c1121f', '#e09f3e', '#6b3e26'],
    ingredients: [
      ing('apple', 'Apple', 1, 'count', Produce),
      ing('almonds', 'Almonds', 1, 'oz', Pantry),
    ],
    steps: ['Rinse the apple.', 'Put the almonds in a small cup so the handful stays a handful.', 'Eat both. Don’t “improve” it.'],
  },
];

export const recipesById: Record<string, Recipe> = Object.fromEntries(recipes.map((recipe) => [recipe.id, recipe]));

type Spec = { recipe: string; vegetarian?: string; vegan?: string };

const oats: Spec = { recipe: 'forge-oats', vegan: 'oats-vegan' };
const eggs: Spec = { recipe: 'skillet-eggs', vegan: 'tofu-scramble' };
const chicken: Spec = { recipe: 'chicken-bowl', vegetarian: 'tofu-bowl', vegan: 'tofu-bowl' };
const beef: Spec = { recipe: 'beef-bowl', vegetarian: 'lentil-stew', vegan: 'lentil-stew' };
const salmon: Spec = { recipe: 'salmon-plate', vegetarian: 'chickpea-hash', vegan: 'chickpea-hash' };
const lentil: Spec = { recipe: 'lentil-stew' };
const yogurt: Spec = { recipe: 'yogurt-bowl', vegan: 'chia-cup' };
const pudding: Spec = { recipe: 'night-pudding', vegan: 'chia-cup' };
const turkey: Spec = { recipe: 'turkey-plate', vegetarian: 'greens-bowl', vegan: 'greens-bowl' };
const greens: Spec = { recipe: 'greens-bowl' };
const tofu: Spec = { recipe: 'tofu-bowl' };
const hash: Spec = { recipe: 'chickpea-hash' };
const crunch: Spec = { recipe: 'apple-almond', vegan: 'maple-rice' };

function slot(id: string, name: MealSlot['slot'], spec: Spec): MealSlot {
  const swaps: NonNullable<MealSlot['swaps']> = {};
  if (spec.vegetarian) swaps.vegetarian = spec.vegetarian;
  if (spec.vegan) swaps.vegan = spec.vegan;
  return {
    id,
    slot: name,
    recipeId: spec.recipe,
    swaps: swaps.vegetarian || swaps.vegan ? swaps : undefined,
  };
}

function meals(prefix: string, breakfast: Spec, lunch: Spec, dinner: Spec, snack: Spec): MealSlot[] {
  return [
    slot(`${prefix}-b`, 'Breakfast', breakfast),
    slot(`${prefix}-l`, 'Lunch', lunch),
    slot(`${prefix}-d`, 'Dinner', dinner),
    slot(`${prefix}-s`, 'Snack', snack),
  ];
}

function hearty(prefix: string): MealSlot[][] {
  return [
    meals(`${prefix}-mon`, oats, chicken, beef, yogurt),
    meals(`${prefix}-tue`, eggs, chicken, salmon, pudding),
    meals(`${prefix}-wed`, oats, lentil, chicken, yogurt),
    meals(`${prefix}-thu`, eggs, salmon, beef, pudding),
    meals(`${prefix}-fri`, oats, chicken, salmon, yogurt),
    meals(`${prefix}-sat`, eggs, lentil, chicken, crunch),
    meals(`${prefix}-sun`, oats, beef, lentil, yogurt),
  ];
}

function anvilMeals(): MealSlot[][] {
  const prefix = 'anvil';
  return [
    meals(`${prefix}-mon`, eggs, beef, chicken, yogurt),
    meals(`${prefix}-tue`, oats, chicken, beef, pudding),
    meals(`${prefix}-wed`, eggs, chicken, salmon, yogurt),
    meals(`${prefix}-thu`, oats, beef, chicken, pudding),
    meals(`${prefix}-fri`, eggs, salmon, beef, yogurt),
    meals(`${prefix}-sat`, oats, chicken, lentil, pudding),
    meals(`${prefix}-sun`, eggs, beef, chicken, yogurt),
  ];
}

function kilnMeals(): MealSlot[][] {
  const prefix = 'kiln';
  return [
    meals(`${prefix}-mon`, oats, greens, turkey, yogurt),
    meals(`${prefix}-tue`, eggs, turkey, salmon, pudding),
    meals(`${prefix}-wed`, oats, greens, lentil, yogurt),
    meals(`${prefix}-thu`, eggs, turkey, greens, pudding),
    meals(`${prefix}-fri`, oats, salmon, turkey, yogurt),
    meals(`${prefix}-sat`, eggs, greens, lentil, crunch),
    meals(`${prefix}-sun`, oats, turkey, greens, yogurt),
  ];
}

function hearthMeals(): MealSlot[][] {
  const prefix = 'hearth';
  return [
    meals(`${prefix}-mon`, oats, tofu, lentil, yogurt),
    meals(`${prefix}-tue`, eggs, chicken, hash, pudding),
    meals(`${prefix}-wed`, oats, greens, tofu, yogurt),
    meals(`${prefix}-thu`, eggs, lentil, salmon, pudding),
    meals(`${prefix}-fri`, oats, chicken, greens, yogurt),
    meals(`${prefix}-sat`, eggs, tofu, lentil, pudding),
    meals(`${prefix}-sun`, oats, hash, chicken, yogurt),
  ];
}

function lift(
  id: string,
  name: string,
  cue: string,
  sets: number,
  reps: string,
  restSec: number,
  weight: number,
  repsLast: number,
): Exercise {
  return { id, name, cue, sets, reps, restSec, last: { weight, reps: repsLast } };
}

function train(name: string, focus: string, minutes: number, exercises: Exercise[], dayMeals: MealSlot[]): TrainingDay {
  return { name, focus, minutes, exercises, meals: dayMeals };
}

function recover(focus: string, dayMeals: MealSlot[]): TrainingDay {
  return { name: 'Rest', focus, minutes: 0, rest: true, exercises: [], meals: dayMeals };
}

function includes(weeks: number): string[] {
  return [
    `${weeks} weeks of training`,
    'Meals for every day, tied to the work',
    'Recipes with a servings scaler',
    'A grocery list that combines like ingredients',
    'The feed of everyone on this program',
  ];
}

const emberDays = hearty('ember');
const anvilDays = anvilMeals();
const kilnDays = kilnMeals();
const hearthDays = hearthMeals();

export const programs: Program[] = [
  {
    id: 'ember',
    title: 'Ember Hypertrophy',
    tagline: 'Twelve weeks. Five days. Meals that repeat so the lifting can change.',
    description:
      'A hypertrophy block for people who already trust a squat rack. You train five days, eat the plates that match the work, and post the sessions where everyone else is on the same week.\n\nAdd load when the top of the rep range is clean. Cook the bowls once, shop from the list, and leave the grindy reps in the rack.',
    creatorId: 'avery',
    goal: 'muscle',
    level: 'intermediate',
    weeks: 12,
    daysPerWeek: 5,
    equipment: 'full',
    price: 49,
    includes: includes(12),
    cover: { from: '#c2410c', to: '#3b140c' },
    days: [
      train('Push', 'Chest, shoulders, and triceps.', 60, [
        lift('e-push-bench', 'Bench press', 'Plant the feet. Touch the same line on the chest every rep.', 4, '6–8', 150, 155, 8),
        lift('e-push-ohp', 'Overhead press', 'Ribs down. The bar finishes over the midfoot.', 3, '8–10', 120, 75, 8),
        lift('e-push-incline', 'Incline dumbbell press', 'Stop a hand’s width short of locking the elbows.', 3, '10–12', 90, 50, 10),
        lift('e-push-raise', 'Lateral raise', 'Lead with the elbows and stop at shoulder height.', 3, '12–15', 60, 15, 15),
        lift('e-push-pressdown', 'Triceps pressdown', 'Elbows stay beside the ribs.', 3, '10–12', 60, 40, 12),
        lift('e-push-fly', 'Cable fly', 'Soft elbows. Squeeze at the front of the chest.', 3, '12–15', 60, 25, 12),
      ], emberDays[0]),
      train('Pull', 'Deadlift, back, and arms.', 55, [
        lift('e-pull-dead', 'Deadlift', 'Brace before the bar leaves the floor. Hips and chest rise together.', 3, '5', 180, 265, 5),
        lift('e-pull-row', 'Barbell row', 'Torso quiet. Pull the bar to the ribs.', 4, '8', 120, 125, 8),
        lift('e-pull-pulldown', 'Lat pulldown', 'Chest tall. Pull the bar toward the collar.', 3, '10–12', 90, 110, 10),
        lift('e-pull-face', 'Face pull', 'Finish with the hands beside the ears.', 3, '15', 60, 30, 15),
        lift('e-pull-hammer', 'Hammer curl', 'Elbows stay still and the bells come all the way down.', 3, '10–12', 60, 30, 10),
        lift('e-pull-shrug', 'Dumbbell shrug', 'Shrug straight up. Don’t roll the shoulders.', 3, '12', 60, 40, 12),
      ], emberDays[1]),
      train('Legs', 'Squat, hinge, and the rest of the lower body.', 65, [
        lift('e-legs-squat', 'Back squat', 'Sit between the hips. Knees track over the midfoot.', 4, '6–8', 180, 185, 6),
        lift('e-legs-rdl', 'Romanian deadlift', 'Hinge until the hamstrings catch, then stand tall.', 3, '8–10', 120, 155, 8),
        lift('e-legs-lunge', 'Walking lunge', 'Each step, the back knee travels straight down.', 3, '10', 90, 30, 10),
        lift('e-legs-press', 'Leg press', 'Lower just past ninety. Don’t let the hips tuck under.', 3, '10–12', 120, 270, 10),
        lift('e-legs-curl', 'Lying leg curl', 'Hips stay on the pad. Pause where the hamstrings shorten.', 3, '10–12', 75, 70, 10),
        lift('e-legs-calf', 'Standing calf raise', 'Full stretch at the bottom. Keep the knees quiet.', 4, '12', 60, 90, 12),
      ], emberDays[2]),
      train('Upper', 'A second pass at press and pull, different angles.', 55, [
        lift('e-up-incline', 'Incline bench press', 'The bar path stays slightly back toward the rack.', 4, '8', 150, 135, 8),
        lift('e-up-row', 'Chest-supported row', 'Chest on the pad. Pull until the elbows pass the ribs.', 4, '10', 90, 60, 10),
        lift('e-up-press', 'Seated dumbbell press', 'Stop just shy of a shrug at the top.', 3, '10', 90, 40, 10),
        lift('e-up-single', 'Single-arm row', 'One arm, a full hang at the bottom.', 3, '10', 75, 50, 10),
        lift('e-up-curl', 'EZ-bar curl', 'Shoulders quiet. Squeeze without swinging.', 3, '10', 60, 45, 10),
        lift('e-up-ext', 'Overhead triceps extension', 'Elbows point forward and stay there.', 3, '12', 60, 35, 12),
      ], emberDays[3]),
      train('Lower', 'Front squat, hips, and single-leg work.', 60, [
        lift('e-low-front', 'Front squat', 'Elbows high. Sit straight down between the heels.', 4, '6–8', 150, 135, 6),
        lift('e-low-hip', 'Hip thrust', 'Ribs down at the top. Pause where the hips lock.', 3, '8–10', 120, 185, 8),
        lift('e-low-split', 'Bulgarian split squat', 'Short stance. The front heel stays heavy.', 3, '8', 90, 25, 8),
        lift('e-low-curl', 'Seated leg curl', 'Don’t let the weight stack slam.', 3, '12', 75, 60, 12),
        lift('e-low-ext', 'Leg extension', 'Squeeze at the top for a breath.', 3, '12', 75, 80, 12),
        lift('e-low-raise', 'Hanging leg raise', 'Posterior tilt at the top. Don’t swing.', 3, '8–12', 60, 0, 10),
      ], emberDays[4]),
      recover('Walk, eat, and leave the bar alone.', emberDays[5]),
      recover('Sunday is prep day: roast the bowls, portion the oats, and put the week in the fridge.', emberDays[6]),
    ],
  },
  {
    id: 'anvil',
    title: 'Anvil Base',
    tagline: 'Eight weeks of the main lifts, and meals plain enough to shop.',
    description:
      'A free strength base. Four barbell days, the same meals most of the week, and a rule for the load: add weight only when every working set hits the top of the range.\n\nThis is the block you run when you want the bar to move and you do not want a second hobby managing accessories.',
    creatorId: 'jordan',
    goal: 'strength',
    level: 'beginner',
    weeks: 8,
    daysPerWeek: 4,
    equipment: 'barbell',
    price: 0,
    includes: includes(8),
    cover: { from: '#355070', to: '#1b2430' },
    days: [
      train('Squat', 'Squat first, then a hinge and a row.', 50, [
        lift('a-sq-squat', 'Back squat', 'Set the brace before you unrack. Own the depth you can repeat.', 5, '5', 180, 115, 5),
        lift('a-sq-rdl', 'Romanian deadlift', 'Soft knees, long hamstrings, quiet back.', 3, '8', 120, 95, 8),
        lift('a-sq-row', 'Barbell row', 'Pull to the ribs. Don’t turn it into a shrug.', 3, '8', 120, 75, 8),
      ], anvilDays[0]),
      train('Bench', 'Bench, press, and a row to keep the shoulders honest.', 50, [
        lift('a-bn-bench', 'Bench press', 'Feet flat. Bar touches the same spot every rep.', 5, '5', 180, 85, 5),
        lift('a-bn-ohp', 'Overhead press', 'Squeeze the glutes. Head through at the top.', 3, '6', 120, 55, 6),
        lift('a-bn-row', 'Barbell row', 'Torso still. Full hang between reps.', 4, '8', 90, 75, 8),
        lift('a-bn-curl', 'Barbell curl', 'Elbows pinned. No hip swing.', 3, '10', 60, 45, 10),
      ], anvilDays[1]),
      recover('The day between pressing and pulling from the floor.', anvilDays[2]),
      train('Deadlift', 'Pull from the floor, then a lighter hinge and a row.', 55, [
        lift('a-dl-dead', 'Deadlift', 'Bar over the midfoot. Push the floor away.', 3, '5', 180, 155, 5),
        lift('a-dl-rdl', 'Romanian deadlift', 'Stop where the back would have to round.', 3, '8', 120, 115, 8),
        lift('a-dl-row', 'Pendlay row', 'Bar starts on the floor every rep. Back stays set.', 3, '6', 120, 75, 6),
      ], anvilDays[3]),
      train('Press', 'Overhead first, then a lighter bench and arms.', 45, [
        lift('a-pr-ohp', 'Overhead press', 'The smallest plate still counts if every rep is clean.', 5, '5', 150, 65, 5),
        lift('a-pr-bench', 'Bench press', 'Leave a rep in reserve. This is not the heavy day.', 3, '8', 120, 85, 8),
        lift('a-pr-close', 'Close-grip bench', 'Hands just inside shoulder width. Elbows tucked.', 3, '8', 90, 75, 8),
        lift('a-pr-curl', 'Barbell curl', 'Lower for a full two seconds.', 3, '10', 60, 45, 10),
      ], anvilDays[4]),
      recover('Eat the meals. Don’t invent a sixth day.', anvilDays[5]),
      recover('Shop, cook the beef and the oats, and set the week out.', anvilDays[6]),
    ],
  },
  {
    id: 'kiln',
    title: 'Kiln Cut',
    tagline: 'Six weeks to drop fat without ghosting the gym.',
    description:
      'Four lifting days and plates with more volume and less drift. You are not tracking every bite. You are eating the meals, lifting the sets, and keeping the snack so the evening doesn’t invent its own plan.\n\nLoads stay honest. The cut is in the week of food, not in skipping dinner.',
    creatorId: 'samira',
    goal: 'fat',
    level: 'intermediate',
    weeks: 6,
    daysPerWeek: 4,
    equipment: 'full',
    price: 29,
    includes: includes(6),
    cover: { from: '#9b2226', to: '#2b1214' },
    days: [
      train('Upper', 'Press and pull at a pace you can repeat.', 50, [
        lift('k-up-bench', 'Bench press', 'Smooth reps. Don’t turn the cut into a max-out.', 4, '8–10', 120, 115, 8),
        lift('k-up-row', 'Chest-supported row', 'Full stretch at the bottom, pause at the ribs.', 4, '10–12', 90, 50, 10),
        lift('k-up-press', 'Dumbbell shoulder press', 'Stop before the shoulders shrug.', 3, '10–12', 75, 30, 10),
        lift('k-up-pulldown', 'Lat pulldown', 'Pull the elbows down, not the hands behind the neck.', 3, '12', 75, 90, 12),
        lift('k-up-curl', 'Incline curl', 'Let the arms hang. Don’t shorten the rep.', 2, '12', 60, 20, 12),
      ], kilnDays[0]),
      train('Lower', 'Squat, hinge, and a walk-out lunge.', 55, [
        lift('k-low-squat', 'Back squat', 'Same depth every set. Breathe at the top.', 4, '8', 150, 135, 8),
        lift('k-low-rdl', 'Romanian deadlift', 'Feel the hamstrings before you feel the back.', 3, '10', 90, 115, 10),
        lift('k-low-lunge', 'Walking lunge', 'Short steps. Front heel heavy.', 3, '10', 75, 20, 10),
        lift('k-low-curl', 'Lying leg curl', 'Hips down. Full squeeze.', 3, '12', 60, 50, 12),
        lift('k-low-calf', 'Standing calf raise', 'Pause at the bottom stretch.', 3, '15', 45, 70, 15),
      ], kilnDays[1]),
      recover('The snack is still on the plan. Don’t skip it to “be good.”', kilnDays[2]),
      train('Upper pump', 'Higher reps, shorter rests, same muscles.', 45, [
        lift('k-up2-incline', 'Incline dumbbell press', 'Two seconds down, no bounce off the chest.', 4, '10', 90, 40, 10),
        lift('k-up2-row', 'Single-arm row', 'Support yourself. Don’t twist to finish the rep.', 3, '12', 75, 40, 12),
        lift('k-up2-raise', 'Lateral raise', 'Light enough to keep the neck out of it.', 3, '15', 45, 12, 15),
        lift('k-up2-pressdown', 'Triceps pressdown', 'Only the elbow moves.', 3, '12', 60, 30, 12),
        lift('k-up2-face', 'Face pull', 'Hands finish beside the ears, not the chin.', 3, '15', 45, 25, 15),
      ], kilnDays[3]),
      train('Lower finisher', 'A lighter lower day so the week still ends with legs.', 40, [
        lift('k-fin-goblet', 'Goblet squat', 'Elbows inside the knees at the bottom.', 3, '12', 75, 40, 12),
        lift('k-fin-hip', 'Hip thrust', 'Pause at the top. Ribs stay down.', 3, '12', 90, 135, 12),
        lift('k-fin-split', 'Split squat', 'Use dumbbells. Keep the torso tall.', 3, '10', 75, 20, 10),
        lift('k-fin-raise', 'Hanging leg raise', 'Small range done clean beats a swing.', 3, '10', 60, 0, 8),
      ], kilnDays[4]),
      recover('Walk if you want. The meals do more than an extra circuit.', kilnDays[5]),
      recover('Prep the turkey, the quinoa, and the greens so Tuesday is already handled.', kilnDays[6]),
    ],
  },
  {
    id: 'hearth',
    title: 'Hearth Home',
    tagline: 'Four weeks. Dumbbells. Three days that still count.',
    description:
      'A free starting block for a pair of dumbbells and a clear patch of floor. Three full-body days, meals you can cook in one pan, and no pretend machines.\n\nStart here if the commercial gym is not the point. Log the sets anyway. The feed is other people doing the same thing in their own rooms.',
    creatorId: 'leo',
    goal: 'muscle',
    level: 'beginner',
    weeks: 4,
    daysPerWeek: 3,
    equipment: 'home',
    price: 0,
    includes: includes(4),
    cover: { from: '#6a994e', to: '#1b2420' },
    days: [
      train('Full body A', 'Squat, press, row, hinge.', 40, [
        lift('h-a-squat', 'Goblet squat', 'Hold the bell at the chest. Elbows track inside the knees.', 4, '8–10', 90, 30, 8),
        lift('h-a-press', 'Dumbbell bench press', 'Floor or bench. Touch the bells, then press.', 4, '8–10', 90, 25, 8),
        lift('h-a-row', 'One-arm dumbbell row', 'Support on a chair. Pull toward the hip.', 4, '10', 75, 30, 10),
        lift('h-a-rdl', 'Dumbbell Romanian deadlift', 'Bells stay close to the legs.', 3, '10', 90, 30, 10),
        lift('h-a-bug', 'Dead bug', 'Low back stays on the floor. Move slow.', 3, '8', 45, 0, 8),
      ], hearthDays[0]),
      recover('This is a three-day program. Today is meals and a walk.', hearthDays[1]),
      train('Full body B', 'Lunge, press overhead, and a floor press.', 40, [
        lift('h-b-lunge', 'Reverse lunge', 'Step back, not forward. Front heel stays planted.', 3, '8', 90, 20, 8),
        lift('h-b-ohp', 'Dumbbell shoulder press', 'Stand or sit. Don’t lean back to finish.', 3, '8–10', 75, 20, 8),
        lift('h-b-hinge', 'Dumbbell hinge', 'Soft knees, hips back, bells to mid-shin.', 3, '12', 75, 25, 12),
        lift('h-b-floor', 'Floor press', 'Pause when the arms touch the floor.', 3, '10', 75, 25, 10),
        lift('h-b-curl', 'Dumbbell curl', 'Back against a wall if you swing.', 3, '12', 60, 15, 12),
      ], hearthDays[2]),
      recover('Repeat a meal from yesterday if you cooked extra. That is the point.', hearthDays[3]),
      train('Full body C', 'A third pass so the week isn’t two workouts on repeat.', 40, [
        lift('h-c-squat', 'Goblet squat', 'Add a pause on the last set if the reps are easy.', 3, '12', 75, 30, 12),
        lift('h-c-incline', 'Incline dumbbell press', 'Use a couch cushion if you don’t have a bench.', 3, '10', 75, 22, 10),
        lift('h-c-row', 'One-arm dumbbell row', 'Full hang. Don’t bounce the bell off the floor.', 3, '12', 60, 30, 12),
        lift('h-c-split', 'Split squat', 'Rear foot on a low step or the floor.', 3, '8', 75, 15, 8),
        lift('h-c-raise', 'Lying leg raise', 'Hands under the hips. Lower slow.', 3, '10', 45, 0, 10),
      ], hearthDays[4]),
      recover('Shake out a walk. Don’t add a secret fourth lifting day yet.', hearthDays[5]),
      recover('Cook the tofu and the lentils. Put Monday where you can see it.', hearthDays[6]),
    ],
  },
];

export const posts: FeedPost[] = [
  {
    id: 'e-note',
    programId: 'ember',
    authorId: 'avery',
    kind: 'note',
    pinned: true,
    time: 'This week',
    text: 'Week 4 is where people rush the deadlift. If the last rep crawls, leave it. Post a side video if you want eyes on the lockout.',
    kudos: 36,
    comments: [
      { id: 'e-note-c1', authorId: 'riley', text: 'Needed the reminder before I talked myself into a sixth rep.', time: '1d' },
    ],
  },
  {
    id: 'e-riley',
    programId: 'ember',
    authorId: 'riley',
    kind: 'workout',
    time: '2h',
    text: 'Pull day is in. Rows were the best part. Deadlift stopped on a clean 5 instead of a grind.',
    kudos: 24,
    stats: [
      { label: 'Session', value: 'Pull' },
      { label: 'Sets', value: '19' },
      { label: 'Volume', value: '18,420 lb' },
    ],
    comments: [
      { id: 'e-riley-c1', authorId: 'noor', text: 'What did you use for a brace cue on the last set?', time: '1h' },
      { id: 'e-riley-c2', authorId: 'riley', text: 'Belt on the last two only. Air in the belly before the pull.', time: '48m', replyTo: 'e-riley-c1' },
      { id: 'e-riley-c3', authorId: 'harper', text: 'Saving that for Thursday.', time: '22m' },
    ],
  },
  {
    id: 'e-casey',
    programId: 'ember',
    authorId: 'casey',
    kind: 'pr',
    time: '5h',
    text: 'Bench 185 × 5. First time the bar didn’t stall at the midpoint.',
    kudos: 41,
    stats: [
      { label: 'Lift', value: 'Bench' },
      { label: 'Load', value: '185 × 5' },
      { label: 'Versus last', value: '+10 lb' },
    ],
    comments: [
      { id: 'e-casey-c1', authorId: 'avery', text: 'A clean midpoint means the next jump is small. Add 5 lb, not 10.', time: '4h' },
      { id: 'e-casey-c2', authorId: 'casey', text: 'Doing 5s again next week before I touch 190.', time: '3h', replyTo: 'e-casey-c1' },
    ],
  },
  {
    id: 'e-quinn',
    programId: 'ember',
    authorId: 'quinn',
    kind: 'meal',
    time: 'Yesterday',
    text: 'Sunday bowls are packed. Chicken, rice, broccoli, four of them. The grocery list was shorter than the one I usually invent.',
    kudos: 17,
    comments: [
      { id: 'e-quinn-c1', authorId: 'blake', text: 'That list is the only reason I made it to the store before Tuesday.', time: '20h' },
    ],
  },
  {
    id: 'e-harper',
    programId: 'ember',
    authorId: 'harper',
    kind: 'form',
    time: 'Mon',
    text: 'Form check on squat, set 2 rep 3. I think I’m tipping forward out of the hole.',
    kudos: 11,
    stats: [
      { label: 'Lift', value: 'Back squat' },
      { label: 'Load', value: '185 lb' },
    ],
    comments: [
      { id: 'e-harper-c1', authorId: 'avery', text: 'Knees are tracking. Film from the side next time and we’ll look at depth, not just the lean.', time: 'Mon' },
      { id: 'e-harper-c2', authorId: 'harper', text: 'Side angle tomorrow. Thanks for looking.', time: 'Mon', replyTo: 'e-harper-c1' },
    ],
  },
  {
    id: 'a-note',
    programId: 'anvil',
    authorId: 'jordan',
    kind: 'note',
    pinned: true,
    time: 'This week',
    text: 'If you hit 5×5, add the smallest plate next week. If you missed a rep, repeat the weight. Don’t negotiate with yourself in the parking lot.',
    kudos: 19,
    comments: [],
  },
  {
    id: 'a-blake',
    programId: 'anvil',
    authorId: 'blake',
    kind: 'workout',
    time: '3h',
    text: 'Squat day done at 135×5 across. The row was the part I wanted to skip, so I didn’t.',
    kudos: 9,
    stats: [
      { label: 'Session', value: 'Squat' },
      { label: 'Top set', value: '135 × 5' },
    ],
    comments: [
      { id: 'a-blake-c1', authorId: 'jordan', text: 'That’s the whole program. Same again next week if every set was clean, then we add weight.', time: '2h' },
    ],
  },
  {
    id: 'k-note',
    programId: 'kiln',
    authorId: 'samira',
    kind: 'note',
    pinned: true,
    time: 'This week',
    text: 'Do not skip the snack to make the day “better.” Hungry evenings are how the plan gets replaced by whatever is in the kitchen.',
    kudos: 22,
    comments: [],
  },
  {
    id: 'k-mina',
    programId: 'kiln',
    authorId: 'mina',
    kind: 'meal',
    time: 'Yesterday',
    text: 'Turkey and quinoa packed for three lunches. Greens stay separate so they don’t die in the fridge.',
    kudos: 13,
    comments: [
      { id: 'k-mina-c1', authorId: 'samira', text: 'That’s the move. Dress them when you eat, not when you pack.', time: '18h' },
    ],
  },
  {
    id: 'h-note',
    programId: 'hearth',
    authorId: 'leo',
    kind: 'note',
    pinned: true,
    time: 'This week',
    text: 'A couch cushion is a legal incline bench. The floor is a legal bench. Log the reps you actually did.',
    kudos: 15,
    comments: [],
  },
  {
    id: 'h-theo',
    programId: 'hearth',
    authorId: 'theo',
    kind: 'workout',
    time: '6h',
    text: 'Full body A in the living room. Goblet squat at 30s felt like the right kind of hard.',
    kudos: 8,
    stats: [
      { label: 'Session', value: 'Full body A' },
      { label: 'Time', value: '38 min' },
    ],
    comments: [],
  },
];

export const exerciseLibrary: Omit<DraftExercise, 'id'>[] = [
  { name: 'Back squat', cue: 'Brace, sit between the hips, stand tall.', sets: 4, reps: '5', restSec: 180 },
  { name: 'Bench press', cue: 'Feet planted. Bar touches the same line each rep.', sets: 4, reps: '6–8', restSec: 150 },
  { name: 'Deadlift', cue: 'Bar over the midfoot. Push the floor away.', sets: 3, reps: '5', restSec: 180 },
  { name: 'Overhead press', cue: 'Ribs down. Head through at the top.', sets: 3, reps: '6–8', restSec: 120 },
  { name: 'Barbell row', cue: 'Torso quiet. Pull the bar to the ribs.', sets: 4, reps: '8', restSec: 120 },
  { name: 'Romanian deadlift', cue: 'Hinge until the hamstrings catch.', sets: 3, reps: '8–10', restSec: 120 },
  { name: 'Lat pulldown', cue: 'Chest tall. Pull toward the collar.', sets: 3, reps: '10–12', restSec: 90 },
  { name: 'Hip thrust', cue: 'Pause at the top with the ribs down.', sets: 3, reps: '8–10', restSec: 120 },
  { name: 'Goblet squat', cue: 'Elbows inside the knees at the bottom.', sets: 3, reps: '10', restSec: 90 },
  { name: 'Dumbbell bench press', cue: 'Touch the bells, then press.', sets: 3, reps: '8–10', restSec: 90 },
  { name: 'Walking lunge', cue: 'Short step. Front heel stays heavy.', sets: 3, reps: '10', restSec: 75 },
  { name: 'Plank', cue: 'Ribs down, glutes on, breathe.', sets: 3, reps: '30 sec', restSec: 45 },
];

export const SLOT_NAMES: MealSlotName[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export function defaultMealPlan(): string[][] {
  return hearty('plan').map((day) => day.map((meal) => meal.recipeId));
}

export function blankSession(name = 'Day 1', focus = ''): DraftSession {
  return { id: `sess-${Math.random().toString(36).slice(2, 8)}`, name, focus, exercises: [] };
}

export function blankDraft(overrides: Partial<CreatorDraft> = {}): CreatorDraft {
  return {
    title: '',
    tagline: '',
    description: '',
    goal: 'muscle',
    tags: [],
    level: 'beginner',
    weeks: 8,
    daysPerWeek: 3,
    equipment: 'full',
    price: 0,
    published: false,
    freePreview: true,
    discountCode: '',
    sessions: [blankSession('Day 1', 'The first session.')],
    mealPlan: defaultMealPlan(),
    mealPrep: '',
    recipeName: '',
    recipeMinutes: 30,
    recipeServings: 4,
    recipeIngredients: '',
    recipeSteps: '',
    ...overrides,
  };
}

export const defaultDraft: CreatorDraft = blankDraft({
  title: 'Hearth Block',
  tagline: 'Eight weeks of simple iron and meals you can repeat.',
  description:
    'A full-body strength block with a week of meals beside it. Publish when every session is as clear as day one.',
  tags: ['muscle', 'beginner'],
  level: 'beginner',
  weeks: 8,
  daysPerWeek: 3,
  price: 39,
  sessions: [
    {
      id: 'draft-sess-a',
      name: 'Full body A',
      focus: 'Squat, press, row, and a hinge.',
      exercises: [
        { id: 'draft-squat', name: 'Back squat', cue: 'Brace, sit between the hips, stand tall.', sets: 4, reps: '6–8', restSec: 150 },
        { id: 'draft-bench', name: 'Bench press', cue: 'Feet planted. Bar touches the same line each rep.', sets: 4, reps: '6–8', restSec: 150 },
        { id: 'draft-row', name: 'Barbell row', cue: 'Torso quiet. Pull the bar to the ribs.', sets: 3, reps: '8–10', restSec: 120 },
        { id: 'draft-rdl', name: 'Romanian deadlift', cue: 'Hinge until the hamstrings catch.', sets: 3, reps: '8–10', restSec: 120 },
      ],
    },
    {
      id: 'draft-sess-b',
      name: 'Full body B',
      focus: 'Hinge, press, pull, and a single-leg finisher.',
      exercises: [
        { id: 'draft-dl', name: 'Deadlift', cue: 'Bar over the midfoot. Push the floor away.', sets: 3, reps: '5', restSec: 180 },
        { id: 'draft-ohp', name: 'Overhead press', cue: 'Ribs down. Head through at the top.', sets: 3, reps: '6–8', restSec: 120 },
        { id: 'draft-pd', name: 'Lat pulldown', cue: 'Chest tall. Pull toward the collar.', sets: 3, reps: '10–12', restSec: 90 },
        { id: 'draft-lunge', name: 'Walking lunge', cue: 'Short step. Front heel stays heavy.', sets: 3, reps: '10', restSec: 75 },
      ],
    },
  ],
  mealPrep: 'Sunday: roast the chicken and broccoli, cook the rice, and portion four bowls. Overnight oats for Monday through Wednesday.',
  recipeName: 'Sunday chicken bowls',
  recipeMinutes: 35,
  recipeServings: 4,
  recipeIngredients: '1.5 lb chicken breast\n2 cups jasmine rice\n1 lb broccoli\n2 tbsp tamari\n1 tbsp olive oil\n2 cloves garlic',
  recipeSteps: 'Heat the oven to 425°F.\nToss the chicken and broccoli with tamari, oil, and garlic. Roast until the chicken is cooked through.\nCook the rice. Slice the chicken and pack four bowls.',
});

export const SEED_PROGRAM_ID = 'cp-foundations';

export function seedDraft(): CreatorDraft {
  const ex = (id: string, name: string, cue: string, sets: number, reps: string, restSec: number): DraftExercise => ({ id, name, cue, sets, reps, restSec });
  return blankDraft({
    title: 'Iron Basics',
    tagline: 'Six weeks to learn the big lifts and eat like you mean it.',
    description: 'A starter strength program with three full-body sessions a week, simple meals, and a feed where beginners help each other. This sample program comes with creator mode.',
    goal: 'strength',
    tags: ['strength', 'beginner'],
    level: 'beginner',
    weeks: 6,
    daysPerWeek: 3,
    equipment: 'full',
    price: 29,
    published: true,
    sessions: [
      {
        id: 'seed-a',
        name: 'Basics A',
        focus: 'Squat, bench, row.',
        exercises: [
          ex('seed-a1', 'Back squat', 'Brace, sit between the hips, stand tall.', 3, '5', 150),
          ex('seed-a2', 'Bench press', 'Feet planted. Bar touches the same line each rep.', 3, '5', 150),
          ex('seed-a3', 'Barbell row', 'Torso quiet. Pull the bar to the ribs.', 3, '8', 120),
        ],
      },
      {
        id: 'seed-b',
        name: 'Basics B',
        focus: 'Deadlift, press, pulldown.',
        exercises: [
          ex('seed-b1', 'Deadlift', 'Bar over the midfoot. Push the floor away.', 3, '5', 180),
          ex('seed-b2', 'Overhead press', 'Ribs down. Head through at the top.', 3, '6–8', 120),
          ex('seed-b3', 'Lat pulldown', 'Chest tall. Pull toward the collar.', 3, '10', 90),
        ],
      },
    ],
    mealPrep: 'Sunday: cook a big pot of lentil stew and a tray of chicken. Pack lunches for Monday to Thursday.',
  });
}

const COVERS: { from: string; to: string }[] = [
  { from: '#0f766e', to: '#0b1f22' },
  { from: '#4338ca', to: '#141226' },
  { from: '#a16207', to: '#1f170a' },
  { from: '#be185d', to: '#220f1a' },
  { from: '#1d4ed8', to: '#0c1626' },
];

function coverFor(id: string): { from: string; to: string } {
  if (id === DRAFT_ID) return { from: '#9a3412', to: '#24120d' };
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COVERS[h % COVERS.length] ?? { from: '#0f766e', to: '#0b1f22' };
}

export const TRAIN_DAYS: Record<number, number[]> = {
  1: [0],
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
};

export function draftToProgram(id: string, draft: CreatorDraft, authorName: string): Program {
  const trainDays = TRAIN_DAYS[Math.min(7, Math.max(1, draft.daysPerWeek))] ?? [0, 2, 4];
  const sessions = draft.sessions.filter((session) => session.exercises.length > 0);
  const slotKeys = ['b', 'l', 'd', 's'];
  const days: TrainingDay[] = Array.from({ length: 7 }, (_, index) => {
    const picks = draft.mealPlan[index] ?? [];
    const dayMeals: MealSlot[] = SLOT_NAMES.map((slotName, slotIndex) => {
      const wanted = picks[slotIndex];
      const recipeId = wanted && recipesById[wanted] ? wanted : 'forge-oats';
      return { id: `${id}-${index}-${slotKeys[slotIndex]}`, slot: slotName, recipeId };
    });
    const order = trainDays.indexOf(index);
    const session = order >= 0 && sessions.length ? sessions[order % sessions.length] : undefined;
    if (session) {
      const built: Exercise[] = session.exercises.map((exercise) => ({
        id: exercise.id,
        name: exercise.name,
        cue: exercise.note?.trim() ? `${exercise.cue} ${exercise.note.trim()}`.trim() : exercise.cue,
        sets: Math.max(1, exercise.sets),
        reps: exercise.reps,
        restSec: exercise.restSec,
        last: null,
      }));
      return train(session.name || `Day ${order + 1}`, session.focus || 'Today’s session.', Math.max(30, built.length * 12), built, dayMeals);
    }
    const prep = draft.mealPrep.trim().split('\n')[0] ?? '';
    return recover(index === 6 && prep ? prep : order >= 0 ? 'Session not built yet. Meals are on the plan.' : 'Recovery. Meals stay on plan.', dayMeals);
  });
  return {
    id,
    title: draft.title.trim() || 'Untitled program',
    tagline: draft.tagline.trim() || `A draft from ${authorName || 'you'}.`,
    description: draft.description.trim() || `${authorName || 'You'} is still building this program.`,
    creatorId: 'me',
    goal: draft.goal,
    level: draft.level,
    weeks: draft.weeks,
    daysPerWeek: draft.daysPerWeek,
    equipment: draft.equipment,
    price: Math.max(0, draft.price),
    includes: includes(draft.weeks),
    cover: coverFor(id),
    days,
    tags: draft.tags,
    mealPrep: draft.mealPrep,
    freePreview: draft.freePreview,
  };
}
