# SCHOOLVERSE — School Blueprint

Governs the physical campus: layout, buildings, modular kit, and browser-safe physics/animation rules per element. This is the **source of truth** that 3D/level artists build against — if a building isn't on the master plan below, it doesn't get modeled yet.

## 1. Aerial Campus Master Plan (build this before any 3D)

Before placing a single 3D building, produce a top-down 2D blueprint containing:
- N/S/E/W orientation and campus boundary
- Main entrance & security gate
- Building footprints, roads, pedestrian paths, parking, emergency/service access
- Outdoor/sports areas, green spaces, secret underground access point
- A matching 2D top-down map asset for the in-game Map screen (`M` key, §8 of GDD)

**Deliverable format:** flat vector or raster top-down (e.g., Figma/Illustrator export, or a simple grid-paper sketch scanned in) saved to `docs/assets/campus-masterplan.png` and referenced by `public/data/` map metadata. Do not start Blender work until this exists and is approved — it is the cheapest point to fix circulation/scale mistakes.

## 2. Campus Locations (checklist)

1. Main entrance & security gate
2. Reception & administration block
3. Classrooms (incl. a named Mathematics classroom — first one needed for the Class 8 vertical slice)
4. Science laboratory
5. Computer laboratory
6. Library
7. Playground, cricket ground, basketball court, assembly ground
8. Canteen
9. Auditorium
10. Staff room
11. HOD offices
12. Principal's office
13. Corridors, staircases, rooftop, washrooms, medical room, storage rooms
14. Hidden underground facility (Multiverse Core origin — keep access gated/locked in early campaigns)

## 3. Modular Building Kit

**Reusable pieces (model once, reuse everywhere):** walls, floors, hinged/sliding doors, windows, stairs, railings, pillars, ceilings, desks, chairs, cupboards, boards, lights, fans, noticeboards, dustbins.

Treat this kit like a small design system: every piece should snap to a consistent grid unit (recommend 1 unit = 1 meter, wall segments in 1m or 0.5m increments) so buildings compose without manual fitting.

**Per-building definition template** (fill one of these per building before modeling):

```yaml
name: ""
purpose: ""
floors: 0
rooms: []
corridors: []
stairs: []
doorsAndEntrances: []
windows: []
lightingAndVentilation: ""
furnitureAndDecoration: []
interactiveObjects: []
npcUsage: ""          # which NPC schedules route through this building
accessibilityPaths: ""
```

**Classroom realism checklist** (every classroom needs all of these, class-specific decoration swaps per grade):
teacher desk · student desks/chairs · blackboard/smartboard · windows · ceiling fans · lights · clock · noticeboard · books/stationery · bags · dustbin · signage · class-specific decorations (e.g. 1st grade alphabet charts vs. 10th grade exam timetables).

## 4. Physics & Animation Priorities (browser-safe)

This table is the contract between level design and engineering — each row says *how much simulation this element is allowed to cost.*

| Element | Implementation | Library |
|---|---|---|
| Player movement | Real collision + gravity, capsule collider | Babylon `AnimationGroup` blending |
| Furniture | Static by default; physics **only** when an object is explicitly interactive (a chair you can push, not every chair) | `@babylonjs/havok`, fallback-safe |
| Clothing | Skeletal deformation or simple secondary motion — no cloth sim on background characters | — |
| Hair | Lightweight bone chain or spring simulation, capped bone count | — |
| Windows | Glass material + collision + an opening mechanism | `gsap` / `@tweenjs/tween.js` easing |
| Doors | Hinged or sliding animation with collision | `gsap` / `@tweenjs/tween.js` |
| NPCs | Behaviour trees + schedules; steering only where it visibly matters | `yuka` (optional) |
| NPC conversations | Context-based dialogue (see `04_CHARACTER_BIBLE.md` NPC schedule format) | — |
| Weather | Environment + lighting changes only — no per-droplet particle sim at distance | — |
| Distant characters | Reduced-rate animation updates, LOD swap | animation throttling (see `03_TECHNICAL_ARCHITECTURE.md` §5) |

**Rule of thumb for designers:** if a prop doesn't change state and nobody can touch it, it should have **zero** runtime cost beyond a static mesh + shared material. Reserve physics/animation budget for things players actually interact with.
