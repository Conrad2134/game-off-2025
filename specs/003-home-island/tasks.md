# Tasks: Home Island Scene

**Input**: Design documents from `/specs/003-home-island/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

**Tests**: NOT requested in specification - tasks focus on implementation only

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

Single project structure at repository root: `src/`, `public/assets/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create data files and configuration needed by all user stories

- [ ] T001 Create src/data/entities.json with homeIsland configuration structure including terrain, walkableBounds, spawnPoints, and empty arrays for stationaryNPCs, wanderingNPCs, stalls
- [ ] T002 [P] Create src/data/dialogues.json with schema for NPC dialog content
- [ ] T003 [P] Update src/data/assets.json to add homeIsland section with sprites for characters, structures, terrain, and ui
- [ ] T004 Create placeholder SVG assets in public/assets/sprites/characters/ for player-character (32x32, green rectangle as fallback)
- [ ] T005 [P] Create placeholder SVG assets in public/assets/sprites/ui/ for interaction-icon (16x16, yellow exclamation mark)
- [ ] T006 [P] Update src/types/game.d.ts with TypeScript interfaces for PlayerCharacterState, DialogContent, HomeIslandConfig, SceneTransitionData

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core utilities and base classes that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T007 Create src/utils/distance.ts with helper function for Phaser.Math.Distance.Between wrapper and range checking utilities
- [ ] T008 Update src/main.ts to import HomeIslandScene and add to scene array in game config
- [ ] T009 Update src/scenes/start-scene.ts to transition to 'home-island' scene instead of 'ocean' when Start button clicked

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Explore Home Island (Priority: P1) 🎯 MVP

**Goal**: Enable free 2D exploration of the home island with boundaries, creating the foundational hub environment

**Independent Test**: Load game, click Start, use WASD/arrow keys to move character in all directions, verify character stops at screen boundaries and cannot move off-screen. Scene should show sand-colored background representing beach area.

### Implementation for User Story 1

- [ ] T010 [P] [US1] Create src/entities/player-character.ts with PlayerCharacter class extending Phaser sprite with 8-directional movement, velocity-based physics, collision bounds configuration, and fallback texture creation
- [ ] T011 [US1] Create src/scenes/home-island-scene.ts with basic scene structure including constructor, init method to handle SceneTransitionData, preload method to load entities.json and dialogues.json
- [ ] T012 [US1] Implement create method in src/scenes/home-island-scene.ts to create sand-colored background (0xF4A460), load config from entities.json, spawn player at appropriate spawn point based on init data
- [ ] T013 [US1] Add terrain boundary creation in src/scenes/home-island-scene.ts using staticGroup for invisible collision walls based on walkableBounds from config
- [ ] T014 [US1] Setup input handling in src/scenes/home-island-scene.ts with cursors (arrow keys) and WASD keys, configure player sprite setCollideWorldBounds
- [ ] T015 [US1] Implement update method in src/scenes/home-island-scene.ts to call player.update with input state, handle velocity calculation with diagonal normalization
- [ ] T016 [US1] Configure camera in src/scenes/home-island-scene.ts to follow player sprite and set bounds to terrain dimensions
- [ ] T017 [US1] Add ocean visual element to background in src/scenes/home-island-scene.ts as blue rectangle (0x4682B4) at bottom portion of scene to represent adjacent ocean

**Checkpoint**: At this point, User Story 1 should be fully functional - player can explore island with smooth 2D movement

---

## Phase 4: User Story 2 - Interact with Stationary NPCs (Priority: P2)

**Goal**: Enable dialog interactions with stationary NPCs using proximity detection and Enter key

**Independent Test**: Load home island, walk near an NPC, press Enter when adjacent to see dialog box with NPC greeting, press Enter again to close dialog. Movement should be blocked while dialog is open.

### Implementation for User Story 2

- [ ] T018 [P] [US2] Create src/entities/stationary-npc.ts with StationaryNPC class including sprite creation with fallback, collision configuration, interaction range property, and placeholder methods for showIndicator/hideIndicator
- [ ] T019 [P] [US2] Create src/components/dialog-box.ts extending Phaser.GameObjects.Container with background graphics, speaker name text, message text with word wrap, show/hide methods, and depth 1000
- [ ] T020 [US2] Create src/systems/interaction-system.ts with InteractionSystem class to manage entity registration, distance calculations using Phaser.Math.Distance.Between, nearest entity selection, and event emission
- [ ] T021 [US2] Add stationary NPC configuration to src/data/entities.json homeIsland.stationaryNPCs array with at least 3 NPCs (fisherman, elder, merchant) including id, npcType, position, spriteKey, interactionRange 60, and collisionBounds
- [ ] T022 [US2] Add NPC dialog content to src/data/dialogues.json for fisherman, elder, and merchant with id, name, and greeting message properties
- [ ] T023 [US2] Create placeholder NPC sprite assets in public/assets/sprites/characters/ for npc-fisherman.svg, npc-elder.svg, npc-merchant.svg (32x32, different colored rectangles as fallbacks)
- [ ] T024 [US2] Implement createNPCs method in src/scenes/home-island-scene.ts to instantiate StationaryNPC objects from config, load dialog content from dialogues.json, and store in stationaryNPCs array
- [ ] T025 [US2] Setup collision detection in src/scenes/home-island-scene.ts between player sprite and all NPC sprites using physics.add.collider
- [ ] T026 [US2] Initialize DialogBox component in src/scenes/home-island-scene.ts create method and store as this.dialogBox
- [ ] T027 [US2] Initialize InteractionSystem in src/scenes/home-island-scene.ts create method and register all stationary NPCs with their interaction ranges
- [ ] T028 [US2] Add Enter key handler in src/scenes/home-island-scene.ts to setup this.enterKey using Phaser.Input.Keyboard.KeyCodes.ENTER
- [ ] T029 [US2] Implement handleInteraction method in src/scenes/home-island-scene.ts to get nearest interactable from InteractionSystem, check if type is npc, load dialog data, and call dialogBox.show with greeting and speaker name
- [ ] T030 [US2] Update update method in src/scenes/home-island-scene.ts to check if dialog is visible at start, if so block player movement with setVelocity(0,0), handle Enter key with JustDown to close dialog, and return early to skip normal updates
- [ ] T031 [US2] Add call to interactionSystem.update in src/scenes/home-island-scene.ts update method before handling Enter key interaction
- [ ] T032 [US2] Add Enter key interaction trigger in src/scenes/home-island-scene.ts update method using Phaser.Input.Keyboard.JustDown to call handleInteraction when key pressed and dialog not visible

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - exploration plus NPC dialog

---

## Phase 5: User Story 3 - Interact with Stalls (Priority: P2)

**Goal**: Enable interaction with stall structures for future functionality and scene transitions

**Independent Test**: Walk near stalls, press Enter to see interaction messages. Dock stall should trigger transition to ocean scene, then return to home island at dock spawn point.

### Implementation for User Story 3

- [ ] T033 [P] [US3] Create src/entities/stall.ts with Stall class including sprite creation with fallback (brown rectangle 64x48), collision configuration, interaction range, interaction message, and functionalityType properties
- [ ] T034 [US3] Add stalls configuration to src/data/entities.json homeIsland.stalls array with merchant stall and dock stall including id, stallType, position, spriteKey, interactionRange, interactionMessage, collisionBounds, isActive, and functionalityType
- [ ] T035 [US3] Create placeholder stall sprite assets in public/assets/sprites/structures/ for stall-shop.svg (64x48, brown) and dock.svg (96x64, gray-brown wooden planks)
- [ ] T036 [US3] Implement createStalls method in src/scenes/home-island-scene.ts to instantiate Stall objects from config and store in stalls array
- [ ] T037 [US3] Setup collision detection in src/scenes/home-island-scene.ts between player sprite and all stall sprites using physics.add.collider
- [ ] T038 [US3] Register all stalls with InteractionSystem in src/scenes/home-island-scene.ts after stalls are created
- [ ] T039 [US3] Update handleInteraction method in src/scenes/home-island-scene.ts to handle stall interactions by checking if type is stall, get stall reference, check functionalityType for scene-transition, either call transitionToOcean or show interactionMessage in dialog
- [ ] T040 [US3] Implement transitionToOcean method in src/scenes/home-island-scene.ts to call this.scene.start with 'ocean' key and transition data including fromScene, returnScene, and returnSpawnPoint properties
- [ ] T041 [US3] Update src/scenes/ocean-scene.ts to check for returnScene in init data and use it when transitioning back after session ends, passing spawnPoint 'dock' in transition data
- [ ] T042 [US3] Test scene transition round-trip by interacting with dock stall, verifying ocean scene loads, completing/exiting ocean session, and verifying return to home island at dock spawn point

**Checkpoint**: All core user stories (exploration, NPC interaction, stall interaction, scene transitions) should now be functional

---

## Phase 6: User Story 4 - Observe Wandering NPCs (Priority: P3)

**Goal**: Add mobile NPCs with autonomous wandering behavior to make the island feel more alive

**Independent Test**: Observe NPCs walking around the island with random direction changes every 2 seconds, verify they don't walk through boundaries or other NPCs, and confirm they can be interacted with when adjacent (optional based on config).

### Implementation for User Story 4

- [ ] T043 [P] [US4] Create src/entities/wandering-npc.ts with WanderingNPC class extending Phaser sprite including wanderTimer, wanderInterval, currentDirection, speed properties, and update method for AI behavior
- [ ] T044 [US4] Implement pickNewDirection method in src/entities/wandering-npc.ts with 50% chance to stop, otherwise select random direction from 8 cardinal/diagonal options with normalized vectors
- [ ] T045 [US4] Implement update method in src/entities/wandering-npc.ts to increment wanderTimer with delta, check if interval reached, call pickNewDirection, reset timer, and apply velocity based on currentDirection and speed
- [ ] T046 [US4] Add wanderingNPCs configuration to src/data/entities.json homeIsland.wanderingNPCs array with at least 2 NPCs (villager types) including id, npcType, starting position, spriteKey, speed 50, wanderInterval 2000, isInteractable false, collisionBounds, and optional wanderBounds
- [ ] T047 [US4] Create placeholder wandering NPC sprite assets in public/assets/sprites/characters/ for npc-villager.svg (32x32, purple rectangle as fallback)
- [ ] T048 [US4] Implement createWanderingNPCs method in src/scenes/home-island-scene.ts to instantiate WanderingNPC objects from config and store in wanderingNPCs array
- [ ] T049 [US4] Setup collision detection in src/scenes/home-island-scene.ts for wandering NPCs with terrain, stalls, stationary NPCs, player, and other wandering NPCs using physics.add.collider with callback to trigger direction change on collision
- [ ] T050 [US4] Add wandering NPC update loop in src/scenes/home-island-scene.ts update method to call update(delta) on each wandering NPC when dialog is not visible
- [ ] T051 [US4] Optionally register interactable wandering NPCs with InteractionSystem if isInteractable is true in config

**Checkpoint**: Island should now feel alive with NPCs moving around autonomously

---

## Phase 7: User Story 5 - Navigate Between Scenes (Priority: P2)

**Goal**: Ensure seamless transitions between home island and ocean scenes with state persistence

**Independent Test**: Start at home island, interact with dock to go to ocean, collect shells in ocean, return to home island at dock, verify shell count persists and is available.

### Implementation for User Story 5

- [ ] T052 [US5] Verify SceneTransitionData interface in src/types/game.d.ts includes fromScene, spawnPoint, playerData optional, and sessionResults optional with success, shellsCollected, damagesTaken
- [ ] T053 [US5] Update init method in src/scenes/home-island-scene.ts to destructure data parameter, extract spawnPoint with default 'default', and store any sessionResults for processing
- [ ] T054 [US5] Implement shell count update in src/scenes/home-island-scene.ts init method by checking if sessionResults exists, if so call StorageUtil.saveShellCount with accumulated total
- [ ] T055 [US5] Add spawn point positioning logic in src/scenes/home-island-scene.ts create method to read spawnPoints config object and position player at appropriate x,y based on this.spawnPoint value
- [ ] T056 [US5] Update transitionToOcean method in src/scenes/home-island-scene.ts to pass complete transition data including fromScene 'home-island', returnScene 'home-island', and returnSpawnPoint 'dock'
- [ ] T057 [US5] Verify ocean scene transition back includes spawnPoint 'dock' in transition data when returning to home island
- [ ] T058 [US5] Test complete round-trip with shell collection by starting at home island default spawn, interacting with dock, collecting shells in ocean, completing session, and verifying return to dock spawn with persisted shell count

**Checkpoint**: Scene transitions should be seamless with proper state management

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Visual improvements and cross-cutting features that enhance overall experience

- [ ] T059 [P] Add visual interaction indicators by implementing showIndicator method in src/entities/stationary-npc.ts to create sprite above NPC head using interaction-icon asset with gentle bob animation using scene.tweens
- [ ] T060 [P] Implement hideIndicator method in src/entities/stationary-npc.ts to hide indicator sprite and kill active tweens
- [ ] T061 Update src/systems/interaction-system.ts to emit 'nearest-changed' events with previous and current entity data
- [ ] T062 Add event listener in src/scenes/home-island-scene.ts create method for 'nearest-changed' event to show indicator on current nearest entity and hide on previous
- [ ] T063 [P] Enhance background in src/scenes/home-island-scene.ts by adding simple terrain elements like rocks or trees as static sprites with collision, using existing rock-obstacle sprite pattern from ocean navigation
- [ ] T064 [P] Add debug mode support in src/scenes/home-island-scene.ts to draw interaction range circles when game.config.physics.arcade.debug is true
- [ ] T065 Update src/components/dialog-box.ts to add border styling with white stroke around background for better visibility
- [ ] T066 Add visual feedback in src/entities/player-character.ts update method to set facing direction based on velocity and update sprite accordingly (preparation for future animations)
- [ ] T067 [P] Create additional NPC sprites in public/assets/sprites/characters/ with simple SVG designs (colored rectangles with facial features) to replace fallback graphics
- [ ] T068 [P] Enhance stall sprites in public/assets/sprites/structures/ with detailed SVG designs showing merchant table or dock planks
- [ ] T069 Code cleanup pass to ensure consistent naming conventions, remove console.log statements, and add JSDoc comments to public methods
- [ ] T070 Run through quickstart.md validation scenarios to verify all P1 and P2 features work as documented

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-7)**: All depend on Foundational phase completion
  - US1 (Phase 3): Can start after Foundational - No dependencies on other stories
  - US2 (Phase 4): Depends on US1 completion (needs scene and player)
  - US3 (Phase 5): Depends on US1 and US2 completion (needs scene, player, interaction system)
  - US4 (Phase 6): Can start after US1 completion (independent of US2/US3)
  - US5 (Phase 7): Depends on US1 and US3 completion (needs scene and transitions)
- **Polish (Phase 8)**: Depends on desired user stories being complete (minimally US1, US2, US3)

### User Story Dependencies

- **User Story 1 (P1)**: Foundational phase complete → Can start immediately
- **User Story 2 (P2)**: US1 complete (needs scene and player) → Adds NPC interactions
- **User Story 3 (P2)**: US1 + US2 complete (needs interaction system) → Adds stalls and transitions
- **User Story 4 (P3)**: US1 complete (independent path) → Adds wandering NPCs
- **User Story 5 (P2)**: US1 + US3 complete (needs transitions) → Ensures state persistence

### Within Each User Story

**User Story 1 (Exploration):**
- T010 (PlayerCharacter) → T011-T017 (Scene setup with player)
- T011 (Scene structure) → T012-T017 (Scene implementation)
- Tasks T012-T014 can proceed sequentially as they build on each other

**User Story 2 (NPC Interaction):**
- T018, T019, T020 marked [P] can run in parallel (different files)
- T021-T023 marked [P] can run in parallel (data and assets)
- T024-T027 build scene integration (sequential after T018-T023)
- T028-T032 implement interaction flow (sequential)

**User Story 3 (Stalls):**
- T033-T035 can run in parallel (entity class, config, assets)
- T036-T038 integrate stalls into scene (sequential)
- T039-T042 implement functionality (sequential)

**User Story 4 (Wandering NPCs):**
- T043-T045 implement entity class (sequential within class)
- T046-T047 can run in parallel (config and assets)
- T048-T051 integrate into scene (sequential)

### Parallel Opportunities

**Phase 1 (Setup):**
- T002, T003, T005, T006 marked [P] can run simultaneously

**Phase 2 (Foundational):**
- T007 can run in parallel with T008-T009 (different files)

**Within User Stories:**
- US2: T018, T019, T020 (entities and components)
- US2: T021, T022, T023 (data and assets)
- US3: T033, T034, T035 (entity, config, assets)
- US4: T046, T047 (config and assets)
- Polish: T059, T060, T063, T064, T067, T068 (independent enhancements)

---

## Parallel Example: User Story 2 (NPC Interaction)

```bash
# Launch core components in parallel:
Task T018: "Create src/entities/stationary-npc.ts with StationaryNPC class..."
Task T019: "Create src/components/dialog-box.ts extending Phaser.GameObjects.Container..."
Task T020: "Create src/systems/interaction-system.ts with InteractionSystem class..."

# Then launch data and assets in parallel:
Task T021: "Add stationary NPC configuration to src/data/entities.json..."
Task T022: "Add NPC dialog content to src/data/dialogues.json..."
Task T023: "Create placeholder NPC sprite assets in public/assets/sprites/characters/..."

# Then integrate into scene (sequential):
Task T024: "Implement createNPCs method..."
Task T025: "Setup collision detection..."
# ... etc
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (data files and config)
2. Complete Phase 2: Foundational (scene registration)
3. Complete Phase 3: User Story 1 (exploration)
4. **STOP and VALIDATE**: Walk around island, verify movement and boundaries
5. Deploy/demo if ready - playable exploration game!

### Recommended Delivery Path

1. **MVP (P1)**: Setup + Foundational + US1 → Playable exploration
2. **Core Features (P2)**: Add US2 → NPC interactions work
3. **Full Hub (P2)**: Add US3 → Stalls and transitions work
4. **Enhanced (P3)**: Add US4 → Living island with wandering NPCs
5. **Polished (P2)**: Complete US5 → Full state management
6. **Final Polish**: Phase 8 → Visual enhancements and cleanup

### Parallel Team Strategy

With multiple developers:

1. Everyone completes Phase 1 + 2 together
2. Once Foundational is done:
   - Developer A: US1 (must complete first)
   - Then splits:
     - Developer A: US2 + US3 (sequential, interactive features)
     - Developer B: US4 (parallel, wandering NPCs)
   - Developer C: Assets and polish (ongoing)
3. Converge on US5 (state management) and Phase 8 (polish)

---

## Task Summary

- **Total Tasks**: 70
- **Setup Phase**: 6 tasks
- **Foundational Phase**: 3 tasks
- **User Story 1 (Exploration - P1)**: 8 tasks
- **User Story 2 (NPC Interaction - P2)**: 15 tasks
- **User Story 3 (Stalls - P2)**: 10 tasks
- **User Story 4 (Wandering NPCs - P3)**: 9 tasks
- **User Story 5 (Scene Transitions - P2)**: 7 tasks
- **Polish Phase**: 12 tasks

### Parallel Opportunities Identified

- **Phase 1**: 4 parallel tasks (data and assets)
- **Phase 2**: 2 parallel tasks (utilities)
- **User Story 2**: 3 parallel (components) + 3 parallel (data/assets)
- **User Story 3**: 3 parallel (entity/config/assets)
- **User Story 4**: 2 parallel (config/assets)
- **Polish**: 6 parallel (various enhancements)

### Suggested MVP Scope

**Minimum Viable Product**: Phase 1 + Phase 2 + Phase 3 (User Story 1)
- Delivers: Playable home island hub with free exploration
- Estimated effort: 6-8 hours
- Independent test: Walk around, explore boundaries

**Full Feature**: All phases through Phase 7
- Delivers: Complete hub with NPCs, interactions, transitions
- Estimated effort: 20-25 hours
- All user stories independently testable

---

## Notes

- All tasks include specific file paths for clarity
- [P] markers indicate parallelizable tasks (different files, no blocking dependencies)
- [Story] labels map to user stories in spec.md (US1, US2, US3, US4, US5)
- Each user story can be independently completed and tested
- Tasks follow scene-first, data-driven architecture from constitution
- No test tasks included per specification (manual browser testing only)
- Stop at any checkpoint to validate and potentially deploy incremental value
