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
- Creator mode (see below) edits full programs, but analytics, sales, payouts, and member activity are generated sample numbers. No payout details are collected.

## Creator mode

Get started asks "I'm here to train" (lifter) or "I'm a creator / coach". The role is saved in localStorage and can be flipped any time from Profile ("Switch to creator view" / "Switch to athlete view") without clearing data.

Creators get a teal theme with a Creator badge, and a different tab bar: Dashboard, Programs, Community, Earnings, Profile.

- Setup: display name, handle, bio, goals/specialties (multi-select), training styles, equipment, target experience, and a placeholder payout nickname and schedule. Editable in Creator settings.
- Dashboard: subscribers, revenue after the 20% fee, completions, kudos, and a 6-week chart (sample numbers that follow which programs are published).
- Programs / builder: create, duplicate, edit, publish or unpublish. Title, goal tags from the creator's specialties, level, equipment, weeks, days per week, multiple sessions with exercises (sets, reps, rest, notes), a 7-day meal plan from the recipe library, meal-prep notes, free or paid price, free week-1 preview, and a discount code field. Published programs appear in the athlete Discover list on the same phone.
- Community: pick a program feed, reply to member comments, and post pinned announcements.
- Earnings: sample sales, payouts, and the 20% fee split.

Names follow the MVP outline (Lifter, Creator, Draft and publish, Free or paid, Platform fee, Creator payouts, Creator posts).

## Hosting under a sub-path

Set VITE_BASE (for example /forgely-prototype/) before npm run build when hosting somewhere other than the domain root.
