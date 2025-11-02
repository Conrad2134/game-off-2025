---
description: "Task list for Ocean Raft Foundation feature implementation"
---

# Tasks: Ocean Raft Foundation

**Feature**: 001-ocean-raft-foundation  
**Input**: Design documents from `/specs/001-ocean-raft-foundation/`  
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Tests are NOT explicitly requested in the spec - using manual browser testing approach per quickstart.md

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `- [ ] [ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic Phaser 3 + TypeScript + Vite structure

- [X] T001 Initialize project with Vite and vanilla TypeScript template at repository root
- [X] T002 [P] Install Phaser 3.80+ as production dependency via npm
- [X] T003 [P] Install TypeScript 5.x and ESLint dev dependencies via npm
- [X] T004 [P] Configure tsconfig.json with strict mode and ES2020 target
- [X] T005 [P] Configure vite.config.ts with public directory for assets
- [X] T006 [P] Create project directory structure: src/scenes/, src/entities/, src/data/, src/types/, src/utils/
- [X] T007 [P] Create public/assets/ directory structure: public/assets/sprites/, public/assets/sprites/placeholder/
- [X] T008 [P] Add placeholder asset files: public/assets/sprites/ocean-tile.png (128x128 blue gradient)
- [X] T009 [P] Add placeholder asset files: public/assets/sprites/raft.png (64x32 brown rectangle)
- [X] T010 Configure package.json scripts: dev, build, preview, lint

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T011 Create asset manifest JSON file at src/data/assets.json with ocean and raft sprite entries
- [X] T012 [P] Create TypeScript type definitions in src/types/game.d.ts for AssetManifest interface
- [X] T013 [P] Create game configuration constants in src/main.ts (GAME_WIDTH: 1024, GAME_HEIGHT: 768, TARGET_FPS: 60)
- [X] T014 Initialize Phaser Game instance in src/main.ts with OceanScene registration and canvas renderer config
- [X] T015 Create base Raft class skeleton in src/entities/raft.ts with constructor signature
- [X] T016 Create base OceanScene class skeleton in src/scenes/ocean-scene.ts extending Phaser.Scene

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - View Ocean Scene (Priority: P1) 🎯 MVP

**Goal**: Player launches the game and sees an animated ocean scene with waves, creating an immersive maritime environment

**Independent Test**: Launch game in browser at localhost:5173, verify blue ocean background is visible and waves animate continuously (scrolling effect)

**Acceptance Criteria**:
1. Blue ocean background visible when scene loads (FR-001)
2. Waves animate continuously creating sense of water movement (FR-002)
3. Ocean scene scales appropriately when window is resized (FR-013)

### Implementation for User Story 1

- [X] T017 [P] [US1] Implement OceanScene.preload() method to load asset manifest and ocean sprite in src/scenes/ocean-scene.ts
- [X] T018 [P] [US1] Add loaderror event handler in OceanScene.preload() to track failed asset loads in assetErrors Map
- [X] T019 [US1] Implement OceanScene.create() method to create ocean TileSprite filling viewport in src/scenes/ocean-scene.ts
- [X] T020 [US1] Add fallback logic in OceanScene.create() to use blue rectangle (0x1E90FF) if ocean sprite fails to load
- [X] T021 [US1] Implement OceanScene.update() method to scroll ocean TileSprite (tilePositionX += 0.5, tilePositionY += 0.2)
- [X] T022 [US1] Add window resize handling in OceanScene.create() to scale ocean TileSprite on resize events
- [X] T023 [US1] Configure Phaser game in src/main.ts to use Scale.RESIZE mode for responsive viewport

**Checkpoint**: User Story 1 complete - ocean scene is visible and animating. Test by running `npm run dev` and verifying ocean renders and scrolls.

---

## Phase 4: User Story 2 - See Raft on Ocean (Priority: P2)

**Goal**: Player sees their raft positioned on the ocean, providing a clear focal point and player avatar

**Independent Test**: Launch game, verify a raft sprite or brown rectangle (64x32) is visible and centered on the ocean surface

**Acceptance Criteria**:
1. Raft is visible on ocean when game starts (FR-003)
2. Raft appears to float on water surface (positioned correctly)
3. Raft is clearly distinguishable from ocean background

### Implementation for User Story 2

- [X] T024 [P] [US2] Implement Raft class constructor in src/entities/raft.ts accepting scene, x, y, and optional texture parameter
- [X] T025 [P] [US2] Add sprite or rectangle creation logic in Raft constructor with brown fallback (0x8B4513, 64x32)
- [X] T026 [P] [US2] Initialize Raft position, velocity, speed, and display size fields in constructor
- [X] T027 [US2] Extend OceanScene.preload() to load raft sprite from asset manifest
- [X] T028 [US2] Extend OceanScene.create() to instantiate Raft entity at viewport center (width/2, height/2)
- [X] T029 [US2] Add fallback logic in Raft instantiation to handle missing raft texture gracefully

**Checkpoint**: User Story 2 complete - raft is visible on ocean. Test by running `npm run dev` and verifying raft sprite/rectangle appears.

---

## Phase 5: User Story 3 - Control Raft Movement (Priority: P3)

**Goal**: Player uses directional controls (arrow keys, WASD) to move the raft left, right, up, and down across the ocean

**Independent Test**: Press arrow keys or WASD, verify raft moves smoothly in the corresponding direction and stops at viewport edges

**Acceptance Criteria**:
1. Left arrow/A key moves raft left (FR-005)
2. Right arrow/D key moves raft right (FR-006)
3. Up arrow/W key moves raft up (FR-007)
4. Down arrow/S key moves raft down (FR-008)
5. Releasing key stops movement in that direction (FR-009)
6. Simultaneous inputs allow diagonal movement (FR-010)
7. Movement speed consistent in all directions (FR-011)
8. Input response time <100ms (SC-003)
9. Raft stays within viewport boundaries (FR-014, FR-015)
10. Input state cleared when window loses focus (FR-016)
11. All inputs accepted immediately without throttling (FR-017)
12. Game pauses when minimized or tab hidden (FR-018)

### Implementation for User Story 3

- [X] T030 [P] [US3] Implement Raft.setVelocity(vx, vy) method in src/entities/raft.ts to update velocityX and velocityY fields
- [X] T031 [P] [US3] Implement Raft.update(delta, bounds) method to apply velocity to position and clamp to boundaries
- [X] T032 [P] [US3] Implement Raft.getPosition() method to return current x and y coordinates
- [X] T033 [P] [US3] Implement Raft.getBounds() method to return Phaser.Geom.Rectangle for future collision detection
- [X] T034 [US3] Add position clamping logic in Raft.update() using Phaser.Math.Clamp for x and y within bounds
- [X] T035 [US3] Extend OceanScene.create() to initialize cursor keys using this.input.keyboard.createCursorKeys()
- [X] T036 [US3] Extend OceanScene.create() to initialize WASD keys using this.input.keyboard.addKeys()
- [X] T037 [US3] Implement input processing in OceanScene.update() to read cursor and WASD key states
- [X] T038 [US3] Calculate velocity based on input state in OceanScene.update() (speed = 200 px/s)
- [X] T039 [US3] Normalize diagonal movement velocity in OceanScene.update() (multiply by 0.707 when both axes active)
- [X] T040 [US3] Call raft.setVelocity() with calculated velocity in OceanScene.update()
- [X] T041 [US3] Call raft.update(delta, bounds) in OceanScene.update() passing delta and camera dimensions
- [X] T042 [US3] Implement clearInputState() private method in OceanScene to reset raft velocity to zero
- [X] T043 [US3] Add blur event handler in OceanScene.create() to call clearInputState() and pause scene (FR-016)
- [X] T044 [US3] Add focus event handler in OceanScene.create() to resume scene
- [X] T045 [US3] Add visibilitychange event handler in OceanScene.create() to pause when document.hidden is true (FR-018)

**Checkpoint**: User Story 3 complete - raft movement is fully functional. Test all directional controls, boundary clamping, focus loss, and pause behavior.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and project-wide quality

- [X] T046 [P] Add ESLint configuration in .eslintrc.json with TypeScript rules and strict mode
- [X] T047 [P] Add Prettier configuration in .prettierrc with project formatting standards
- [X] T048 [P] Create README.md in repository root with project description and setup instructions
- [X] T049 Run linter and fix any issues across all source files using npm run lint
- [ ] T050 Add inline code comments in src/scenes/ocean-scene.ts explaining scene lifecycle
- [ ] T051 Add inline code comments in src/entities/raft.ts explaining movement and boundary logic
- [ ] T052 Verify all FR requirements (FR-001 through FR-018) are satisfied through manual testing
- [ ] T053 Verify all Success Criteria (SC-001 through SC-008) are met per quickstart.md validation checklist
- [ ] T054 Test game in Chrome, Firefox, and Safari browsers for cross-browser compatibility
- [ ] T055 Run quickstart.md validation checklist completely and document results
- [ ] T056 Optimize bundle size - verify build output is <5MB per constraint
- [ ] T057 Profile frame rate with DevTools Performance tab - verify consistent 60 FPS (SC-002)
- [ ] T058 Measure input latency using performance.now() - verify <100ms response (SC-003)
- [ ] T059 Test 5-minute stability run - verify no errors or performance degradation (SC-008)
- [ ] T060 Create production build using npm run build and test with npm run preview

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User Story 1 (P1): Can start after Foundational - no dependencies on other stories
  - User Story 2 (P2): Can start after Foundational - integrates with US1 (extends ocean scene) but US1 should be complete first
  - User Story 3 (P3): Depends on User Story 2 completion (needs raft entity to move)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

```
Foundational (Phase 2)
         ↓
    User Story 1 (P1) - Ocean Scene
         ↓
    User Story 2 (P2) - Raft Display
         ↓
    User Story 3 (P3) - Raft Movement
         ↓
    Polish (Phase 6)
```

**Rationale**:
- US1 establishes the scene and rendering foundation
- US2 adds the raft entity to the scene (requires scene to exist)
- US3 adds movement controls to the raft (requires raft to exist)
- Each story is independently testable at its checkpoint

### Within Each User Story

**User Story 1 (Ocean Scene)**:
- T017, T018 can run in parallel (both modify preload method, but independent logic)
- T019 depends on T017 completing (needs assets loaded)
- T020 depends on T019 (extends create method)
- T021 depends on T019 (needs ocean TileSprite created)
- T022, T023 can be done in either order after T019

**User Story 2 (Raft Display)**:
- T024, T025, T026 can run in parallel (all modify Raft class constructor)
- T027, T028, T029 must happen after Raft class exists (T024-T026 complete)

**User Story 3 (Raft Movement)**:
- T030, T031, T032, T033 can run in parallel (all add methods to Raft class)
- T034 depends on T031 (extends update method)
- T035, T036, T037 can run in parallel (all add input handling to OceanScene)
- T038-T041 are sequential (build on each other in update loop)
- T042-T045 can run after T037 completes (extend OceanScene with event handlers)

### Parallel Opportunities

**Phase 1 (Setup)**: T002, T003, T004, T005, T006, T007, T008, T009 can all run in parallel (different files/config)

**Phase 2 (Foundational)**: T012, T013 can run in parallel (different files)

**Phase 3 (US1)**: T017, T018 can start together

**Phase 4 (US2)**: T024, T025, T026 can start together; T027, T028, T029 can follow together

**Phase 5 (US3)**: T030-T033 can start together; T035, T036, T037 can start together after Raft class is complete

**Phase 6 (Polish)**: T046, T047, T048 can run in parallel; T052-T060 are mostly sequential validation tasks

---

## Parallel Example: Phase 1 Setup

```bash
# Can launch all these tasks simultaneously:
Task T002: "Install Phaser 3.80+ as production dependency via npm"
Task T003: "Install TypeScript 5.x and ESLint dev dependencies via npm"
Task T004: "Configure tsconfig.json with strict mode and ES2020 target"
Task T005: "Configure vite.config.ts with public directory for assets"
Task T006: "Create project directory structure: src/scenes/, src/entities/, src/data/, src/types/, src/utils/"
Task T007: "Create public/assets/ directory structure"
Task T008: "Add placeholder ocean-tile.png"
Task T009: "Add placeholder raft.png"
```

---

## Parallel Example: User Story 3 - Raft Class Methods

```bash
# Can launch all these tasks simultaneously (all modify different methods in Raft class):
Task T030: "Implement Raft.setVelocity(vx, vy) method"
Task T031: "Implement Raft.update(delta, bounds) method"
Task T032: "Implement Raft.getPosition() method"
Task T033: "Implement Raft.getBounds() method"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T010)
2. Complete Phase 2: Foundational (T011-T016) - CRITICAL GATE
3. Complete Phase 3: User Story 1 (T017-T023)
4. **STOP and VALIDATE**: 
   - Run `npm run dev`
   - Open http://localhost:5173
   - Verify ocean scene renders
   - Verify waves animate (scrolling)
   - Verify window resize works
5. **MVP DELIVERED**: Playable ocean scene ✅

### Incremental Delivery

1. **Foundation**: Complete Setup + Foundational → Development environment ready
2. **MVP (US1)**: Add Ocean Scene → Test independently → Demo animated ocean environment
3. **Enhanced (US1+US2)**: Add Raft Display → Test independently → Demo player avatar on ocean
4. **Full Feature (US1+US2+US3)**: Add Raft Movement → Test independently → Demo complete interactive gameplay
5. **Production Ready**: Add Polish → Validate all requirements → Deploy

Each increment adds value and is independently verifiable per quickstart.md test scenarios.

### Sequential Implementation (Recommended)

Given the dependencies between user stories, sequential implementation is recommended:

1. **Week 1**: Setup (1 day) → Foundational (1 day) → User Story 1 (2-3 days)
   - Deliverable: Animated ocean scene
2. **Week 2**: User Story 2 (1-2 days) → User Story 3 (3-4 days)
   - Deliverable: Complete movement mechanics
3. **Week 3**: Polish (2-3 days) → Validation (2 days)
   - Deliverable: Production-ready feature

### Parallel Team Strategy (Optional)

If multiple developers are available:

1. **All team members**: Complete Setup + Foundational together (2 days)
2. **After Foundational complete**:
   - Developer A: User Story 1 (ocean scene)
   - Developer B: Start User Story 2 prep (Raft class structure)
3. **After US1 complete**:
   - Developer A: User Story 2 integration (add raft to scene)
   - Developer B: User Story 3 prep (movement methods)
4. **After US2 complete**:
   - Both developers: User Story 3 (input handling + movement integration)
5. **Final phase**:
   - Developer A: Polish and documentation
   - Developer B: Validation and testing

---

## Total Task Count

- **Phase 1 (Setup)**: 10 tasks
- **Phase 2 (Foundational)**: 6 tasks (BLOCKING)
- **Phase 3 (User Story 1)**: 7 tasks
- **Phase 4 (User Story 2)**: 6 tasks
- **Phase 5 (User Story 3)**: 16 tasks
- **Phase 6 (Polish)**: 15 tasks

**Total**: 60 tasks

### Breakdown by User Story

- **User Story 1 (Ocean Scene)**: 7 tasks
- **User Story 2 (Raft Display)**: 6 tasks  
- **User Story 3 (Raft Movement)**: 16 tasks
- **Infrastructure**: 31 tasks (Setup + Foundational + Polish)

### Parallel Opportunities

- **Phase 1**: 8 tasks can run in parallel (T002-T009)
- **Phase 2**: 2 tasks can run in parallel (T012, T013)
- **Phase 3**: 2 tasks can run in parallel (T017, T018)
- **Phase 4**: 3 tasks can run in parallel (T024-T026), then 3 more (T027-T029)
- **Phase 5**: 4 tasks can run in parallel (T030-T033), then 3 more (T035-T037)
- **Phase 6**: 3 tasks can run in parallel (T046-T048)

**Total parallel opportunities**: ~25 tasks can be parallelized with proper coordination

---

## Suggested MVP Scope

**Minimum Viable Product (MVP)**: User Story 1 Only

**Deliverable**: 
- Animated ocean scene that players can view
- Demonstrates core Phaser 3 rendering and scene architecture
- Validates technical stack (TypeScript + Phaser + Vite)
- Provides foundation for future features

**Tasks Required**: T001-T023 (23 tasks total)

**Estimated Effort**: 3-5 days for single developer

**Value**: Establishes visual identity and technical feasibility

---

## Format Validation

✅ All tasks follow the checklist format:
- Each task starts with `- [ ]` (markdown checkbox)
- Each task has a unique ID (T001-T060)
- Tasks within user story phases have [Story] label (US1, US2, US3)
- Setup and Foundational phases have NO story label
- Polish phase has NO story label
- Parallelizable tasks are marked with [P]
- All task descriptions include specific file paths

✅ All tasks are organized by user story from spec.md:
- User Story 1: "View Ocean Scene" (P1) → Phase 3
- User Story 2: "See Raft on Ocean" (P2) → Phase 4  
- User Story 3: "Control Raft Movement" (P3) → Phase 5

✅ All tasks are traceable to requirements:
- Functional requirements (FR-001 through FR-018) covered
- Success criteria (SC-001 through SC-008) covered
- All entities from data-model.md (OceanScene, Raft, InputState) implemented
- All contracts (ocean-scene.md, raft-entity.md, asset-manifest.md) satisfied

---

## Notes

- [P] tasks = different files or independent logic, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story checkpoint represents independently testable functionality
- Tests are NOT included (manual browser testing per spec)
- File paths assume single project structure per plan.md
- Commit after completing each task or logical group
- Validate at every checkpoint using quickstart.md scenarios
- Stop at MVP (US1) to validate core architecture before proceeding

---

**Version**: 1.0.0  
**Feature**: 001-ocean-raft-foundation  
**Generated**: 2025-11-02  
**Status**: Ready for implementation
