# SCHOOLVERSE — Technical Architecture

Defines the stack, folder layout, and data contracts every other document (GDD, School Blueprint, Character Bible, Asset Pipeline) builds against. Engineering owns this file; any change to a `Definition`/`Profile` interface here must be reflected back into the GDD fields that produced it.

## 1. Technology Stack

| Layer | Technology | Notes |
|---|---|---|
| Engine / rendering | Babylon.js (`@babylonjs/core`) | WebGL baseline; WebGPU optional, feature-detect at startup |
| Asset loading & compression | `@babylonjs/loaders`, Draco / Meshopt (`meshoptimizer`) | Fast GLB/GLTF streaming in-browser |
| 3D animation & tweening | Babylon `AnimationGroup` blending, `gsap` or `@tweenjs/tween.js` | Camera transitions, hit-stop, UI/VFX easing — pick **one** tweening library project-wide, don't mix |
| Steering / locomotion AI | `yuka` (optional) | Smooth NPC path following, arrival, obstacle avoidance |
| 2D UI micro-animation | `lottie-web`, CSS/GPU `transform` & `opacity` | Lightweight HUD/menu feedback |
| Language | TypeScript + JavaScript | Strict mode on; modular systems |
| Bundler / dev server | Vite | Local dev & static build |
| Physics | Babylon.js + `@babylonjs/havok` | Optional, must degrade gracefully if it fails to init |
| 3D assets | Blender, GLB/GLTF | Poly Haven, ambientCG, Quaternius for free source material |
| Animation source | Mixamo / Blender | Keep to one consistent humanoid rig/skeleton across all characters |
| Audio | Web Audio API / Babylon Audio | Spatial + environmental audio |
| Persistence | IndexedDB | **Versioned** save schema with explicit migrations — see §4 |
| UI state | HTML5/CSS3, Zustand (optional) | Menus, HUD, panels |
| Testing | Vitest | Unit tests |
| Hosting | Cloudflare Pages | Static browser deployment |

## 2. Layered Architecture

```
Game Application   → bootstrap, configuration, lifecycle
Rendering          → Babylon scene, camera, lighting, post-processing
Game Systems       → player, powers, fusion, combat, missions, academics
World Simulation   → NPCs, schedules, events, weather, day/night cycle
Data Systems       → inventory, IndexedDB saves, progression, data-driven definitions
Browser Platform   → WebGL/WebGPU, input, audio, storage
```

Dependency direction flows top to bottom only: Game Systems may read from Data Systems, never the reverse; World Simulation should not reach directly into Rendering — it publishes state that Rendering consumes.

## 3. Repository Layout

```text
SCHOOLVERSE/
├── public/
│   ├── assets/
│   │   ├── characters/      # player/, students/, teachers/, hods/, principal/
│   │   ├── environments/
│   │   ├── buildings/
│   │   ├── furniture/
│   │   ├── props/
│   │   ├── textures/
│   │   ├── animations/
│   │   ├── vfx/
│   │   └── audio/
│   └── data/                # classes/, characters/, npc/, teachers/, powers/, missions/, schedules/, bosses/
├── src/
│   ├── core/
│   ├── engine/
│   ├── world/
│   ├── environment/
│   ├── player/
│   ├── character/
│   ├── npc/
│   ├── school/
│   ├── interaction/
│   ├── dialogue/
│   ├── relationships/
│   ├── powers/
│   ├── combat/
│   ├── missions/
│   ├── progression/
│   ├── inventory/
│   ├── save/
│   ├── audio/
│   ├── ui/
│   └── tests/
├── docs/
│   ├── 01_GAME_DESIGN.md
│   ├── 02_SCHOOL_BLUEPRINT.md
│   ├── 03_TECHNICAL_ARCHITECTURE.md
│   ├── 04_CHARACTER_BIBLE.md
│   ├── 05_NPC_BEHAVIOUR.md
│   ├── 06_ASSET_PIPELINE_PROMPTS.md
│   └── 07_DEVELOPMENT_STATUS.md
└── package.json
```

## 4. Core Data Contracts

These interfaces are the contract between design (GDD fields) and engineering. Any new character-creation field, power, or boss ability in the GDD must get a corresponding field here before implementation — don't let gameplay code read ad-hoc JSON.

```ts
interface StudentProfile {
  id: string;
  name: string;
  gender: string;
  age: number;
  classLevel: number; // 1–10
  appearance: {
    bodyModel?: string;
    faceVariant?: string;
    hairstyle: string;
    hairColor?: string;
    skinVariant?: string;
    uniform: string;
    accessories?: string[];
  };
  stats: {
    health: number;
    energy: number;
    reputation: number;
  };
  unlockedPowers: string[];
  equippedPowers: string[];
}

interface NPCProfile {
  id: string;
  name: string;
  role: "student" | "teacher" | "hod" | "principal";
  personality: string;
  currentState: string;
  currentLocation: string;
  schedule: {
    time: string;
    activity: string;
    location: string;
  }[];
  relationships: Record<string, number>; // keyed by other NPC/player id, -100..100
  memories: string[]; // append-only log of notable events this NPC witnessed
}

interface PowerDefinition {
  id: string;
  name: string;
  category: string; // elemental | physical | stealth | technology | fantasy | exploration
  energyCost: number;
  cooldown: number; // seconds
  damage: number;
  duration: number; // seconds, 0 for instant
  fusionRequirements: string[]; // ids of powers required to unlock this fusion, empty if base power
  effects: string[]; // VFX/status-effect tags consumed by the combat system
}

interface BossDefinition {
  id: string;
  name: string;
  subject: string;
  health: number;
  defence: number;
  abilities: string[];
  weaknesses: string[];
  phases: {
    phase: number;
    healthThreshold: number; // 0–1, fraction of max health that triggers this phase
    attackPattern: string;
  }[];
}
```

### 4.1 Save schema versioning (IndexedDB)

Every record written to IndexedDB must carry a `schemaVersion: number`. On load, run registered migration functions in order from the stored version to the current version before handing data to game systems. Never silently mutate an old save's shape in place without a migration function — this is the single most common source of "my save broke after an update" bugs.

## 5. Browser Performance & Hardware Targets

**Exported hardware context:** development machine has 8 GB RAM (Blender/dev minimum) and an unknown/integrated GPU. **Target player hardware:** 16 GB RAM, SSD, dedicated GPU preferred — but the game must stay playable below that line, since many school-aged players will be on weaker laptops.

**Required optimization techniques (treat as a checklist for every new scene, not optional polish):**
- World chunking + distance-based loading
- LOD (level of detail) meshes for characters and buildings
- Frustum & occlusion culling
- Mesh instancing for repeated props (desks, chairs, lockers)
- Shared materials across background characters
- Asset caching
- Compressed textures (KTX2/Basis where possible)
- Animation throttling for distant/background characters
- Object pooling for VFX, projectiles, and spawned NPCs
- Adaptive shadows (reduce resolution/distance under load)
- Adjustable render resolution scaling
- Asynchronous asset loading (never block the main thread on a big GLB)
- **Fixed-timestep animation/physics updates with `deltaTime` clamping** — prevents the classic "alt-tab back and the character flies across the map" bug; clamp delta to something like 1/30s max per step even if the real frame gap was longer.

**Quality presets:** Low / Medium / High / Ultra, selectable in Settings. Ultra is never the default — ship Medium as default and let players opt up.
