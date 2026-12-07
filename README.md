# Workout with Shabee

Home and gym workout app with timers, voice/beep cues, 3D (or 2D fallback) exercise animation, in Malayalam, English and Arabic.

Live page: served from `index.html` (GitHub Pages).

Source code is in `source/`. To rebuild the single-file page after changes:

```bash
cd source
npm install
npm test
node scripts/build-preview.mjs   # writes source/preview/index.html; copy it to ../index.html
```
