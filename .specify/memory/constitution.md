<!--
Sync Impact Report:
Version: 1.0.0 (Initial Constitution)
Modified Principles: N/A (Initial creation)
Added Sections: All sections (initial creation)
Removed Sections: None
Templates Status:
  ✅ plan-template.md - Verified compatible
  ✅ spec-template.md - Verified compatible
  ✅ tasks-template.md - Verified compatible
  ✅ checklist-template.md - Verified compatible
  ✅ agent-file-template.md - Verified compatible
Command Prompts Status:
  ✅ All command prompts reviewed - No agent-specific references found
Follow-up TODOs: None
-->

# Spirit of the Wayfinder Constitution

## Core Principles

### I. Scene-First Architecture

All game functionality MUST be organized into self-contained Phaser scenes. Each scene represents a distinct gameplay mode or screen with clear entry/exit points. Scenes MUST be independently testable and developable.

**Rules:**
- Each scene lives in its own TypeScript file under `src/scenes/`
- Scene transitions use Phaser's scene manager exclusively
- Shared state managed through the registry or data manager
- No direct scene-to-scene dependencies (use events or registry)

**Rationale:** Scene-based architecture enables parallel development, simplifies testing, and aligns with Phaser's design philosophy. This allows multiple team members to work on different gameplay modes simultaneously without conflicts.

### II. Data-Driven Design

Game content (dialogues, entities, upgrades, mini-games) MUST be defined in JSON/TypeScript configuration files, not hardcoded in scene logic. Configuration files are the single source of truth for all game data.

**Rules:**
- All NPC dialogues in `src/data/dialogues.json`
- All game entities (crew, upgrades, resources) in `src/data/entities.json`
- All mini-game configurations in `src/data/minigames.json`
- Scene logic only references data files, never contains content strings
- Data schemas defined and validated with TypeScript interfaces

**Rationale:** Separating data from code enables rapid iteration, makes content accessible to non-programmers, reduces merge conflicts, and simplifies localization if needed. Content changes should never require code changes.

### III. Progressive Enhancement

Game features MUST be developed in priority order with each increment being playable. P1 features deliver a complete MVP experience. Each priority level builds upon the previous without breaking existing functionality.

**Rules:**
- P1 features = Core loop playable end-to-end (Island Hub → Sailing → One mini-game → Return)
- P2 features = Additional content and variety (more mini-games, upgrades)
- P3 features = Polish and enhancement (advanced animations, sound effects, particle effects)
- Each priority level is independently testable and shippable
- No P2 work begins until P1 is complete and validated

**Rationale:** Progressive enhancement ensures we always have a working game at any point in development. It prevents over-engineering, maintains focus on core gameplay, and allows for early playtesting and feedback.

### IV. Asset Independence

All game assets (sprites, audio, fonts) MUST be referenced through a centralized asset manifest. Asset loading happens once per scene with proper error handling. Missing assets MUST NOT crash the game.

**Rules:**
- All asset paths defined in `src/data/assets.json`
- Asset loading managed by dedicated AssetLoader utility
- Graceful fallbacks for missing assets (colored rectangles, default sounds, system fonts)
- Asset keys referenced as TypeScript constants, never as magic strings
- All assets committed to repository under `public/assets/`

**Rationale:** Centralized asset management prevents broken references, enables graceful degradation during development, and makes it easy to swap or update assets. This is critical for a game jam where assets may arrive late or change frequently.

### V. Browser-First Development

The game MUST run in modern web browsers without plugins. Development and testing happen in the browser. Performance targets: 60 FPS on mid-range devices, responsive within 100ms of user input.

**Rules:**
- Phaser 3 with WebGL/Canvas rendering
- TypeScript for type safety and developer experience
- Vite for fast development server and hot module replacement
- No server-side requirements for gameplay (static hosting compatible)
- Local storage for save data persistence
- All testing done in actual browser environments (Chrome, Firefox, Safari)

**Rationale:** Browser-first ensures maximum accessibility and reach. Static deployment simplifies hosting and distribution. Local storage enables offline play. HMR accelerates iteration during development.

### VI. Accessibility and Inclusivity

The game MUST be playable by both toddlers and adults. Controls must be simple (tap/click primary, optional keyboard). Visual clarity prioritized over detail. All gameplay mechanics learnable through play without external documentation.

**Rules:**
- Single primary input method: tap/click (with optional keyboard support)
- Large, clearly defined interactive areas (minimum 44x44px touch targets)
- High contrast visuals with clear foreground/background separation
- Tutorial embedded in first playthrough (no separate tutorial mode)
- No text required to play core gameplay (icons and visual feedback primary)
- Colorblind-friendly palettes and patterns

**Rationale:** Accessibility requirements ensure the widest possible audience and align with GitHub Game Off's community values. Simple controls reduce barrier to entry while still allowing depth for experienced players.

## Technical Standards

### Technology Stack

**Core:**
- **Engine:** Phaser 3.80+ (latest stable)
- **Language:** TypeScript 5.x (strict mode enabled)
- **Build Tool:** Vite 5.x
- **Package Manager:** npm or pnpm

**Required Dependencies:**
- `phaser` - Game engine
- `typescript` - Type safety
- `vite` - Build tooling

**Development Dependencies:**
- ESLint + TypeScript plugin - Code quality
- Prettier - Code formatting
- Optional: Vitest for unit testing (if testing requested)

**Constraints:**
- Bundle size target: <5MB initial load (excluding large audio files)
- No server-side processing required for gameplay
- Compatible with static hosting (GitHub Pages, Netlify, Vercel)

### Performance Requirements

**Target Performance:**
- 60 FPS during gameplay on mid-range devices (iPhone 11, equivalent Android)
- <100ms response time to user input
- <3 second initial load time on broadband connection
- <10MB total asset download (compressed)

**Performance Rules:**
- Object pooling for frequently created/destroyed objects (projectiles, particles)
- Texture atlases for all sprites (max 2048x2048 per atlas)
- Audio compressed as Web Audio API compatible formats
- Lazy loading for non-critical assets (load mini-game assets on demand)
- Profile before optimizing (no premature optimization)

### Code Quality Standards

**Mandatory:**
- TypeScript strict mode enabled
- ESLint rules enforced (no warnings allowed)
- Prettier formatting applied to all code
- All public functions and classes have TSDoc comments
- No `any` types without explicit justification comment

**File Organization:**
```
src/
├── scenes/          # Phaser scenes (one file per scene)
├── entities/        # Game entity classes (Player, Boat, NPC, etc.)
├── components/      # Reusable game components (HUD, DialogueBox, etc.)
├── data/            # JSON configuration files
├── utils/           # Utility functions and helpers
├── types/           # TypeScript type definitions
└── main.ts          # Entry point and Phaser game config
```

**Naming Conventions:**
- Scenes: PascalCase ending in `Scene` (e.g., `IslandHubScene`, `SailingScene`)
- Classes: PascalCase (e.g., `AssetLoader`, `DialogueManager`)
- Files: Match class name or be descriptive kebab-case (e.g., `asset-loader.ts`)
- Constants: SCREAMING_SNAKE_CASE (e.g., `MAX_CREW_SIZE`, `SAIL_SPEED`)

## Development Workflow

### Feature Development Process

1. **Specification:** Feature defined in user story format with acceptance criteria
2. **Planning:** Technical approach documented with file paths and dependencies
3. **Implementation:** Code written following scene-first and data-driven principles
4. **Manual Testing:** Feature tested in browser across target devices
5. **Integration:** Feature merged and validated in context of full game

**Testing Philosophy:**
- Manual browser testing is primary validation method
- Automated unit tests are OPTIONAL (only if explicitly requested)
- Integration testing via actual gameplay walkthroughs
- Playtesting with target audience (toddlers and adults) if possible

### Git Workflow

**Branch Strategy:**
- `main` - Always stable and playable
- Feature branches: `###-feature-name` format (e.g., `001-island-hub`)
- Short-lived branches (merge within 1-2 days)

**Commit Standards:**
- Conventional commits format: `type(scope): description`
- Types: `feat`, `fix`, `refactor`, `style`, `docs`, `chore`
- Example: `feat(sailing): add boat steering controls`
- Commits should be atomic (single logical change)

### Code Review Requirements

**Before Merge:**
- Code follows TypeScript strict mode with no errors
- ESLint passes with no warnings
- Feature is manually tested in browser
- Assets are properly referenced and load correctly
- Performance targets met (60 FPS maintained)
- Documentation updated if API changes

**Complexity Justification Required For:**
- Adding new external dependencies (justify over vanilla implementation)
- Creating additional scenes beyond planned structure
- Implementing custom physics (when Phaser built-in may suffice)
- Performance optimizations that reduce code clarity

## Governance

### Amendment Process

1. **Proposal:** Amendment drafted with clear rationale and impact analysis
2. **Review:** Template and command files reviewed for compatibility
3. **Version Update:** Constitution version incremented per semantic versioning
4. **Documentation:** Sync Impact Report generated listing all changes
5. **Propagation:** Related templates and guidance files updated

### Versioning Policy

**Semantic Versioning (MAJOR.MINOR.PATCH):**
- **MAJOR:** Removing/redefining core principles (e.g., removing scene-first architecture)
- **MINOR:** Adding new principles or expanding guidance (e.g., adding security requirements)
- **PATCH:** Clarifications, wording improvements, typo fixes

### Compliance and Enforcement

- All specifications and plans MUST reference constitution principles
- Constitution Check section in plan.md validates compliance
- Violations require explicit justification in Complexity Tracking table
- This constitution supersedes all other development practices
- Runtime development guidance provided through agent-specific files

### Related Documentation

- Technical context guidance: `.specify/templates/plan-template.md`
- User story format: `.specify/templates/spec-template.md`
- Task organization: `.specify/templates/tasks-template.md`
- Runtime agent guidance: `.specify/templates/agent-file-template.md`

**Version**: 1.0.0 | **Ratified**: 2025-11-02 | **Last Amended**: 2025-11-02
