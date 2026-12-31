# SCHOOLVERSE — Development Status

Living document — update this every time a phase or milestone changes state. This is the single place to check "what's actually true right now" before touching any other doc in this set.

## Completed
- Documentation consolidated from the original 64-page ChatGPT export into this structured Markdown spec set (`01`–`07`), including the web animation library recommendations (`AnimationGroup` blending, `gsap`/`@tweenjs/tween.js`, `yuka`, `lottie-web`, Draco/Meshopt).
- Gap identified and filled: `NPC_BEHAVIOUR.md` was referenced in the repo layout but never written in the original export — now exists as `05_NPC_BEHAVIOUR.md`.

## In Progress
- Phase 0: planning & asset verification.

## Remaining
- Phases 1–12: Babylon.js + Vite + TypeScript setup, Class 8 vertical slice, remaining 9 class campaigns, HOD/Principal arcs, browser optimization, QA, release (full breakdown in `06_ASSET_PIPELINE_PROMPTS.md` §5).

## Known Bugs / Risks
- **8 GB RAM development ceiling** — constrains concurrent Blender + Stable Diffusion + browser testing; see workflow note in `06_ASSET_PIPELINE_PROMPTS.md` §1.
- **WebGPU availability varies by browser/GPU** — code must feature-detect and fall back to WebGL; never assume WebGPU is present.
- **Placeholder assets must be clearly labeled** (e.g. filename or registry `Status` field = `placeholder`) and never presented as finished in a build or demo.

## Missing Assets
- First rigged GLB student character
- Indian school modular building kit (walls/doors/furniture — see `02_SCHOOL_BLUEPRINT.md` §3)
- Spatial audio clips

*(This list should be kept in sync with the `Status` column of the Character Asset Registry in `06_ASSET_PIPELINE_PROMPTS.md` §3 — don't track missing assets in two places long-term.)*

## Next Step
Inspect the project folder and initialize the Vite + TypeScript + Babylon.js foundation (Phase 1):
1. Scaffold the repo layout from `03_TECHNICAL_ARCHITECTURE.md` §3.
2. Install `@babylonjs/core`, `@babylonjs/loaders`, chosen tweening library (`gsap` or `@tweenjs/tween.js` — pick one, see `03_TECHNICAL_ARCHITECTURE.md` §1).
3. Implement clamped-`deltaTime` animation/physics loop before anything else — this underlies every "smooth" requirement in `01_GAME_DESIGN.md` §9.
4. Build the Class 8 vertical slice per the exact scope in `06_ASSET_PIPELINE_PROMPTS.md` §5.
