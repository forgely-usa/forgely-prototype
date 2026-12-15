# Forgely

Mobile-first prototype of a social strength app where the **program** is the thing you follow: workouts, a matching week of meals, recipes, and a grocery list, plus a feed of everyone else on that program.

This is a frontend-only prototype. Sample creators, lifters, and posts are fictional. Nothing is charged.

## Run

```bash
npm install
npm run dev
```

Open the URL Vite prints. The layout is a phone column (about 390px). On a desktop it sits in a frame; on a phone it is full screen.

```bash
npm test
npm run build
```

## Add to an iPhone home screen

1. Open the preview in Safari.
2. Share → Add to Home Screen.
3. Open Forgely from the icon. It uses `public/manifest.webmanifest` (standalone, portrait).

## What stays on the phone

Onboarding, the active program, logged sets, meal check-offs, grocery checks, kudos, comments, and creator draft edits are stored in `localStorage` under `forgely.v1`.

## What is mocked

- No account system. A published build is meant to use Grok Bot sign-in.
- Programs, people, feed posts, and recipes are sample data in `src/data.ts`.
- Checkout is a confirmation. The receipt shows a 20% fee and records the unlock locally. No card is stored.
- Form-check posts are posters, not video.
- The creator studio edits one training day, a price, and one recipe. The other days and the meal grid are a preview of the shape.
