# Implementation Plan: Home Island Scene

**Branch**: `003-home-island` | **Date**: November 3, 2025 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/003-home-island/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Add a home island hub scene where players can walk around using 2D movement, interact with NPCs and stalls via dialog system, and transition to ocean navigation mini-games. The scene serves as the central hub loaded after the main menu. Technical approach uses Phaser 3 scene architecture with 2D movement, collision detection for solid objects, interaction system based on proximity detection, and simple wandering AI for mobile NPCs.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode enabled)  
**Primary Dependencies**: Phaser 3.80+, Vite 5.x  
**Storage**: Browser LocalStorage for persistent player state (shell count, progress)  
**Testing**: Manual browser testing (primary), ESLint for code quality  
**Target Platform**: Modern web browsers (Chrome, Firefox, Safari) - WebGL/Canvas rendering
**Project Type**: Web game (browser-based, static hosting compatible)  
**Performance Goals**: 60 FPS during gameplay on mid-range devices, <100ms input response, <3s initial load  
**Constraints**: <5MB bundle size, offline-capable via LocalStorage, no server-side requirements  
**Scale/Scope**: Single-player game, ~10-15 scenes total, browser game jam project

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Scene-First Architecture ✅
**Initial Check**: Home island implemented as dedicated `HomeIslandScene` in `src/scenes/home-island-scene.ts`, Scene transitions managed via Phaser scene manager, Shared state managed through Phaser registry and LocalStorage, No direct dependencies between scenes

**Post-Design Validation**: ✅ CONFIRMED
- Contract defines complete scene lifecycle (init, preload, create, update)
- Scene uses Phaser.Scene.start() for transitions (see home-island-scene.md)
- State managed via LocalStorage (StorageUtil) and scene data passing
- No direct scene-to-scene imports in design

### Data-Driven Design ✅
**Initial Check**: NPC dialogues in `src/data/dialogues.json`, Entity configurations in `src/data/entities.json`, Scene logic references data files, TypeScript interfaces validate schemas

**Post-Design Validation**: ✅ CONFIRMED
- All NPC/Stall data loaded from JSON files (see data-model.md)
- DialogBox component receives messages as parameters (no hardcoded text)
- Entity configurations drive spawn locations and properties
- TypeScript interfaces defined for all data structures

### Progressive Enhancement ✅
**Initial Check**: P1: Core movement + NPC interaction, P2: Wandering NPCs + transitions, P3: Visual polish

**Post-Design Validation**: ✅ CONFIRMED
- Quickstart guide structures implementation in phases
- P1 delivers playable hub with basic interactions
- Wandering NPCs optional in P2 (system designed for independent addition)
- Animations marked as P3 in contracts (enableFadeIn: false for P1)

### Asset Independence ✅
**Initial Check**: Assets via manifest, Graceful fallbacks, Asset keys as constants

**Post-Design Validation**: ✅ CONFIRMED
- All entities check texture existence before loading (see quickstart.md)
- Fallback graphics created for missing textures (createFallback methods)
- Assets referenced by key string from assets.json
- No direct file path references in entity classes

### Browser-First Development ✅
**Initial Check**: Phaser 3.80+, TypeScript strict mode, Vite HMR, LocalStorage, No server requirements

**Post-Design Validation**: ✅ CONFIRMED
- All contracts use Phaser 3 APIs exclusively
- Performance targets specified (60 FPS, <100ms input)
- LocalStorage used for persistence (StorageUtil)
- Static asset loading only (no API calls)

### Accessibility and Inclusivity ✅
**Initial Check**: Enter key primary interaction, Visual indicators, High contrast, No text required for movement

**Post-Design Validation**: ✅ CONFIRMED
- Single key interaction (Enter for interact and dismiss)
- Visual feedback system designed (interaction indicators)
- Dialog box uses high-contrast colors (black bg, white text)
- Movement uses WASD/arrows (no text needed)

**STATUS**: ✅ PASSED - All principles validated post-design. No violations requiring justification.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── scenes/
│   ├── start-scene.ts         # Existing: main menu
│   ├── ocean-scene.ts          # Existing: ocean navigation
│   └── home-island-scene.ts    # NEW: home island hub
├── entities/
│   ├── raft.ts                 # Existing
│   ├── player-character.ts     # NEW: 2D walking character
│   ├── npc.ts                  # NEW: base NPC class
│   ├── stationary-npc.ts       # NEW: fixed position NPCs
│   ├── wandering-npc.ts        # NEW: mobile NPCs
│   └── stall.ts                # NEW: interactive structures
├── components/
│   ├── navigation-hud.ts       # Existing
│   └── dialog-box.ts           # NEW: dialog UI component
├── systems/
│   ├── collision-detector.ts   # Existing (extend for 2D)
│   ├── interaction-system.ts   # NEW: proximity-based interactions
│   └── wandering-ai.ts         # NEW: simple pathfinding/wandering
├── data/
│   ├── assets.json             # Existing (extend with island assets)
│   ├── minigames.json          # Existing
│   ├── dialogues.json          # NEW: NPC dialog content
│   └── entities.json           # NEW: NPC/Stall configurations
├── types/
│   └── game.d.ts               # Existing (extend with island types)
└── utils/
    ├── storage.ts              # Existing
    └── distance.ts             # NEW: distance calculations

public/assets/
├── sprites/
│   ├── characters/             # NEW: player, NPC sprites
│   ├── structures/             # NEW: stall sprites
│   └── ui/                     # NEW: interaction indicators
└── audio/
    └── songs/                  # Existing
```

**Structure Decision**: Using existing Phaser game structure (Option 1: Single project). All code in `src/` with scene-based organization following constitution. New files added alongside existing ocean navigation implementation.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations detected. This feature fully complies with all constitution principles.
