# SCHOOLVERSE — Asset Pipeline, Visual Keywords & Prompts

Everything needed to go from "nothing" to a rigged, animated, browser-ready character or environment piece, plus copy-ready visual language for concept prompts and art direction notes.

## 1. Character Creation Workflow (8 GB RAM / unknown GPU baseline)

1. **MPFB (Blender plugin)** — generate humanoid body, face, skin, base rig.
2. **Blender** — customize uniform, hair, accessories, materials, cleanup topology.
3. **Mixamo / AccuRIG** — apply humanoid animations (walk, run, jump, sit, talk, combat).
4. **GLB/GLTF export + compression** — export with Draco / Meshopt (`meshoptimizer`); verify scale, orientation, collisions, and `AnimationGroup` blending inside Babylon.js before marking the asset "done."

**Note on Stable Diffusion WebUI Forge:** useful only for 2D concept art/reference boards. **Not recommended** as a production step on an 8 GB RAM machine with an unknown GPU — it will compete with Blender for memory and stall the pipeline. Treat it as an optional, separate-session tool for mood boards only.

## 2. Smooth Web Animation Libraries — Reference

| Library | Role |
|---|---|
| Babylon.js `AnimationGroup` blending (`@babylonjs/core`) | Core 3D skeletal cross-fading and pose-weight blending |
| `gsap` or `@tweenjs/tween.js` | Camera FOV/shake transitions, boss telegraphs, HUD tweens — **pick one for the whole project** |
| `yuka` | Optional steering/locomotion smoothing for NPC crowds |
| `lottie-web` / GPU CSS (`transform`, `opacity`) | Lightweight 2D HUD, bell alerts, fusion badges |

## 3. Character Asset Registry (fields to track per character)

Keep one row per character in a spreadsheet or `public/data/characters/registry.json`:

`Character ID` · `Character Name` · `Asset File` · `Model Version` · `Rig Type` · `Animation Compatibility` · `Texture References` · `Status` · `Known Issues`

This registry is what `07_DEVELOPMENT_STATUS.md`'s "Missing Assets" section should be generated from — don't track asset status in two places.

## 4. Realism Keywords (copy-ready for concept prompts)

Use these as a starting vocabulary for AI art prompts, mood boards, or brief notes to a human artist — not as a literal checklist to cram into every asset.

**Environment:** photorealistic architecture, PBR materials, high-resolution textures, realistic proportions, natural daylight, global illumination, ambient occlusion, soft shadows, detailed environmental geometry, cinematic lighting, environmental storytelling, volumetric lighting, atmospheric perspective, HDR environment lighting, color grading, normal maps, displacement/parallax mapping.

**Characters:** natural human proportions, rigged 3D characters, smooth skeletal animation, animation blending, natural walking and running cycles, correct foot placement, facial expressions, contextual gestures, realistic cloth materials, character-specific silhouettes.

**Supernatural powers:** cinematic VFX, volumetric particles, dynamic energy trails, procedural effects, emissive materials, realistic light interaction, particle simulation, shader effects, screen-space distortion.

**NPCs:** autonomous NPC behaviour, context-aware animations, behaviour trees, realistic navigation, crowd simulation, social interactions, animation blending, natural conversations, dynamic schedules, persistent relationships.

## 5. Master Development Rules & Phased Roadmap

**Rule #1: never generate the entire game in one prompt/session.** Build one tested milestone at a time — this applies whether you're prompting an AI coding assistant or briefing a human dev.

**Phases 0–12:**

| Phase | Deliverable |
|---|---|
| 0 | Planning & docs — this document set (`GAME_DESIGN`, `TECHNICAL_ARCHITECTURE`, `SCHOOL_BLUEPRINT`, `CHARACTER_BIBLE`, `NPC_BEHAVIOUR`, `ASSET_PIPELINE_PROMPTS`, `DEVELOPMENT_STATUS`) |
| 1 | Vite + TypeScript + Babylon.js foundation |
| 2 | School environment (first building: classrooms, incl. Math classroom) |
| 3 | Player character (creation, rig, locomotion) |
| 4 | NPCs (schedules, behaviour trees, dialogue) |
| 5 | Gameplay / missions |
| 6 | Multiverse Core |
| 7 | Power fusion system |
| 8 | Teacher boss encounters |
| 9 | 10-class campaign content |
| 10 | Graphics, audio, optimization pass |
| 11 | QA pass |
| 12 | IndexedDB save hardening + Cloudflare Pages release |

**First Playable Target — Class 8: Power Awakening vertical slice.** Scope exactly:
- 1 campus area (not the full school)
- 1 playable student (full customization not required for this slice — a preset is fine)
- 5–10 student NPCs (background-tier is acceptable)
- 2 teachers
- 1 Math boss encounter
- 3 powers
- 1 fusion
- 1 short mission
- Save system functional
- Basic audio/UI

Do not scope-creep this slice — it exists to validate the full pipeline (character → environment → power → boss → save) end to end before committing to the other 9 class campaigns.
