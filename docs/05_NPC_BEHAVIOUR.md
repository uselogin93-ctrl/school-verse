# SCHOOLVERSE — NPC Behaviour

> **Editor's note:** The original ChatGPT export lists `NPC_BEHAVIOUR.md` in the planned docs set and repo layout (`docs/`), but never wrote it — NPC behaviour details were scattered across the School Blueprint and Character Bible. This document consolidates and extends those scattered notes into one spec so the folder layout in `03_TECHNICAL_ARCHITECTURE.md` matches what actually exists.

## 1. Behaviour Model

Each NPC runs a **behaviour tree** evaluated against its `NPCProfile` (see `03_TECHNICAL_ARCHITECTURE.md` §4). A minimal tree for a student NPC:

```
Selector
├── Sequence: "In combat/story event?" → run scripted behaviour
├── Sequence: "Scheduled activity now?" → navigate to schedule location → play activity animation
├── Sequence: "Player nearby + relationship known?" → greet / context dialogue
└── Fallback: idle loop at last known location
```

Teachers and HODs extend this with a **boss-mode branch**, gated by story flags, that overrides the normal selector entirely during an encounter (see GDD §7).

## 2. Schedules Drive Everything

An NPC's `schedule[]` is the single source of truth for where it should be and what it should be doing at a given in-game time. Rules:
- Resolve "where should NPC X be right now" purely from `schedule[]` + current game clock — never hardcode a location in a scene.
- When the schedule says "move to location Y," hand off to the steering system (§3) rather than teleporting, so the transition is visible and believable if the player is watching.
- Missed/interrupted schedule entries (e.g., a mission script pulls an NPC away) should resume the next scheduled entry rather than getting stuck — treat the schedule as resumable state, not a one-shot script.

## 3. Movement & Steering

- Use `yuka` (optional per the tech stack) for path following, arrival behaviour, and obstacle avoidance when NPC movement is on-screen and close to the camera.
- Distant or background NPCs can use simplified waypoint-to-waypoint movement without full steering — this is one of the animation-throttling techniques required in `03_TECHNICAL_ARCHITECTURE.md` §5.
- Crowd variation: background students sharing a rig should vary walk speed and start-offset slightly so a hallway doesn't read as clones in lockstep (ties to the "no snapping / no robotic crowds" rule in GDD §9).

## 4. Dialogue & Context-Awareness

- Dialogue selection reads from `NPCProfile.memories[]` and `relationships` to pick context-appropriate lines (e.g., an NPC who witnessed the player cheat on a Math exam should have a different greeting than one who didn't).
- Keep `memories` entries as short structured tags (see format note in `04_CHARACTER_BIBLE.md` §4) so dialogue logic is simple pattern matching, not natural-language parsing.
- Relationship score changes must be triggered by named gameplay events (a specific mission flag, a specific interaction), never silently incremented by unrelated systems — this keeps relationship bugs debuggable.

## 5. QA Checklist for Any New NPC Behaviour

- [ ] Does the NPC have a valid `schedule[]` that resolves to a real location at every hour of the game clock (no gaps)?
- [ ] Does interrupting the schedule (combat, mission, player interaction) resume cleanly afterward?
- [ ] Are relationship changes tied to named events, not incidental ticks?
- [ ] Does the NPC fall back to an idle loop gracefully if no higher-priority branch applies?
- [ ] For background NPCs: confirmed no literal mesh/animation clone artifacts at crowd density (ties to Character Bible §2 clipping check).
