# SCHOOLVERSE — Game Design Document (GDD)

**Version:** 4.0 (Rebuilt from 64-page ChatGPT export + web animation stack, restructured for dev handoff)
**Tagline:** *Every class has a story. Every teacher has a secret. Every student has a power.*
**Platform:** Web browser, desktop-first (no install)
**Engine:** Babylon.js (WebGL baseline, optional WebGPU)
**Language:** TypeScript + Vite
**Status:** Pre-production — see `07_DEVELOPMENT_STATUS.md` for current state

---

## 1. Vision & Why Babylon.js

The project started as "a free realistic 3D game with no paid subscriptions," considered Google Antigravity, Godot 4, Blender, and Poly Haven. It landed on a **web-first** stack because the target distribution is "open a link, play" — no install, no app store, works on a school laptop:

- **Babylon.js** over Godot 4 → native browser WebGL/WebGPU, no export/build-template friction.
- **TypeScript + Vite** → fast dev loop, strict typing for a large data-driven game (10 class campaigns, dozens of NPCs, a power-fusion matrix).
- **Mixamo** → free humanoid animation library compatible with a Blender/MPFB pipeline.
- **Cloudflare Pages** → free static hosting with global CDN, fits a browser-only game perfectly.

This decision is final for v1. Revisit only if a concrete feature (e.g., large-scale multiplayer) proves Babylon.js insufficient.

## 2. Core Concept

**Genre:** Open-world 3D school simulator × action-adventure × RPG × supernatural comedy × social sim.
**Setting:** A large, realistic *fictional* Indian school campus.
**Premise:** The player creates a student, picks a class (1st–10th), explores a living school, builds friendships and rivalries, attends classes, uncovers secrets, and eventually challenges subject teachers, HODs, and the Principal — each hiding a supernatural "boss mode."

### 2.1 Design Pillars (non-negotiable; test every feature against these)
1. **A living school, not an empty map.** NPCs have schedules and go somewhere, not idle-loop in place.
2. **Every class is a different game.** Same engine, different pacing/tone per grade (see §4).
3. **NPCs remember.** Relationships and minor events persist across sessions (see `NPCProfile.memories` in `03_TECHNICAL_ARCHITECTURE.md`).
4. **Bosses fight with their subject.** A Math teacher's boss kit is built from geometry/equations, not generic "fire enemy #4."
5. **Powers combine.** Fusion is a core progression loop, not a gimmick (see §5).
6. **Indian school culture is the comedy engine**, not a reskin — jokes and powers should only work in this setting.
7. **Realistic look, browser-safe budget.** Every visual ambition in §7 is paired with a performance rule in `03_TECHNICAL_ARCHITECTURE.md` §5.

## 3. Character Creation

| Category | Fields |
|---|---|
| Identity | Name, Class (1st–10th), age (auto-ranged to class), gender presentation, personality traits |
| Appearance | Body type, height, skin tone, face shape, eyes, eyebrows, nose, mouth, hairstyle/color, facial details |
| Clothing | Shirt, trousers/skirt, shoes, socks, belt, tie, sweater/jacket, school badge |
| Accessories | Watch, glasses, bag, hair accessories, other permitted items |

Implementation note: appearance fields map directly to `StudentProfile.appearance` in the technical architecture doc — keep the two in sync whenever this list changes.

## 4. The 10 Class Campaigns

Same underlying systems (movement, dialogue, powers, saves); different content, pacing, and stakes per grade.

| Class | Campaign Name | Focus |
|---|---|---|
| 1st | First Day | Discover the school, campus exploration, intro activities |
| 2nd | Little Explorers | Friendships, exploration, simple challenges |
| 3rd | Mystery Club | Hidden locations, strange events, mysteries |
| 4th | School Adventures | Competitions, teamwork, mini-games |
| 5th | Junior Champions | Sports, competitions, friendship missions |
| 6th | Secret Laboratory | Experiments, science/tech, hidden info |
| 7th | Student Rivalries | Groups, friendships, rivalries, social challenges |
| **8th** | **Power Awakening** | **Discover the Multiverse Core, first powers, first teacher challenge — build this first (see `07_DEVELOPMENT_STATUS.md`)** |
| 9th | Department Wars | Advanced subject challenges, HOD investigations, fusions |
| 10th | Final Year | Uncover the Principal's secret, final boss |

Design rule: earlier classes (1st–5th) should be nearly combat-free — they teach movement, interaction, and dialogue. The power system switches on in 6th–7th (discovery/foreshadowing) and becomes core gameplay from 8th onward.

## 5. Multiverse Core & Power Fusion

**Concept:** A Ben-10-inspired device that stores "energy patterns" the player collects, equips, and combines.

**Categories:**
- **Elemental** — fire, ice, lightning, wind, water, earth
- **Physical** — strength, speed, defence, enhanced jump
- **Stealth** — invisibility, silent movement, disguise
- **Technology** — hacking, digital manipulation, energy barriers
- **Fantasy** — magic, energy attacks, illusions
- **Exploration** — double jump, gliding, climbing, environment interaction

**Sample fusions:**

| Combine | Result |
|---|---|
| Fire (Inferno) + Lightning (Volt) | Plasma Burst |
| Ice + Wind | Blizzard |
| Earth + Fire | Magma |
| Speed + Lightning | Thunder Dash |
| Stealth + Technology | Digital Phantom |
| Gravity + Strength | Gravity Smash |
| Water + Electricity | Electric Wave |

**Balance rules:**
- Every power has an energy cost and cooldown (fields exist on `PowerDefinition` in the technical doc — never hardcode costs in gameplay code).
- Fusions are **discovered**, not all available at game start — gate behind story beats per class campaign.
- Players can save favorite loadouts.
- Block invalid combinations and any loop that produces infinite energy regen (explicit QA checklist item in `07_DEVELOPMENT_STATUS.md`).

## 6. Indian School Humor Powers

Original abilities inspired by Indian school culture and internet humor — **no copyrighted meme names, images, or audio are to be used**; these are original interpretations only.

| Power | Effect |
|---|---|
| Last Bench Mode | Short stealth boost |
| Bro Logic | Confuses/distracts nearby opponents; brief invisibility or escape aid |
| Attendance Jugaad | Escape non-combat / restricted-area situations |
| Exam Panic | Temporary area distraction |
| Sigma Mode | Temporary confidence + speed boost |
| Meme Blast | Comic visual shockwave / knockback |
| Teacher Is Coming | Nearby student NPCs scatter |

## 7. Boss Hierarchy & Story

### 7.1 Subject Teachers (normal mode + boss mode)

| Subject | Boss Kit | Signature Move |
|---|---|---|
| Mathematics | Geometry manipulation, equation traps, number projectiles, geometric barriers | *Infinite Equation* |
| Science | Electricity, gravity, chemical energy | *Quantum Shock* |
| English | Sound waves, word spells, language puzzles | *Word Storm* |
| History | Ancient warriors, historical illusions, time challenges | *Time Echo* |
| Geography | Terrain manipulation, weather, earthquakes | *Earth Split* |
| Computer | Digital worlds, glitches, cybersecurity puzzles | *System Override* |
| Physical Education | Speed, strength, athletic combat | *Champion Rush* |
| Art | Paint manipulation, visual illusions, animated artwork | *Living Canvas* |

Every boss kit must map to a `BossDefinition` entry (see technical doc) with `phases[]` — no boss ships with a single-phase flat health bar; use phase thresholds to introduce new attack patterns.

### 7.2 HODs
Multi-stage bosses combining their department's teacher abilities. Unique models, outfits, offices, and arenas.

### 7.3 Principal (final boss)
Controls the school's energy system, summons teacher abilities, alters the arena, can suppress player powers mid-fight, multiple phases, reveals the Multiverse Core's origin.

### 7.4 Academics vs. Combat
Internal marks (quizzes, assignments, subject missions, evaluations) are tracked **separately** from combat strength/power stats — a player can be strong and failing, or academically excellent and combat-weak. Never let one system silently buff the other without an explicit design decision.

### 7.5 Missions
- **Main missions** — campaign critical path per class.
- **Side missions** — optional, relationship/lore-driven.
- **Daily activities** — recurring, e.g. *The Missing Laboratory Notebook* investigative clue chain.

## 8. UI & Controls

**Screens:** Main menu, character creation, class selection, gameplay HUD, school map, inventory, Multiverse Core, power fusion lab, mission journal, relationships, academic records, settings (Low/Medium/High/Ultra — Ultra is opt-in, never default), pause, credits.

**Default controls (remappable):**

| Key | Action |
|---|---|
| `WASD` | Move |
| `Shift` | Run |
| `Space` | Jump |
| `Mouse` | Camera |
| `V` | Switch 1st / 3rd person |
| `E` | Interact |
| `F` | Attack / special |
| `Q` | Power selection |
| `M` | Map |
| `Tab` | Character menu |
| `Esc` | Pause |

## 9. Making It Feel Smooth (design-level requirements, not just tech)

These are gameplay *feel* requirements the animation stack (detailed in `03_TECHNICAL_ARCHITECTURE.md` and `06_ASSET_PIPELINE_PROMPTS.md`) exists to deliver. A designer should be able to check a feature against this list:

- **No snapping.** Every state transition (idle→walk, walk→run, standing→sitting, power activation) must cross-fade, never hard-cut. Target blend time: 0.1–0.25s for locomotion, 0.2–0.4s for combat/power states.
- **Readable boss telegraphs.** Every boss attack has a wind-up (0.4s minimum) with a camera/VFX tell before the hit — this is a design requirement, not an animation nice-to-have, because it's how the player learns the fight.
- **Weighted camera.** Camera shake, FOV punch, and follow-lag use eased tweens (`gsap`/`tween.js`), never linear motion — linear camera motion reads as broken, not smooth.
- **NPC crowds don't look robotic.** Background students use shared rigs with procedural variation in walk speed/timing (via `yuka` steering, see technical doc) so a hallway doesn't look like clones marching in lockstep.
- **Performance is part of "smooth."** A 60fps game with simple animation beats a 30fps game with fancy animation. Every visual feature in this document is gated by the optimization rules in `03_TECHNICAL_ARCHITECTURE.md` §5.
