# SCHOOLVERSE — Character Bible

Covers rig structure, animation blending rules, and how much individual design attention each character tier gets. Read this alongside `06_ASSET_PIPELINE_PROMPTS.md` for the actual Blender/Mixamo workflow.

## 1. Player Character Rig Hierarchy

```text
PlayerCharacter
├── Root (CharacterController, PhysicsCollider, GroundDetection)
├── Armature
│   ├── Hips → Spine → Chest → Neck → Head
│   ├── LeftShoulder → LeftArm
│   ├── RightShoulder → RightArm
│   ├── LeftLeg
│   └── RightLeg
├── CharacterMeshes (Body, Head, Hair, Eyes, Uniform, Shoes, Accessories)
├── AnimationController
├── CharacterAudio
└── InteractionController
```

**Animation states (minimum set for the player rig):** idle, walking, running, jumping, falling, landing, turning, sitting, standing up, talking, interacting, carrying objects, using powers, taking damage, victory, defeat.

**Smooth blending rules:**
- Use Babylon.js `AnimationGroup` cross-fading (`enableBlending` + weight interpolation) for every state transition — no hard animation swaps.
- Clamp `deltaTime` before feeding it into animation/physics updates so locomotion and combat states never "snap" after a frame hitch or tab-out (see `03_TECHNICAL_ARCHITECTURE.md` §5).
- Target blend durations: 0.1–0.25s for locomotion-to-locomotion (idle↔walk↔run), 0.2–0.4s for anything involving combat or power activation, where a slightly longer blend reads as "weight" rather than lag.

## 2. Design Depth by Character Group

Not every character gets the same budget — spend detail where the player will actually look closely and repeatedly.

| Group | Treatment |
|---|---|
| **Main player** | Full customization: face, hair, body proportions, uniform, accessories (see GDD §3) |
| **Important students** | Individual profile: name, class, age, appearance, personality, interests, strengths/weaknesses, daily schedule, friendships/rivalries, dialogue profile, unique animation set |
| **Background students** | Shared base models/skeletons with **controlled** procedural variation (palette-swap uniforms, hair, skin tone, minor proportion jitter) — never literal clones, and QA must check for clipping at the variation extremes |
| **Teachers** | Distinct model, outfit, silhouette, voice, animation set, teaching-mode behaviour, and a boss-mode transformation (see GDD §7.1 for the 8 subject kits) |
| **HODs** | Unique model, department outfit, office, routine, combined boss abilities drawing from their department's teachers, dedicated arena |
| **Principal** | Fully unique character: authoritative posture/silhouette, dedicated office, a hidden narrative link to the Multiverse Core, multi-phase final boss kit |

## 3. Clothing & Hair Realism (8 GB RAM–friendly budget)

Realism keywords are great for concepting but every simulated element has a hard performance ceiling — use this table as the actual implementation rule, not the adjective list in the asset pipeline doc:

| Item | Technique |
|---|---|
| School shirt / trousers / skirt | Skeletal deformation only |
| Tie | Simple secondary motion (a few extra bones, no cloth sim) |
| Hair | Lightweight bone chain or spring simulation — cap bone count per character |
| Backpack | Attached to spine bone with slight secondary movement |
| Jacket | Skeletal animation + *limited* cloth physics (main player and important NPCs only — never on background students) |

## 4. NPC Schedule & Memory Format

Every important NPC (teachers, important students, HODs, Principal) must populate the full `NPCProfile` shape from `03_TECHNICAL_ARCHITECTURE.md` §4, specifically:

- `schedule[]` — a time-ordered list of `{ time, activity, location }`. This is what makes the school feel "living": an NPC should be find-able in a predictable place at a predictable time, not frozen at a spawn point.
- `relationships` — a simple numeric score per other character; move it with explicit, named events (don't let it drift from unrelated systems).
- `memories[]` — an append-only log of notable events this NPC witnessed or was told about; used to drive context-aware dialogue lines. Keep entries short, structured strings (e.g. `"saw_player_cheat:mathExam:class8"`) rather than free text, so dialogue logic can pattern-match them.

Background students do **not** need full schedules/memories in early phases — give them simple looping routines instead, and only upgrade a background NPC to a full profile if a mission later makes them important.
