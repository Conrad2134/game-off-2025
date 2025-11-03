# Tasks: Ocean Navigation Mini-Game

**Feature Branch**: `002-ocean-navigation`  
**Input**: Design documents from `/specs/002-ocean-navigation/`  
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4, US5)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure for ocean navigation mini-game

- [ ] T001 Create `src/data/minigames.json` with oceanNavigation configuration per data-model.md
- [ ] T002 [P] Add ocean navigation asset references to `src/data/assets.json` (hazard and collectible sprites, audio)
- [ ] T003 [P] Create placeholder assets in `public/assets/sprites/hazards/` (rock.png, wave.png, storm.png)
- [ ] T004 [P] Create placeholder assets in `public/assets/sprites/collectibles/` (seashell.png, wood.png)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T005 Create type definitions in `src/types/game.d.ts` for OceanNavigation namespace (Session, RaftState, Hazard, Collectible, DifficultyParams, ShellCollection)
- [ ] T006 [P] Create `src/utils/storage.ts` with LocalStorage wrapper for shell persistence
- [ ] T007 [P] Create `src/utils/object-pool.ts` with generic object pooling utility (if needed beyond Phaser Groups)
- [ ] T008 Enhance `src/entities/raft.ts` with health system (health, maxHealth, isInvulnerable, invulnerabilityTimer, collision bounds)
- [ ] T009 [P] Create base `src/entities/hazard.ts` class with common hazard properties and methods
- [ ] T010 [P] Create base `src/entities/collectible.ts` class with common collectible properties and methods
- [ ] T011 Create `src/systems/difficulty-scaler.ts` implementing difficulty calculation algorithm from research.md
- [ ] T012 [P] Create `src/components/navigation-hud.ts` for UI overlay (health, shells, progress display)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Navigate Ocean Waters (Priority: P1) 🎯 MVP

**Goal**: Enable player to steer raft through auto-scrolling ocean and reach destination

**Independent Test**: Launch mini-game, use controls to steer raft vertically while viewport auto-scrolls rightward, reach destination after ~90 seconds

### Implementation for User Story 1

- [ ] T013 Create `src/scenes/ocean-navigation-scene.ts` with basic scene structure (constructor, init, preload, create methods)
- [ ] T014 [US1] Implement scene `init()` method to store fromScene reference and initialize session parameters
- [ ] T015 [US1] Implement scene `preload()` method to load all assets with error handling and fallbacks
- [ ] T016 [US1] Implement scene `create()` method to setup ocean background, instantiate raft with vertical controls
- [ ] T017 [US1] Implement auto-scrolling logic in scene `update()` method (object movement left, scroll speed calculation)
- [ ] T018 [US1] Add session timer and distance tracking in scene `update()` method
- [ ] T019 [US1] Implement vertical raft controls (arrow keys, WASD) with bounds checking
- [ ] T020 [US1] Implement `completeSession(success, reason)` method for session end handling
- [ ] T021 [US1] Add success condition check in `update()` (elapsedTime >= targetDuration triggers destination-reached)
- [ ] T022 [US1] Create completion screen UI with return to hub / retry options
- [ ] T023 [US1] Implement `retrySession()` method to reset game state
- [ ] T024 [US1] Implement `exitToHub()` method to return to previous scene
- [ ] T025 [US1] Add NavigationHUD to scene to display progress indicator
- [ ] T026 [US1] Test full navigation flow: start → steer → reach destination → see completion screen

**Checkpoint**: At this point, User Story 1 should be fully functional - player can navigate through ocean and complete the journey

---

## Phase 4: User Story 2 - Avoid Ocean Hazards (Priority: P2)

**Goal**: Add dangerous obstacles (rocks, waves, storms) with collision detection and health system

**Independent Test**: Spawn hazards in ocean, verify collision detection works, verify health decreases on hit, verify failure at 0 health

### Implementation for User Story 2

- [ ] T027 [P] [US2] Create `src/entities/rock.ts` extending Hazard with rock-specific properties from data-model.md
- [ ] T028 [P] [US2] Create `src/entities/wave.ts` extending Hazard with wave-specific properties (pushForce) from data-model.md
- [ ] T029 [P] [US2] Create `src/entities/storm.ts` extending Hazard with storm-specific properties (duration, intensityMultiplier) from data-model.md
- [ ] T030 [US2] Create `src/systems/procedural-spawner.ts` implementing chunked spawning algorithm from research.md
- [ ] T031 [US2] Implement `ProceduralSpawner.update()` method with chunk boundary detection and spawn triggering
- [ ] T032 [US2] Implement `ProceduralSpawner.spawnChunk()` method with lane-based spawning and spatial grid collision checking
- [ ] T033 [US2] Implement `ProceduralSpawner.canSpawnAt()` method with cooldown, spacing, and bounds validation
- [ ] T034 [US2] Implement `ProceduralSpawner.spawnObject()` method to get objects from pools and configure them
- [ ] T035 [US2] Implement `ProceduralSpawner.despawnOffscreen()` method to clean up objects off left edge
- [ ] T036 [US2] Create `src/systems/collision-detector.ts` implementing Arcade Physics collision handling from collision-system.md
- [ ] T037 [US2] Implement `CollisionDetector.initialize()` method to register overlap callbacks for all hazard types
- [ ] T038 [US2] Implement `CollisionDetector.handleRockCollision()` method with damage, invulnerability, visual/audio feedback
- [ ] T039 [US2] Implement `CollisionDetector.handleWaveCollision()` method with damage and vertical push force
- [ ] T040 [US2] Implement `CollisionDetector.handleStormCollision()` method with damage and area effect visual
- [ ] T041 [US2] Implement `CollisionDetector.update()` method to manage invulnerability timer and flashing effect
- [ ] T042 [US2] Integrate ProceduralSpawner into OceanNavigationScene create/update methods
- [ ] T043 [US2] Integrate CollisionDetector into OceanNavigationScene create/update methods
- [ ] T044 [US2] Create Phaser physics groups for rocks, waves, storms in scene `create()` method
- [ ] T045 [US2] Add health display to NavigationHUD component
- [ ] T046 [US2] Implement failure condition check in scene (raft.health <= 0 triggers raft-destroyed)
- [ ] T047 [US2] Add damage counter tracking to session state
- [ ] T048 [US2] Create failure screen UI with retry / return to hub options
- [ ] T049 [US2] Wire DifficultyScaler into scene update loop to provide difficulty params to spawner
- [ ] T050 [US2] Test hazard spawning with difficulty scaling (verify rocks appear from start, waves at 30%, storms at 60%)
- [ ] T051 [US2] Test collision detection for all hazard types with proper damage and feedback
- [ ] T052 [US2] Test invulnerability system (500ms no damage after hit with visual flash)
- [ ] T053 [US2] Test failure flow: take 3 hits → see failure screen → retry works correctly

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - full navigation with hazard avoidance gameplay

---

## Phase 5: User Story 3 - Collect Seashells (Priority: P2)

**Goal**: Add collectible seashells that increment counter and persist on success

**Independent Test**: Spawn seashells, collect them by steering near, verify counter increases, complete session successfully, verify shells saved to LocalStorage

### Implementation for User Story 3

- [ ] T054 [P] [US3] Create `src/entities/seashell.ts` as specific Collectible type with seashell properties from data-model.md
- [ ] T055 [US3] Add seashell spawning logic to `ProceduralSpawner.spawnChunk()` based on collectible ratio
- [ ] T056 [US3] Implement weighted random selection for collectible types in ProceduralSpawner
- [ ] T057 [US3] Implement `CollisionDetector.handleSeashellCollection()` method with counter increment and visual/audio feedback
- [ ] T058 [US3] Register seashell collection overlap callback in `CollisionDetector.initialize()`
- [ ] T059 [US3] Create Phaser physics group for seashells in scene `create()` method
- [ ] T060 [US3] Add shell counter display to NavigationHUD component
- [ ] T061 [US3] Implement shell persistence in `completeSession()` method (save to LocalStorage via StorageUtil on success only)
- [ ] T062 [US3] Add session shell count display to completion screen UI
- [ ] T063 [US3] Implement collection animation (tween collectible to UI counter) in handleSeashellCollection
- [ ] T064 [US3] Test seashell spawning throughout session with proper distribution
- [ ] T065 [US3] Test seashell collection mechanics (touch to collect, counter updates, animation plays)
- [ ] T066 [US3] Test persistence: complete successfully → check LocalStorage for saved shells
- [ ] T067 [US3] Test failure case: collect shells → fail session → verify shells NOT saved to LocalStorage

**Checkpoint**: At this point, User Stories 1, 2, AND 3 work independently - full navigation with hazards and shell collection

---

## Phase 6: User Story 4 - Collect Wood for Repairs (Priority: P2)

**Goal**: Add collectible wood pieces that restore 1 health point (if not at max)

**Independent Test**: Take damage from hazard, collect wood piece, verify health restored by 1, verify collection fails gracefully at max health

### Implementation for User Story 4

- [ ] T068 [P] [US4] Create `src/entities/wood.ts` as specific Collectible type with wood properties from data-model.md
- [ ] T069 [US4] Add wood spawning logic to `ProceduralSpawner.spawnChunk()` with unlock at 30% progress milestone
- [ ] T070 [US4] Implement `CollisionDetector.handleWoodCollection()` method with health restoration and max health check
- [ ] T071 [US4] Register wood collection overlap callback in `CollisionDetector.initialize()`
- [ ] T072 [US4] Create Phaser physics group for wood in scene `create()` method
- [ ] T073 [US4] Add wood collected counter to session state tracking
- [ ] T074 [US4] Implement heal visual effects (green flash, sparkle particles) in CollisionDetector
- [ ] T075 [US4] Add heal audio effect trigger in handleWoodCollection
- [ ] T076 [US4] Test wood spawning after 30% progress milestone
- [ ] T077 [US4] Test wood collection with healing: damaged raft → collect wood → health +1
- [ ] T078 [US4] Test wood collection at max health: verify collection fails gracefully (no effect or message shown)
- [ ] T079 [US4] Test strategic gameplay: take damage → find wood → heal → continue journey

**Checkpoint**: All user stories 1-4 should now be independently functional - complete navigation gameplay with recovery mechanic

---

## Phase 7: User Story 5 - View Progress During Navigation (Priority: P3)

**Goal**: Display current progress including distance/time remaining, shells collected, and raft health

**Independent Test**: Play through mini-game, verify all UI indicators update correctly and provide useful information

### Implementation for User Story 5

- [ ] T080 [P] [US5] Add progress bar to NavigationHUD component showing distance traveled / total distance
- [ ] T081 [P] [US5] Add time remaining display to NavigationHUD component (targetDuration - elapsedTime)
- [ ] T082 [P] [US5] Add current session shell count display to NavigationHUD component (already added in US3, enhance if needed)
- [ ] T083 [P] [US5] Add health indicator with visual representation (hearts, bar, or 3/3 text) to NavigationHUD component
- [ ] T084 [US5] Wire all HUD displays to update every frame in scene update method
- [ ] T085 [US5] Add smooth transitions/animations for HUD updates (shell collection, damage taken)
- [ ] T086 [US5] Position HUD elements for optimal visibility (top corners, semi-transparent backgrounds)
- [ ] T087 [US5] Test progress bar accuracy: verify it reaches 100% at session completion
- [ ] T088 [US5] Test time remaining display: verify countdown accuracy and format (MM:SS)
- [ ] T089 [US5] Test health indicator updates on damage and healing
- [ ] T090 [US5] Test shell counter updates on collection with animation

**Checkpoint**: All user stories 1-5 should now be complete - full-featured ocean navigation mini-game with comprehensive feedback

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and overall quality

- [ ] T091 [P] Add audio effects for all interactions (collision-rock, collision-wave, collision-storm, collect-shell, collect-wood, heal)
- [ ] T092 [P] Add background music for navigation session (looping ocean ambience)
- [ ] T093 [P] Add particle effects for collisions (impact particles, damage indicators)
- [ ] T094 [P] Add particle effects for collections (sparkles, shell glint)
- [ ] T095 Add screen shake effect on hazard collision using camera trauma
- [ ] T096 Implement storm visual overlay effect (reduced visibility, dark overlay)
- [ ] T097 [P] Add floating/bobbing animation to collectibles (seashells, wood)
- [ ] T098 [P] Add wave animation to wave hazards (sine wave movement)
- [ ] T099 Optimize object pooling: verify pool sizes sufficient for max spawn rates (15 rocks, 10 waves, 5 storms, 20 seashells, 10 wood)
- [ ] T100 Performance testing: verify 60 FPS maintained throughout session with 50-100 active objects
- [ ] T101 Performance testing: verify collision detection <100ms response time
- [ ] T102 Add FPS counter for development builds (toggle with F key)
- [ ] T103 Add debug visualization for collision bounds (toggle with D key)
- [ ] T104 [P] Add error handling for LocalStorage failures with user-friendly warning message
- [ ] T105 [P] Add error handling for asset loading failures with placeholder graphics/silent audio
- [ ] T106 Test browser compatibility: Chrome, Firefox, Safari (WebGL/Canvas rendering)
- [ ] T107 Test edge cases: rapid collisions, off-screen boundaries, unwinnable scenarios prevention
- [ ] T108 Code cleanup: remove debug logs, unused imports, commented code
- [ ] T109 Update `specs/002-ocean-navigation/quickstart.md` with any changes from implementation
- [ ] T110 Run through quickstart.md validation: verify all testing scenarios work correctly
- [ ] T111 Create integration with previous scene (add "Set Sail" button or auto-launch trigger from island hub)
- [ ] T112 Test complete game flow: start game → hub → launch mini-game → complete → return to hub with saved shells

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-7)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (US1 → US2 → US3 → US4 → US5)
  - Note: US3 and US4 both depend on collision system from US2
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 3 (P2)**: Depends on User Story 2 (needs ProceduralSpawner and CollisionDetector systems)
- **User Story 4 (P2)**: Depends on User Story 2 (needs ProceduralSpawner and CollisionDetector systems)
- **User Story 5 (P3)**: Can start after Foundational (Phase 2) - No dependencies on other stories (HUD component is independent)

### Within Each User Story

**US1 (Navigate Ocean Waters):**
- Scene structure → init/preload/create → auto-scrolling logic → controls → session completion logic

**US2 (Avoid Ocean Hazards):**
- Hazard entities (T027-T029) can be parallel
- ProceduralSpawner (T030-T035) sequential
- CollisionDetector (T036-T041) sequential
- Scene integration (T042-T049) after both systems complete
- Testing (T050-T053) after all implementation

**US3 (Collect Seashells):**
- Seashell entity → spawner integration → collision integration → HUD integration → persistence → testing

**US4 (Collect Wood):**
- Wood entity → spawner integration → collision integration → heal effects → testing
- Can run in parallel with US3 (different collectible type)

**US5 (View Progress):**
- All HUD components (T080-T083) can be parallel
- Wire HUD → test HUD

### Parallel Opportunities

**Phase 1 (Setup):**
- All tasks (T001-T004) can run in parallel - different files, no dependencies

**Phase 2 (Foundational):**
- T006 (storage.ts), T007 (object-pool.ts), T009 (hazard.ts), T010 (collectible.ts), T012 (navigation-hud.ts) can all run in parallel
- T005 (types), T008 (raft enhancement), T011 (difficulty-scaler) should complete before others start (types used by all)

**Phase 3 (US1):**
- Most tasks are sequential (scene lifecycle)
- No parallel opportunities within US1

**Phase 4 (US2):**
- Hazard entities (T027-T029) can run in parallel
- ProceduralSpawner and CollisionDetector can be built in parallel (T030-T041)
- Scene integration tasks (T042-T044) can run in parallel

**Phase 5 (US3) and Phase 6 (US4):**
- These entire phases can run in parallel (different collectible types, different files)

**Phase 7 (US5):**
- HUD component tasks (T080-T083) can run in parallel

**Phase 8 (Polish):**
- Audio tasks (T091-T092), particle effects (T093-T094), error handling (T104-T105) can all run in parallel

---

## Parallel Example: User Story 2 (Hazards)

```bash
# Launch all hazard entities together:
Task T027: "Create src/entities/rock.ts extending Hazard"
Task T028: "Create src/entities/wave.ts extending Hazard"
Task T029: "Create src/entities/storm.ts extending Hazard"

# Then build systems in parallel:
Task T030-T035: "ProceduralSpawner system"
Task T036-T041: "CollisionDetector system"

# Then integrate into scene in parallel:
Task T042: "Integrate ProceduralSpawner into scene"
Task T043: "Integrate CollisionDetector into scene"
Task T044: "Create physics groups for hazards"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T004)
2. Complete Phase 2: Foundational (T005-T012) **CRITICAL**
3. Complete Phase 3: User Story 1 (T013-T026)
4. **STOP and VALIDATE**: Test basic navigation independently
5. Deploy/demo minimal viable gameplay (just steering to destination)

**MVP Delivers**: Player can navigate ocean waters and reach destination - core gameplay loop functional

### Incremental Delivery (Recommended)

1. **Foundation** (Setup + Foundational) → Ready to build features
2. **MVP Release** (+ US1) → Basic navigation works → Deploy/Demo
3. **Challenge Update** (+ US2) → Hazards add difficulty → Deploy/Demo
4. **Rewards Update** (+ US3 + US4) → Collection mechanics → Deploy/Demo
5. **Polish Update** (+ US5 + Phase 8) → Full featured game → Final Deploy

Each increment adds value without breaking previous functionality.

### Parallel Team Strategy

With multiple developers:

1. **All together**: Complete Setup + Foundational (critical path)
2. **Once Foundational done, split work:**
   - **Developer A**: User Story 1 (T013-T026)
   - **Developer B**: User Story 2 (T027-T053) - can start hazard entities immediately
   - **Developer C**: User Story 5 (T080-T090) - HUD component work
3. **After US2 completes:**
   - **Developer D**: User Story 3 (T054-T067)
   - **Developer E**: User Story 4 (T068-T079) - can run parallel with US3
4. **Final phase**: All developers work on Polish tasks (many parallel opportunities)

---

## Task Summary

- **Total Tasks**: 112
- **Phase 1 (Setup)**: 4 tasks (all parallelizable)
- **Phase 2 (Foundational)**: 8 tasks (critical path)
- **Phase 3 (US1 - Navigate)**: 14 tasks
- **Phase 4 (US2 - Hazards)**: 27 tasks (many parallel opportunities)
- **Phase 5 (US3 - Seashells)**: 14 tasks
- **Phase 6 (US4 - Wood)**: 12 tasks (can parallel with US3)
- **Phase 7 (US5 - Progress)**: 11 tasks (many parallel opportunities)
- **Phase 8 (Polish)**: 22 tasks (many parallel opportunities)

**Parallelization Potential**: ~40-50% of tasks can run in parallel with proper team coordination

**Suggested MVP Scope**: Phases 1-3 (T001-T026) = 26 tasks for basic playable demo

---

## Notes

- **[P] marker** indicates tasks that can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story] label** maps each task to its user story for traceability and independent testing
- **Each user story is independently completable and testable** - can deploy/demo after any story completion
- **Tests are NOT included** - this feature spec did not explicitly request TDD approach
- Commit after each task or logical group of related tasks
- Stop at any checkpoint to validate story independently before proceeding
- Verify quickstart.md test scenarios pass before considering a user story complete
- All file paths follow single-project structure with Phaser framework per plan.md
