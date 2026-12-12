# Build status

**2026-12-11 · Stage 6.5 immersive gameplay ready for review**

## Virtual Campus integration

- Integrated the 3D campus from `ankitvns9044-alt/codyssey` at `62cac8c`, including the district interiors, plaza waterfall, wayfinding, seating, editable boards, updated mentor model and in-world Reverse Classroom. The model is the asset supplied by that GitHub revision.
- Kept the existing avatar picker, station controls and dashboard return. The campus station links use the site's existing lessons, labs and arena panels. Adjusted two signposts to clear the walking routes.
- The production build and 20 unit tests passed. Chrome with software WebGL verified entry from the dashboard, avatar selection, classroom entry, editing the board, returning to the campus and dashboard, and serving the mentor model. The mentor transcription route passed with a mocked speech provider. Hardware frame rates and live speech were outside this check.

## Brand and dashboard

- Added a shared transparent 3D mark to the landing navigation, login, footer, certificate preview, dashboard, campus HUD and AI Classroom, plus a favicon. Refined the landing hero and program cards, and refreshed the dashboard overview, navigation and light and dark surfaces.
- The built-in image tool used the supplied artwork with the direction to isolate the existing four-panel emblem on transparent alpha, preserve its charcoal frame, angled opening, colors and bevels, and improve small-icon clarity without decoration. The web exports are in `apps/web/public/brand`.

## AI Classroom

- Integrated the supplied classroom as `/ai-classroom` with a dashboard entry, animated left-side illustration, course maps, video lessons, transcript and notes tools, assessments, and mastery history. The campus-based classroom keeps its existing destination. The local service runs on port 8000 and uses demo mode without provider keys.
- The production build and both isolated backend tests passed. Chrome verified the landing page, dashboard dark theme, classroom navigation, left-hand illustration and live topic preview at 1280 px and 390 px. The campus HUD logo loaded successfully. Vite reports large chunks, including lazy-loaded diagram and editor assets.
- Backend tests use a temporary database. The supplied archive's classroom database was restored after the original test fixture reset the default database, and every row was verified against the archive.

## Landing page research

- Added four linked research cards immediately before the airplane journey. The cards deal into a pinned grid on tall desktop viewports and rise into the normal reading order on smaller screens. The cards use shorter travel, softer scroll easing and a more compact grid. Reduced-motion mode shows the content immediately.
- TypeScript and targeted lint passed. Chrome verified card order, staggered entry, pinning, viewport fit, source-link focus and the static reduced-motion layout at desktop and mobile viewport sizes.

## Analytics dashboard

- Recreated the supplied six-stage 3D learning journey with selectable wedges. The stages describe the curriculum. A separate 3D graph shows cumulative debugging solve rates, and the Analytics skyline uses recent recorded attempts over the last 84 days.
- TypeScript and chart-specific lint passed. Chrome with SwiftShader passed interaction and layout checks at 1280 px and 390 px with a mocked debugging response. Physical-device frame rates were not measured. The existing dashboard loading effect still triggers the hook lint rule.

## Stage 6.5 immersive gameplay

- Replaced the high orthographic walking camera with first-person perspective. Click to capture the mouse, drag when capture is unavailable, or look by dragging the right side on touch. The map and inspection views are separate from normal exploration. The third-person camera reuses the same input and player transform.
- Added fixed-step kinematic walking, sprint, crouch, gravity, jump, stair stepping, slope checks, world and water limits, bridge grounding, wall sliding and safe recovery. Collision reuses the authored terrain and static scene profiles. It uses a humanoid footprint plus overhead clearance. It does not use Rapier rigid bodies.
- Added a centred interaction ray with scene obstruction checks during free look. Direct navigation preserves proximity interaction. Maps, menus, NPC dialogue and learning activities pause movement and release mouse capture. The lab retains its last result and hint history while navigating the world in the same browser tab.
- Added a procedural sky and visible indoor steps and beams. The avatar uses an authored stride fallback in third person. Full mesh collision, additional animation clips, spatial audio, dynamic props, and representative physical-device measurements remain open.

[Gameplay architecture](GAMEPLAY_ARCHITECTURE.md) · [Physics](PHYSICS_SYSTEM.md) · [Camera](CAMERA_SYSTEM.md) · [Controls](CONTROL_SPECIFICATION.md)

### Stage 6.5 verification

- Strict type checking, lint and the production build passed. Vitest passed 14 checks and Python passed 12. Chromium passed 13 browser scenarios spanning pointer lock, touch look, map return, camera switching, district entry and return, the quest, classroom, Monaco, saved drafts and server-side lab evaluation.
- A 60-interval sample in Chrome 158 on Windows at 1440 × 900, Balanced quality and SwiftShader software rendering measured 175.7 ms median and 187.9 ms p95. This is a software-only desktop sample. No hardware desktop or physical-phone FPS target was verified. The build still flags the lazy 3D and Monaco chunks.
- The eye-level walkthrough uses the live game canvas and includes bridge movement, a stair climb and an educational room. It is a canvas-only recording. The tests cover the configured collision samples. Final-model clearances, every browser's pointer lock behavior and full landscape mobile ergonomics remain open.

[Torii](evidence/stage-65-torii.png) · [Through the gate](evidence/stage-65-through-gate.png) · [Temple](evidence/stage-65-temple.png) · [Knowledge Core](evidence/stage-65-knowledge-core.png) · [West bridge](evidence/stage-65-west-bridge.png) · [East bridge](evidence/stage-65-east-bridge.png) · [River](evidence/stage-65-river.png) · [Dojo](evidence/stage-65-dojo.png) · [Workshop entry](evidence/stage-65-workshop-entry.png) · [Classroom](evidence/stage-65-classroom.png) · [NPC](evidence/stage-65-npc.png) · [Stairs](evidence/stage-65-stairs.png) · [Third person](evidence/stage-65-shoulder.png) · [Touch](evidence/stage-65-touch.png) · [Activity](evidence/stage-65-activity.png) · [Gameplay recording](evidence/stage-65-walkthrough.webm)

## Python lists, indexing and iteration

- The Knowledge Temple now serves a versioned Python curriculum with list inspection, stepping and playback, knowledge checks and adaptive feedback. The Workshop uses locally bundled Monaco 0.53.0 with a plain-text option and saved drafts. The initial example produces four printed lines followed by an actual evaluator `IndexError`.
- The loopback FastAPI service interprets bounded list-lesson operations from Python AST nodes. It limits source size, AST size, step count, integer magnitude, output and request rate. Arbitrary Python execution remains disabled because a reviewed execution sandbox is unavailable. The API evaluates the public example and private fixtures deterministically and returns only a private-test aggregate. Local SQLite stores attempt summaries and progress by lesson version.
- Hint tiers are derived from bounded structural and runtime evidence and capped per attempt. The optional Responses API adapter selects a reviewed teaching card from curated choices. The local preview uses rule-based coaching. The mocked contract and fallback passed tests. No live provider request was made.
- Stage 5 baseline passed nine browser scenarios before edits. During Stage 6, all nine campus scenarios passed again. Final desktop and touch-emulated learning scenarios passed after fixing the fallback editor label. The production build, strict type check, lint, 10 frontend unit tests and 12 Python tests passed. The live localhost proxy returned the curriculum through port 5180.
- Vite still warns about large chunks. Monaco is lazy-loaded, with a 642 kB gzip editor chunk and a separate worker. Physical-device timing and an authenticated deployment with PostgreSQL were outside local verification.

[Classroom](evidence/stage-6-classroom.png) · [Monaco and hint](evidence/stage-6-monaco.png) · [Submitted lab](evidence/stage-6-lab.png) · [Touch lab](evidence/stage-6-mobile-lab.png)

## Interactive campus

- The original articulated avatar walks toward the south gate on first load. Manual input takes over immediately. Reduced motion starts the player in place.
- District entry uses proximity, E or a touch button, and a lazy room import. Failed imports leave the avatar on campus. Entering stores the exterior location for the return. Rooms share modular timber and lantern geometry, with district-specific stations.
- Hikari, Sensei, Kaito, Sora and Ren reuse the original avatar geometry. Their HTML dialogue and activity shells are scripted. The seven-step Journey of Knowledge persists locally. The minimap shows the player, current interior and objective cues.
- The character and room kit are project-authored. No external geometry, textures, audio or named animation clips were imported. Final exterior and interior art, NPC animation states, optional audio, recording, and physical-device and memory profiling remain pending. The route controller and interiors use simplified collision boundaries.

Type checking, lint, production build, 10 unit tests and 9 Chromium browser scenarios passed. Browser checks covered the full exploration quest and reload, entry and return for all four districts, room-load failure, keyboard and touch navigation, and touch-emulated activity dismissal after typing. One development localhost run reached the avatar view in 3.81 s in Chrome with software WebGL. The shared 3D chunk is about 243 kB gzip and retains Vite's chunk-size warning.

[Avatar entry](evidence/stage-5-avatar-entry.png) · [Temple](evidence/stage-5-learn.png) · [Workshop](evidence/stage-5-practice.png) · [Dojo](evidence/stage-5-teach.png) · [Arena](evidence/stage-5-compete.png) · [Mobile room](evidence/stage-5-mobile-interior.png) · [Mobile activity](evidence/stage-5-mobile-activity.png)

The Stage 0 baseline at [`dd513f7` on `main`](https://github.com/anubhab-cloud/codeserry/tree/dd513f7454e2986d3d24ca65c10ff50387d458ed) contained 16 tracked documentation files. The Stage 2 work started from a clean Stage 1 checkout at `708fbec`. The campus uses original procedural greyboxes. The separately referenced pitch deck remains outside the checkout.

| Item | Status | Evidence |
|---|---|---|
| Repository and asset audit | Complete | All tracked files reviewed. [Asset register](ASSET_REGISTER.csv) records five external candidates and 18 missing deliverables. |
| Campus theme and placement | Greybox ready for review | [Campus design and placement changes](CAMPUS_DESIGN.md#stage-2-placement-for-review). |
| App scaffold and rendering foundation | Complete | [Frontend structure and run commands](../README.md#frontend-structure), [desktop capture](evidence/stage-1-desktop.png) and [mobile capture](evidence/stage-1-mobile.png). |
| Campus blockout | Complete | [Stage 2 captures and verification](#stage-2-verification). |
| Gameplay | Prototype ready for review | Walking mode, keyboard and touch controls, collision surfaces, entry proximity and direct district navigation. |
| Backend, AI, runner tests and deployment | Not started | [Architecture](../ARCHITECTURE.md), [roadmap](ROADMAP.md) and [test plan](TEST_PLAN.md). |

## Stage 1 implementation

- Strict Vite SPA in `apps/web/`. Locked runtime versions are React and React DOM 19.3.1, Three.js 0.187.0, R3F 9.8.2, Drei 10.7.9, Zustand 5.1.0 and Lucide React 1.89.0. Tooling uses Vite 8.4.2, TypeScript 6.0.3, ESLint 10.16.0, Vitest 5.1.2 and Playwright 1.66.0. Checked npm engines and peer ranges before installation and kept strict peer checking on. TypeScript 6 fits the TypeScript ESLint range. [Package manifest](../apps/web/package.json) · [R3F version guidance](https://r3f.docs.pmnd.rs/getting-started/installation)
- The typed campus config owns the 120 × 120 footprint, spawn, district definitions, reserves for asset bounds, arrival and interaction points, and pathway graph. Building forward is +Z before placement rotation. The player module exposes the spawn transform, and the camera and minimap read campus configuration through their own modules.
- Demand-rendered WebGL 2 viewport with a temporary ground plane and grid, aspect-aware orthographic camera, lighting and bounded shadows. The DOM minimap and native camera selector share state with the canvas. They focus the camera on district locations without moving a character. Loading and failure states are rendered outside the scene so they remain available when the renderer fails.
- Low, Balanced and High presets set pixel ratio, shadow resolution, antialiasing, optional fog and model texture variant preferences. System reduced motion is respected across presets. The current scene is static and uses no textures. Changing antialiasing recreates the WebGL context because it is a context option.
- Licensed GLB/glTF pipeline with local variant selection, cloned scenes and skeletons, and loading and missing-model fallbacks. All manifest entries are pending. Exact provenance and redistribution evidence are required before adding runtime files. [Asset pipeline guide](../apps/web/ASSETS.md)
- Evaluated React Three Rapier 2.2.0. Its published peers accept React 19, Fiber ^9.0.4 and Three.js ≥0.159.0. Stage 3 can compare its WASM startup cost and capsule behavior with simple colliders after reviewing actual bridge and landmark geometry. Rapier remains deferred. [Rapier project documentation](https://github.com/pmndrs/react-three-rapier)

### Stage 1 verification

| Check | Result |
|---|---|
| `npm ci` | Passed with the lockfile on Node 26.13.1 and npm 11.20.0. The npm audit returned zero findings during installation. |
| `npm run dev` | Vite started and reported the local development URL. |
| `npm run typecheck` and `npm run lint` | Passed with no diagnostics. |
| `npm test` | 4 passed. Covered route connectivity, coordinate bounds, camera targets, asset variants and graphics defaults. |
| `npm run build` | Passed. Vite reported the lazy 3D chunk at about 921 kB minified and 244 kB gzip, above its default 500 kB warning threshold. |
| `npm run test:e2e` | 3 passed against the production bundle in Chrome 158 on Windows with SwiftShader. Covered desktop WebGL, keyboard camera selection and changed canvas output, resizing from 1440 × 900 to 820 × 700, 390 × 844 touch emulation, reduced motion, low-preset antialiasing and keyboard recovery from unavailable WebGL. |
| Screenshots | [Desktop, 1440 × 900](evidence/stage-1-desktop.png) and [mobile emulation, 390 × 844](evidence/stage-1-mobile.png). Both show the rendered ground and grid. |
| CI | [Workflow configured](../.github/workflows/web.yml). Hosted execution remains pending. |

Remaining verification includes physical mobile and GPU performance, final camera clearance and actual model import. Stage 1 has no walkable route geometry, building models, avatar movement, collision or learning features. The 30 FPS mobile and 60 FPS desktop targets remain unmeasured.

## Stage 2 implementation

- The southern entrance has a recognizable vermilion Torii, courtyard, spawn and guide proxies, lanterns, vegetation markers and directional signposts. The initial camera includes the gate, Core and temple in desktop and portrait framing.
- The 10-unit circular Knowledge Plaza leads to all four districts. It has a raised pedestal, floating crystal prototype, garden spurs, benches and signs. The crystal has a dedicated scene mount for later progression and asset replacement.
- The temple has three tiered roofs, a raised platform, a graded entrance court, gold emblem and configured interaction and transition anchors. The workshop is broad and low with a teal terminal, the dojo has a deep porch and Zen garden, and the arena is an open octagon with an approach gap and scoreboard marker.
- The terrain follows a deterministic height profile. The northern river crosses the campus in a shallow channel, with two 4.4-unit bridges and separately defined deck grades. Mounds, gardens, skyline and reserves frame the paths. The map and inspection selector use the same route geometry and district data as the 3D scene.
- The existing WebGL recovery, graphics presets, reduced motion and local glTF pipeline were preserved. Districts and the Core use original greyboxes while manifest entries are pending. No external models, textures or dependencies were added.

### Stage 2 verification

- Before edits, Stage 1 passed `npm run typecheck`, `npm run lint`, `npm run build` and all four unit tests.
- After edits, strict type checking, lint and the production build passed. The unit suite has eight passing tests, including ribbon edge samples, bridge alignment and height, under-8% entrance grades, and spawn framing.
- Four Playwright scenarios passed in Chrome 158 on Windows with SwiftShader. They covered WebGL rendering, keyboard camera changes, responsive sizing, touch emulation, reduced motion, graphics settings, all seven plaza/bridge/district inspection views and WebGL recovery.
- Captures include [overview](evidence/stage-2-overview.png), [spawn](evidence/stage-2-spawn.png), [plaza](evidence/stage-2-plaza.png), [west bridge](evidence/stage-2-west-bridge.png), [east bridge](evidence/stage-2-east-bridge.png), [temple](evidence/stage-2-learn.png), [workshop](evidence/stage-2-practice.png), [dojo](evidence/stage-2-teach.png), [arena](evidence/stage-2-compete.png), [mobile spawn](evidence/stage-2-mobile.png) and [mobile overview](evidence/stage-2-mobile-map.png).
- The lazy 3D bundle is 1,015 kB minified and 272 kB gzip and retains Vite's chunk-size warning. One localhost development run reached the renderer-ready signal in 2.76 s at 1440 × 900 and 1.94 s at 390 × 844 in Chrome 158 with software WebGL. These are startup samples on the same machine. The scene renders on demand. Physical device FPS, actual traversal, camera collision and model-fit measurements remain pending.

### Stage 3 gameplay prototype

The existing map and scale were used as the baseline after the team asked to resolve the Stage 5 prerequisites. Walking mode uses a player proxy, keyboard and pointer joystick input, an orthographic follow camera, reset and a direct district selector with validated arrival points. The collision sampler uses the terrain profile, decks and district envelopes. It blocks the river, world edge, walls, Core and selected site props. The southeast plaza signpost moved clear of the garden route. Inspection mode remains available.

Unit checks sample every route centerline outside the Core footprint and test representative blocked surfaces. Browser checks exercise keyboard and touch-emulated movement, all four direct district arrivals, reset and the existing inspection views. Physical-device performance, full end-to-end walks for each route and camera occlusion around final geometry remain pending. Entrance prompts identify the nearby building. Interior transitions belong to Stage 5.

Type checking, lint and the production build passed. Vitest passed 10 checks, and Playwright passed 6 scenarios in Chrome with software WebGL. [Desktop walking](evidence/stage-3-walk.png) · [Touch emulation](evidence/stage-3-touch.png)

The next review gate is Stage 4 visual development and verification of the shared character rig, clips and runtime assets.

### Stage 5 prerequisite review at intake

At intake, the workspace contained the uncommitted Stage 2 greybox over Stage 1 commit `708fbec`. The advertised GitHub refs contained only `main` at `dd513f7`. No Stage 3 or Stage 4 baseline was found in the checkout or on those refs.

- Gameplay at intake supported camera inspection and configured entrance coordinates. The Stage 3 section above tracks the subsequent gameplay work.
- Art is pending. The architecture and character proxies are procedural. The runtime asset folders contain only directory markers, and the manifest has no ready models or verified animation clips. The asset register continues to record source candidates.
- The current greybox passed lint, strict type checking and the production build, with 8 unit tests and 4 Playwright tests passing. The browser suite covers inspection views and touch emulation. Walking, collisions, character animations and physical-device performance still need verification.
- Stage 5 still requires a verified gameplay and visual baseline. Stage 4 is the next roadmap step.

## Asset and component findings

| Campus use | Proposed reuse or acquisition |
|---|---|
| South arrival | Quaternius's low-poly Torii Gate is the first candidate. Match the vermilion palette and validate the opening against the path, player and camera. [Item listing](https://poly.pizza/m/7SyXZ62xR5) |
| Gardens and riverbanks | Test a small selection of rocks and foliage from Kenney Nature Kit. Source or author a consistent Sakura silhouette and bamboo module. Use one foliage style across the campus. [Pack listing](https://kenney.nl/assets/nature-kit) |
| Player, guide and AI student | Evaluate one Quaternius humanoid for shared proportions and rig. Check the bundled locomotion before evaluating the separate Universal Animation Library as a fallback. Export idle and walk in place so the controller owns movement. [Character pack](https://quaternius.com/packs/ultimatemodularcharacters.html) · [Animation pack](https://quaternius.itch.io/universal-animation-library) |
| Lighting | Start with warm directional light and ambient fill. Evaluate a low-resolution version of Poly Haven's Lonely Road Afternoon for environment lighting if profiling leaves room. [HDRI listing](https://polyhaven.com/a/lonely_road_afternoon) · [License](https://polyhaven.com/license) |
| Campus identity | Author the pagoda, timber workshop, dojo, open arena and Knowledge Core as a family. Build one bridge module for both crossings, one path system, and shared lanterns, signs and roof/timber details. |
| Code and UI | The checkout has no components to reuse. Use app-owned district configuration, a shared model wrapper and a shared entrance interaction. Evaluate Drei's `useGLTF` for loading, Radix Dialog for focus and Escape handling, and Lucide for HUD icons. [Drei](https://drei.docs.pmnd.rs/loaders/gltf-use-gltf) · [Radix](https://www.radix-ui.com/primitives/docs/components/dialog) · [Lucide](https://lucide.dev/guide/react) |

The five external listings publish CC0 at item or pack level. Candidate approval still requires matching the acquired file to its published source and included license. The register leaves local paths, hashes, measured bounds, scale, orientation and verified clip names blank. No asset files were downloaded. Visual fit, mesh and material complexity, pivots, texture sizes and animation compatibility remain untested.

## Proposed campus blockout

Keep the documented 120 × 120 unit baseline with X east, Y up and negative Z north. Use 1 unit ≈ 1 metre as a blockout assumption. Reserve 3–5 units for main paths, a 9–12 unit plaza radius and 12–20 units for initial landmark footprints. Refine these against model bounds and a player proxy.

| Destination | Centre (X, Z) | Route and entrance |
|---|---|---|
| Spawn and Torii | (0, 52) and (0, 43) | Straight north through the gate. Preserve the plaza sightline. |
| Knowledge Plaza | (0, 0) | Four district branches with clear circulation around the Core. |
| Learn · Knowledge Temple | (-32, -32) | West branch via bridge A near (-20, -18). Face the entrance toward the arriving path. |
| Practice · Innovation Workshop | (32, -32) | East branch via bridge B near (20, -18). Place the teal terminal beside the arrival. |
| Teach · Mentor Dojo | (-32, 26) | Southwest branch. Face inward and make the dojo entrance visible from the plaza. |
| Compete · Battle Arena | (32, 26) | Southeast branch. Keep an open approach to the entry and scoreboard. |

Keep the river near Z = -18. Set entrance and arrival anchors from model bounds and keep them outside walls, bridge ramps and collider edges. Keep foliage and signposts out of travel lanes and reserve the mountain skyline for the outer perimeter. Start the elevated follow camera at roughly 45° pitch downward and 45° yaw. Check the spawn framing, approach sightlines, bridge and doorway clearance, and portrait occlusion before fixing camera distance or zoom limits.

Use flat-shaded low-poly forms, shared matte timber and sandstone, and warm afternoon light. Distinguish landmarks by silhouette and sign text as well as accent color. Reserve gold for the temple, teal for the workshop, purple for the dojo, amber for the arena and cyan for the Core. Keep emissive details local to learning interactions. Review each candidate beside the same material swatches and from the intended camera height before committing to a visual family.

## Implementation plan after approval

| Stage | Scope and expected locations | Acceptance evidence |
|---|---|---|
| 1 · Foundation | Scaffold strict TypeScript, Vite, React, Three.js, R3F and Drei in the proposed `apps/web/` boundary. Verify compatible package versions, commit the lockfile and establish loading, error and accessible direct-navigation foundations. Define typed district and asset contracts in `src/world/config/` and `src/world/assets/`. | Clean install from lockfile, strict typecheck and production build. Exercise loading and error states. [R3F compatibility reference](https://r3f.docs.pmnd.rs/getting-started/installation) |
| 2 · Blockout | Create terrain, paths, plaza, river, both bridges and labelled landmark placeholders under `apps/web/src/world/`. Use deterministic placements and rough collider and player dimensions. | Capture spawn, plaza, bridge approaches and district entries, including mobile portrait. Trace all four paths and review footprint, sightlines and clearance. Obtain map and scale approval. |
| 3 · Gameplay | Implement shared keyboard and touch input, a delta-time movement controller, simple colliders, camera follow and occlusion handling, consistent entrance radii and spawn reset. Keep frame transforms outside React state. Evaluate Rapier only if collision needs warrant it. | Traverse all routes on keyboard and touch. Check bridge edges, blocked crossings, wall penetration, fall recovery, focus and blur behavior. |
| 4 · Art | Fit approved GLBs. Record original and runtime file evidence, including provenance, rights, hashes, bounds, ground pivot, Y-up orientation, materials, textures, rig and clips. Keep colliders separate. Instance repeated props, limit texture and shadow costs, and load and dispose district content as needed. | Compare the same Stage 2 views with final materials. Record device, browser, resolution, load time and frame time/FPS at spawn and the busiest district. Targets remain 30 FPS on representative mid-range mobile and 60 FPS desktop. |
| 5 · UI and interactions | Build HUD, minimap, entrance prompts, accessible direct district selection, reduced-motion settings and transitions under `src/ui/` and `src/world/interactions/`. | Verify WASD/arrows, E/tap, M, Escape and touch controls. Check keyboard and screen-reader access, focus behavior, paused movement while dialogs are open, reduced motion and return-position restoration. |

Stages 6–8 remain as defined in the [roadmap](ROADMAP.md). District IDs and routes should support that later work, with persisted progress owned by the server and execution isolated from the API.

## Stage 0 checks and approval

- Reviewed repository and checkout inventories and confirmed the absence of runtime files. Validated the CSV schema, unique IDs, source fields and empty file-specific metadata, and ran `git diff --check`.
- At the Stage 0 gate, the repository had no application build, runtime screenshots or measurements. Geometry, bridge slope, camera framing and style matching were left for blockout or asset inspection.
- The team approved the Neo-Japanese Knowledge Campus, a provisional 120 × 120 unit footprint, greybox-first development, custom district landmarks with selective CC0 reuse, a shared humanoid rig for player and NPCs, and desktop and mobile compatibility. Exact model choices, final scale and camera depend on the later checks.


## Production dashboard incident — 2026-12-12
- Scoped recovery patch for the dashboard matching the reported screenshot: independent request outcomes, route-specific errors, truthful connection state, outage navigation, recorded activity only, and reference production proxy/smoke checks.
- No EC2 changes or deployment verification were possible from this editing environment. Source checks and CI are pending; do not mark production recovery complete until public endpoint and browser checks pass. See [recovery guide](../deploy/README.md).
