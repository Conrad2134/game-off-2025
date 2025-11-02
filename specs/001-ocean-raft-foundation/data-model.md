# Data Model: Ocean Raft Foundation

**Feature**: 001-ocean-raft-foundation  
**Date**: 2025-11-02  
**Status**: Complete

## Overview

This feature introduces three primary entities: **OceanScene** (the game scene container), **Raft** (the player's controllable entity), and **InputState** (captures and manages player input). The data model is intentionally minimal for the foundation layer, establishing patterns that future features will extend.

---

## Entity Definitions

### 1. OceanScene

**Type**: Phaser.Scene (game scene container)

**Purpose**: Main game scene that manages the ocean environment, raft entity, input handling, and game loop.

**Fields**:

| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| `ocean` | Phaser.GameObjects.TileSprite | Animated ocean background | Required, must fill viewport |
| `raft` | Raft | Player-controlled raft entity | Required, must be instantiated in create() |
| `cursors` | Phaser.Types.Input.Keyboard.CursorKeys | Arrow key input state | Required, created in create() |
| `wasd` | Object | WASD key input state | Required, created in create() |
| `isPaused` | boolean | Whether scene is paused | Default: false |
| `assetErrors` | Map<string, boolean> | Tracks failed asset loads | Default: empty Map |

**Relationships**:
- Contains 1 Raft entity (composition)
- Manages InputState through cursors and wasd fields
- Owns ocean background TileSprite

**State Transitions**:
```
[Preload] → [Create] → [Running] ⇄ [Paused]
                            ↓
                        [Shutdown]
```

- **Preload**: Load assets, register error handlers
- **Create**: Instantiate ocean, raft, input handlers
- **Running**: Process input, update entities, render
- **Paused**: No input processing, animations stopped (triggered by blur/minimize)
- **Shutdown**: Clean up scene (when transitioning to other scenes in future)

**Lifecycle Methods**:
- `preload()`: Load ocean and raft assets
- `create()`: Initialize ocean, raft, input, event listeners
- `update(time, delta)`: Process input, move raft, update ocean animation

---

### 2. Raft

**Type**: Game Entity (TypeScript class)

**Purpose**: Represents the player's controllable raft with position, movement, and visual representation.

**Fields**:

| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| `sprite` | Phaser.GameObjects.Sprite \| Phaser.GameObjects.Rectangle | Visual representation | Required, created in constructor |
| `x` | number | X-axis position (pixels) | Must be within [0, viewport width] |
| `y` | number | Y-axis position (pixels) | Must be within [0, viewport height] |
| `speed` | number | Movement speed (pixels/second) | Constant: 200, must be > 0 |
| `velocityX` | number | Current X-axis velocity | Range: [-speed, +speed] |
| `velocityY` | number | Current Y-axis velocity | Range: [-speed, +speed] |
| `displayWidth` | number | Visual width (pixels) | Default: 64, must be > 0 |
| `displayHeight` | number | Visual height (pixels) | Default: 32, must be > 0 |

**Relationships**:
- Owned by OceanScene (composition)
- No relationships with other entities (foundation layer)

**State Transitions**:
```
[Idle] ⇄ [Moving]
```

- **Idle**: velocityX = 0, velocityY = 0 (no input active)
- **Moving**: velocityX ≠ 0 or velocityY ≠ 0 (directional input active)

**Methods**:

```typescript
constructor(scene: Phaser.Scene, x: number, y: number, texture?: string)
// Creates raft at position with optional texture, falls back to colored rectangle

setVelocity(vx: number, vy: number): void
// Sets velocity for current frame, normalized if diagonal

update(delta: number, bounds: { width: number, height: number }): void
// Updates position based on velocity, clamps to bounds

getPosition(): { x: number, y: number }
// Returns current raft position

getBounds(): Phaser.Geom.Rectangle
// Returns collision bounds for future features
```

**Validation Rules**:
- Position must remain within viewport boundaries (enforced by clamping)
- Speed must be consistent regardless of direction (diagonal normalized)
- Velocity components must not exceed speed constant

---

### 3. InputState

**Type**: Data Structure (captured from Phaser input system)

**Purpose**: Represents the current state of player directional input from keyboard.

**Fields**:

| Field | Type | Description | Validation |
|-------|------|-------------|------------|
| `left` | boolean | Left directional input active | Default: false |
| `right` | boolean | Right directional input active | Default: false |
| `up` | boolean | Up directional input active | Default: false |
| `down` | boolean | Down directional input active | Default: false |

**Relationships**:
- Read by OceanScene in update loop
- Derived from cursors and wasd key states
- Applied to Raft velocity

**State Transitions**:
```
[No Input] → [Directional Input] → [No Input]
     ↓                ↓                  ↓
[Blur Event] → [All Cleared] ← [Pause Event]
```

- **No Input**: All directional booleans false
- **Directional Input**: One or more directional booleans true
- **All Cleared**: Forced to all false on blur/pause events (FR-016, FR-018)

**Validation Rules**:
- All inputs cleared when window loses focus
- Multiple simultaneous inputs allowed (for diagonal movement)
- Input state read every frame in update loop

---

## Configuration Data

### AssetManifest

**Type**: JSON configuration file at `src/data/assets.json`

**Purpose**: Centralized definition of all game assets (sprites, audio, etc.)

**Schema**:

```typescript
interface AssetManifest {
  sprites: {
    [key: string]: {
      path: string;      // Relative path from public/
      width?: number;    // Optional width for spritesheets
      height?: number;   // Optional height for spritesheets
    }
  };
  audio?: {
    [key: string]: {
      path: string;
      volume?: number;   // 0-1, default 1
    }
  };
}
```

**Example**:

```json
{
  "sprites": {
    "ocean": {
      "path": "assets/sprites/ocean-tile.png"
    },
    "raft": {
      "path": "assets/sprites/raft.png",
      "width": 64,
      "height": 32
    }
  }
}
```

**Validation Rules**:
- All paths must be relative to `public/` directory
- Asset keys must be unique within category
- Missing assets trigger fallback rendering (colored rectangles)

---

### GameConfig

**Type**: TypeScript constants in `src/main.ts`

**Purpose**: Game-wide configuration for Phaser engine and performance targets

**Fields**:

| Field | Type | Description | Value |
|-------|------|-------------|-------|
| `GAME_WIDTH` | number | Viewport width (pixels) | 1024 |
| `GAME_HEIGHT` | number | Viewport height (pixels) | 768 |
| `TARGET_FPS` | number | Target frame rate | 60 |
| `RAFT_SPEED` | number | Raft movement speed (px/s) | 200 |
| `OCEAN_SCROLL_X` | number | Ocean horizontal scroll speed | 0.5 |
| `OCEAN_SCROLL_Y` | number | Ocean vertical scroll speed | 0.2 |

**Validation Rules**:
- All numeric values must be positive
- TARGET_FPS aligns with SC-002 success criteria
- RAFT_SPEED affects SC-003 (input response) and SC-004 (navigation time)

---

## Data Flow

### Input → Movement Flow

```
1. User presses arrow/WASD key
   ↓
2. Phaser captures key state in cursors/wasd objects
   ↓
3. OceanScene.update() reads InputState
   ↓
4. InputState converted to velocity values
   ↓
5. Diagonal movement normalized (multiply by 0.707)
   ↓
6. Raft.setVelocity() called with velocity
   ↓
7. Raft.update() applies velocity to position
   ↓
8. Position clamped to viewport boundaries
   ↓
9. Sprite position updated, rendered next frame
```

**Performance**: This flow executes every frame (16.67ms at 60 FPS), meeting <100ms response requirement.

### Asset Loading Flow

```
1. OceanScene.preload() loads assetManifest
   ↓
2. Parse JSON and iterate over asset entries
   ↓
3. Call this.load.image() for each sprite
   ↓
4. Phaser loader fetches assets asynchronously
   ↓
5. On success: Asset available by key
   On error: assetErrors Map updated
   ↓
6. OceanScene.create() checks assetErrors
   ↓
7. Use sprite if loaded, fallback rectangle if error
   ↓
8. Game continues regardless of asset state
```

**Graceful Degradation**: Missing assets do not block gameplay (Principle IV).

---

## Future Extensions

This foundation data model is designed to be extended by future features:

**P2 Features** (not in this spec):
- **Collectibles**: New entity type with position, sprite, collision detection
- **NPCs**: New entity type with dialogue data, position, interaction radius
- **Upgrades**: New data structures for raft enhancements (speed, capacity)

**P3 Features** (not in this spec):
- **Save Data**: Persistence layer for game state (LocalStorage integration)
- **Particle Effects**: Additional visual entities for wake trails, splashes
- **Audio Manager**: Centralized sound effect and music management

**Extension Points**:
- Raft class can be extended with collision detection methods
- OceanScene can transition to other scenes (IslandHubScene, SailingScene)
- AssetManifest can be expanded with audio, fonts, JSON data files
- InputState can be extended with mouse/touch events

---

## Validation Summary

**Entity Completeness**: All entities from spec's "Key Entities" section are modeled:
- ✅ Ocean Scene (OceanScene entity)
- ✅ Raft (Raft entity)
- ✅ Player Input (InputState structure)

**Functional Requirements Coverage**:
- FR-001 to FR-003: OceanScene with ocean TileSprite
- FR-004 to FR-011: InputState and Raft movement logic
- FR-012 to FR-013: OceanScene initialization and resize handling
- FR-014 to FR-015: Raft boundary clamping
- FR-016 to FR-018: InputState clearing, scene pause handling

**Constitution Alignment**:
- Scene-First: OceanScene is self-contained entity
- Data-Driven: AssetManifest and GameConfig externalize configuration
- Asset Independence: Assets referenced through manifest, fallbacks defined

All data model entities are implementation-ready and traceable to requirements.
