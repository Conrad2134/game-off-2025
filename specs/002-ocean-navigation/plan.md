# Implementation Plan: Ocean Navigation Mini-Game

**Branch**: `002-ocean-navigation` | **Date**: November 3, 2025 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-ocean-navigation/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement an auto-scrolling ocean navigation mini-game where players steer a raft vertically to avoid hazards (rocks, waves, storms) and collect items (seashells, wood) during a timed journey. The mini-game uses procedural generation with difficulty scaling, includes a health system (3 hit points), and persists collected seashells only on successful completion. Players control vertical movement while the viewport auto-scrolls horizontally, completing the journey in 1-2 minutes.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode enabled)  
**Primary Dependencies**: Phaser 3.80+, Vite 5.x  
**Storage**: Browser LocalStorage for persistent shell count across sessions  
**Testing**: Manual browser testing (Chrome, Firefox, Safari)  
**Target Platform**: Modern web browsers (WebGL/Canvas rendering)  
**Project Type**: Web (single-page game application with Phaser framework)  
**Performance Goals**: 60 FPS during auto-scrolling and collision detection, <100ms input response  
**Constraints**: <5MB bundle size, <100ms collision detection response, 1-2 minute session duration  
**Scale/Scope**: Single mini-game scene, procedural spawning system, 3-5 hazard/collectible types, ~500-1000 lines of code

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**✅ Scene-First Architecture**: Ocean navigation is integrated into the existing `OceanScene` in `src/scenes/ocean-scene.ts`. The scene manages its own state and transitions, with the mini-game systems enhancing the existing ocean gameplay with hazards, collectibles, and objectives.

**✅ Data-Driven Design**: Hazard configurations (spawn rates, types, damage values), collectible configurations (spawn rates, wood health restoration), and difficulty scaling parameters will be defined in `src/data/minigames.json` under an `oceanNavigation` key. Scene logic will reference this configuration data.

**✅ Progressive Enhancement**: Feature is P2 priority building on P1 foundation (001-ocean-raft-foundation). The ocean scene and raft entity already exist. This feature enhances them with gameplay mechanics. Implementation will follow user story priority order (P1: navigation → P2: hazards/collectibles → P3: progress display).

**✅ Asset Independence**: All sprites (rocks, waves, seashells, wood) and audio (collision, collection) will be referenced through `src/data/assets.json` with proper fallbacks. Asset loading happens during scene preload with error handling for missing assets.

**✅ Browser-First Development**: No changes to existing browser-first architecture. Uses Phaser's built-in physics and collision detection. All state managed in browser memory and LocalStorage. No server requirements.

**✅ Accessibility and Inclusivity**: Primary controls remain simple (up/down with arrow keys or tap/click). Visual distinction between hazards and collectibles through color coding and shapes. No text required to understand mechanics (visual feedback through animations and color changes).

**No violations detected.**

## Project Structure

### Documentation (this feature)

```text
specs/002-ocean-navigation/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   ├── ocean-navigation-scene.md
│   ├── procedural-spawner.md
│   └── collision-system.md
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── scenes/
│   ├── ocean-scene.ts              # Existing (001) - base ocean rendering
│   ├── start-scene.ts              # Existing (001)
│   └── ocean-navigation-scene.ts   # NEW - mini-game scene
├── entities/
│   ├── raft.ts                     # Existing (001) - enhanced for health
│   ├── hazard.ts                   # NEW - base hazard class
│   ├── rock.ts                     # NEW - specific hazard type
│   ├── wave.ts                     # NEW - specific hazard type
│   ├── storm.ts                    # NEW - specific hazard type
│   └── collectible.ts              # NEW - seashells and wood
├── systems/
│   ├── procedural-spawner.ts       # NEW - spawning algorithm
│   ├── collision-detector.ts       # NEW - collision handling
│   └── difficulty-scaler.ts        # NEW - difficulty progression
├── components/
│   └── navigation-hud.ts           # NEW - progress/health display
├── data/
│   ├── assets.json                 # Enhanced - new asset references
│   └── minigames.json              # NEW - ocean navigation config
├── utils/
│   ├── storage.ts                  # NEW - LocalStorage wrapper
│   └── object-pool.ts              # NEW - performance optimization
└── types/
    └── game.d.ts                   # Enhanced - new type definitions

public/
└── assets/
    └── sprites/
        ├── hazards/                # NEW - rock, wave, storm sprites
        └── collectibles/           # NEW - seashell, wood sprites
```

**Structure Decision**: This follows the established single-project structure with Phaser scenes. The ocean navigation mini-game is a new scene that builds on the existing `OceanScene` foundation. Entity classes represent game objects, systems handle core algorithms (spawning, collision), components provide UI elements, and data files drive configuration.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations detected. All design decisions align with constitution principles.
