# Timebox Studio

A calm, dark-first timeboxing workspace for shaping a day around meaningful work. Built with React, TypeScript, Vite, Zustand, Framer Motion, Three.js / React Three Fiber, and Recharts.

## Features

- Full 24-hour timeline with draggable blocks, interval snapping, resize handles, overlap indicators, and completed / in-progress states.
- Create, edit, complete, and delete activities with dates, categories, priorities, and notes.
- Day and week navigation, activity search, a live clock, and a light / dark theme toggle.
- Focus timer with 25-, 50-, and 90-minute presets, pause, resume, and reset controls.
- Weekly planned-versus-completed analytics and a Three.js accent scene.
- Local persistence in the browser via Zustand; no account or backend is required.

The weekly chart currently uses illustrative sample data. Activities and theme are saved locally in the browser and are not synced between devices.

## Run locally

```sh
npm install
npm run dev
```

## Validate

```sh
npm run build
npm run lint
```
