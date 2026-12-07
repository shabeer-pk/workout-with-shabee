# Workout with Shabee

Circuit workout app: home and gym modes, with a timer for warm-up, rounds, rests and cool-down.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # timer engine unit tests
npm run build    # production build into dist/
```

## Structure

- `src/engine/timer.js`: pure timer logic (timeline, tick, next/prev). No React, fully tested.
- `src/data/exercises.js`: exercise library (English + Malayalam names, cues).
- `src/data/workouts.js`: workout plans.
- `src/App.jsx`: home screen and session screen.

## Roadmap

1. Home timer workouts (done in this phase)
2. Larger exercise library, plan editor
3. Gym mode: sets, reps, weights, rest timer
4. Firebase Auth (Google sign-in) + Firestore sync, offline support
5. PWA install + deploy to Vercel
6. Optional: Capacitor for Play Store
