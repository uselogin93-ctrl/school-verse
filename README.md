# Schoolverse

Browser-based school RPG/sim — Babylon.js + TypeScript + Vite.
Source of truth: `docs/01_GAME_DESIGN.md` through `docs/07_DEVELOPMENT_STATUS.md`.

## Current status: Milestone 1 — Web shell

Implemented:
- Clamped-deltaTime `GameLoop` (the required first system, per `07_DEVELOPMENT_STATUS.md`)
- `SceneManager`: WebGPU feature-detect → WebGL fallback, placeholder ground plane
- `PlayerController`: WASD move, Shift run, Space jump, capsule collision + manual gravity
- `CameraController`: 3rd/1st person (`V` toggle), eased follow-lag + radius tween via gsap
- Minimal `HUD`: FPS counter, placeholder HP/Energy bars, quality preset dropdown (Medium default)

Explicitly **not** in this milestone (later phases per `07_DEVELOPMENT_STATUS.md`):
- Real campus geometry/buildings (`02_SCHOOL_BLUEPRINT.md`)
- Character rig / animations, NPCs, dialogue, powers, combat, missions, save system

All player/ground meshes are **labeled placeholders** (see mesh names and
`public/data/characters/player.json` status field) — not final art.

## Run it

```bash
npm install
npm run dev
```

Open the printed localhost URL. Controls: **WASD** move, **Shift** run,
**Space** jump, **V** toggle camera, **E** interact (stubbed, no-op).

## Build

```bash
npm run build
npm run preview
```

## Flagged assumptions (see Step 1 synthesis in chat)

1. Treating "Milestone 1" as this project's scoped renaming of
   `07_DEVELOPMENT_STATUS.md`'s Phase 1 + start of Phase 3 (locomotion).
2. Tweening library: **gsap** chosen (doc left this unresolved).
3. Default camera on spawn: **third-person** (doc didn't specify).
4. Havok physics deferred — Babylon's built-in `moveWithCollisions` used instead,
   sufficient for capsule-vs-ground-plane in this milestone.
