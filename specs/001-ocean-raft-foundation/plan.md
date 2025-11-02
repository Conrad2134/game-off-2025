# Implementation Plan: Ocean Raft Foundation

**Branch**: `001-ocean-raft-foundation` | **Date**: 2025-11-02 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-ocean-raft-foundation/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Create a foundational Phaser 3 game with an animated ocean scene and a player-controlled raft that can move in four cardinal directions (left, right, up, down). This establishes the core scene architecture, input handling, and movement mechanics that all subsequent features will build upon. The game must run at 60 FPS in modern web browsers with responsive controls (<100ms input response).

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode enabled)  
**Primary Dependencies**: Phaser 3.80+, Vite 5.x  
**Storage**: Local Storage (for future save data persistence)  
**Testing**: Manual browser testing (Chrome, Firefox, Safari)  
**Target Platform**: Web browsers (desktop focus, modern WebGL/Canvas support)  
**Project Type**: Single Phaser 3 game project (web-based)  
**Performance Goals**: 60 FPS gameplay, <100ms input response, <3s initial load  
**Constraints**: <5MB bundle size, <10MB total assets, static hosting compatible, no server-side processing  
**Scale/Scope**: Single game scene, 1 player entity, 4-directional movement, foundation for future expansion

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Status**: ✅ PASS - All principles compliant after Phase 1 design

### Principle I: Scene-First Architecture
✅ **COMPLIANT**: Feature implements a single ocean scene (`OceanScene`) with self-contained game logic. Scene design documented in `contracts/ocean-scene.md` with clear lifecycle (preload → create → update). Scene lives in `src/scenes/ocean-scene.ts` following the prescribed pattern.

### Principle II: Data-Driven Design
✅ **COMPLIANT**: Asset paths externalized to `src/data/assets.json` manifest (see `contracts/asset-manifest.md`). Configuration constants defined for movement speed, ocean scrolling, and viewport dimensions. Future features will extend this with dialogues and entity data.

### Principle III: Progressive Enhancement
✅ **COMPLIANT**: This is the P1 foundation feature. All requirements are priority 1 (ocean rendering, raft display, movement controls). No P2/P3 work included. Design supports future extensions without breaking changes (documented in all contracts).

### Principle IV: Asset Independence
✅ **COMPLIANT**: Centralized asset manifest implemented (`src/data/assets.json` per `contracts/asset-manifest.md`). Graceful fallback to colored rectangles for missing assets (no crash guarantee). Asset keys referenced through TypeScript constants. All requirements from research.md sections 1-2 satisfied.

### Principle V: Browser-First Development
✅ **COMPLIANT**: Phaser 3.80+ + TypeScript 5.x + Vite 5.x stack addresses browser-first requirement. No server-side processing. Static hosting compatible. Targets 60 FPS and <100ms input response per performance contract. HMR enabled via Vite for fast iteration.

### Principle VI: Accessibility and Inclusivity
✅ **COMPLIANT**: Keyboard controls (arrow keys + WASD) per `contracts/ocean-scene.md` input contract. Visual-first gameplay with high-contrast ocean and raft. No text required for core movement. Large interactive area (entire viewport). Toddler and adult playable.

**Phase 1 Re-Evaluation:**
- ✅ All clarifications from Phase 0 resolved (asset loading, fallbacks, input handling)
- ✅ All constitution principles fully addressed in design artifacts
- ✅ No violations requiring complexity justification table
- ✅ Design validated against all six core principles
- ✅ Ready to proceed to Phase 2 (task generation via `/speckit.tasks`)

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
│   └── ocean-scene.ts       # Main game scene with ocean + raft
├── entities/
│   └── raft.ts              # Raft entity with position and movement
├── components/              # (Reserved for future UI components)
├── data/
│   └── assets.json          # Centralized asset manifest
├── utils/
│   └── asset-loader.ts      # Asset loading utility with fallbacks
├── types/
│   └── game.d.ts            # TypeScript type definitions
└── main.ts                  # Entry point and Phaser game config

public/
└── assets/
    ├── sprites/
    │   ├── ocean-tile.png   # Ocean background tile (or animated sprite)
    │   └── raft.png         # Raft sprite
    └── placeholder/         # Fallback colored rectangles

tests/                       # (Manual browser testing primary method)
└── manual/
    └── test-scenarios.md    # Manual test checklist

vite.config.ts               # Vite configuration
tsconfig.json                # TypeScript configuration
package.json                 # Dependencies and scripts
```

**Structure Decision**: Single Phaser 3 game project following scene-first architecture from constitution. All game logic organized into self-contained scenes under `src/scenes/`. Entity classes (raft) live in `src/entities/`. Asset management centralized per Principle IV. TypeScript strict mode enabled. Vite provides HMR for fast iteration.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
