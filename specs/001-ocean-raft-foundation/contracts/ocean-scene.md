# API Contract: OceanScene

**Entity**: OceanScene (Phaser.Scene)  
**Purpose**: Main game scene managing ocean environment and player raft  
**Lifecycle**: Singleton scene active during gameplay

---

## Public Interface

### Constructor

```typescript
class OceanScene extends Phaser.Scene {
  constructor()
}
```

**Purpose**: Initialize scene with unique key for Phaser scene manager

**Parameters**: None (Phaser manages scene lifecycle)

**Postconditions**:
- Scene registered with key `'ocean'`
- Scene ready for preload/create lifecycle

---

### preload()

```typescript
preload(): void
```

**Purpose**: Load all assets required for ocean scene (ocean background, raft sprite)

**Preconditions**: Scene initialized by Phaser

**Side Effects**:
- Loads assets from `src/data/assets.json` manifest
- Registers error handler for missing assets
- Updates `assetErrors` Map on load failures

**Postconditions**:
- All assets loaded or errors tracked
- Ready to transition to create phase

**Performance**: Must complete within 3s target (SC-001)

**Error Handling**: Missing assets logged, tracked in `assetErrors`, gameplay continues

---

### create()

```typescript
create(): void
```

**Purpose**: Initialize game objects, input handlers, and event listeners

**Preconditions**: preload() completed

**Side Effects**:
- Creates ocean TileSprite filling viewport
- Instantiates Raft entity at center
- Creates cursor and WASD input objects
- Registers blur/focus/visibility event handlers

**Postconditions**:
- Ocean background visible and ready to animate (FR-001)
- Raft visible on ocean (FR-003)
- Input system ready to accept commands (FR-004)
- Pause handlers registered (FR-016, FR-018)

**Error Handling**: 
- Falls back to colored rectangles if sprites missing
- Logs warnings for asset failures

---

### update(time: number, delta: number)

```typescript
update(time: number, delta: number): void
```

**Purpose**: Main game loop - process input, update entities, animate ocean

**Parameters**:
- `time`: Total elapsed time since game start (ms)
- `delta`: Time since last frame (ms)

**Preconditions**: 
- create() completed
- Scene not paused

**Side Effects**:
- Reads input state from cursors/WASD
- Updates raft velocity based on input (FR-005 to FR-008)
- Applies velocity to raft position
- Clamps raft position to viewport bounds (FR-015)
- Scrolls ocean TileSprite for wave animation (FR-002)

**Postconditions**:
- Raft moved according to input
- Ocean animated
- All entities ready for next frame render

**Performance**: 
- Must execute within 16.67ms for 60 FPS (SC-002)
- Input-to-position change <100ms (SC-003)

**Validation**:
- Raft position clamped: `[0, viewport.width] x [0, viewport.height]`
- Diagonal movement normalized to maintain speed (FR-011)

---

## Private/Internal Methods

### clearInputState()

```typescript
private clearInputState(): void
```

**Purpose**: Reset all input velocity to zero

**Called By**: Blur and visibility change handlers

**Side Effects**: Sets raft velocityX and velocityY to 0

**Postconditions**: Raft stops moving immediately (FR-016)

---

### handlePause()

```typescript
private handlePause(): void
```

**Purpose**: Pause scene and clear input when window loses focus

**Called By**: blur event handler

**Side Effects**:
- Calls `this.scene.pause()`
- Calls `clearInputState()`

**Postconditions**: 
- Scene update loop stopped (FR-018)
- Input cleared (FR-016)

---

### handleResume()

```typescript
private handleResume(): void
```

**Purpose**: Resume scene when window regains focus

**Called By**: focus event handler

**Side Effects**: Calls `this.scene.resume()`

**Postconditions**: Scene update loop active again

---

## Input Contract

### Keyboard Input Mapping

| Key(s) | Action | Functional Requirement |
|--------|--------|------------------------|
| Left Arrow, A | Move raft left | FR-005 |
| Right Arrow, D | Move raft right | FR-006 |
| Up Arrow, W | Move raft up | FR-007 |
| Down Arrow, S | Move raft down | FR-008 |

**Input Behavior**:
- Keys can be held for continuous movement
- Multiple keys can be pressed simultaneously (FR-010)
- Releasing key stops movement in that direction (FR-009)
- All input cleared on window blur (FR-016)
- Input accepted immediately without debouncing (FR-017)

**Input State Reading**:
```typescript
const isLeftPressed = this.cursors.left.isDown || this.wasd.left.isDown;
// Similar for other directions
```

---

## Event Contracts

### game.events 'blur'

**When**: Window loses focus

**Handler**: `handlePause()`

**Contract**: Must pause scene and clear input state (FR-016, FR-018)

---

### game.events 'focus'

**When**: Window regains focus

**Handler**: `handleResume()`

**Contract**: Must resume scene update loop

---

### document 'visibilitychange'

**When**: Tab/window minimized or hidden

**Handler**: Check `document.hidden`, call `handlePause()` if hidden

**Contract**: Must pause when minimized (FR-18)

---

### load 'loaderror'

**When**: Asset fails to load during preload

**Handler**: Log warning, add to `assetErrors` Map

**Contract**: Must not crash game, enable fallback rendering

---

## State Contract

### Scene State Diagram

```
   [INIT]
     ↓
 preload()
     ↓
  create()
     ↓
  [ACTIVE] ←────┐
     ↓          │
  update() ─────┘
     ↓
 [PAUSED] (on blur/minimize)
     ↓
  [RESUME] (on focus) → back to [ACTIVE]
```

**State Invariants**:
- ACTIVE: update() called every frame, input processed, raft can move
- PAUSED: update() not called, input cleared, animations stopped
- No state transition failures allowed

---

## Performance Contract

| Metric | Target | Functional Requirement | Success Criteria |
|--------|--------|------------------------|------------------|
| Frame Rate | 60 FPS | Implicit in smooth animation | SC-002 |
| Input Latency | <100ms | FR-017 | SC-003 |
| Load Time | <3s | FR-012 | SC-001 |
| Update Execution | <16.67ms per frame | Required for 60 FPS | SC-002 |

**Performance Guarantees**:
- Ocean TileSprite scrolling: O(1) operation, no FPS impact
- Raft movement: O(1) position update, negligible overhead
- Input processing: O(1) key state checks, <1ms
- Boundary clamping: O(1) Math.clamp, <1ms

---

## Error Handling Contract

| Error Condition | Response | Requirement |
|-----------------|----------|-------------|
| Asset load failure | Log warning, use colored rectangle fallback | Principle IV |
| Invalid raft position | Clamp to valid bounds | FR-15 |
| Multiple simultaneous inputs | Accept all, normalize diagonal velocity | FR-010, FR-017 |
| Window resize | Ocean TileSprite scales automatically | FR-013 |
| Focus loss during input | Clear input state, pause scene | FR-016, FR-018 |

**No Crash Guarantee**: Scene must remain playable under all error conditions

---

## Testing Contract

### Manual Test Scenarios

1. **Ocean Renders**: Launch game, verify ocean visible and animating
2. **Raft Visible**: Verify raft sprite appears on ocean
3. **Movement**: Press arrow/WASD keys, verify raft moves in correct directions
4. **Boundaries**: Move raft to edge, verify it stops at viewport boundary
5. **Diagonal**: Press two keys simultaneously, verify smooth diagonal movement
6. **Focus Loss**: Press key, blur window, verify raft stops
7. **Pause**: Minimize window, verify scene pauses
8. **Resume**: Restore window, verify scene resumes
9. **Missing Asset**: Remove raft.png, verify colored rectangle fallback
10. **Resize**: Resize browser window, verify ocean scales correctly

**Success Criteria Coverage**:
- SC-001: Load time <3s (test with DevTools Network throttling)
- SC-002: 60 FPS (test with DevTools Performance profiler)
- SC-003: Input response <100ms (test with console.time)
- SC-004: Navigate to any position within 5s (manual timing)
- SC-005: Resize without crash (manual resize test)
- SC-006: All directional inputs work (4-direction test)
- SC-007: Smooth movement (visual observation, no jitter)
- SC-008: 5 min stability test (leave game running)

---

## Dependencies

### External Dependencies

- `phaser`: ^3.80.0 (Phaser.Scene base class, game objects, input system)

### Internal Dependencies

- `src/entities/raft.ts`: Raft class for entity management
- `src/data/assets.json`: Asset manifest for loading
- `src/types/game.d.ts`: TypeScript type definitions

### Browser APIs

- `document.visibilitychange`: For pause on minimize (FR-018)
- `window` blur/focus events: For input clearing (FR-016)
- `performance.now()`: For performance monitoring (optional)

---

## Version

**Contract Version**: 1.0.0  
**Feature**: 001-ocean-raft-foundation  
**Status**: Stable (foundation feature)  
**Breaking Changes**: None (initial contract)

---

## Future Extensions

This contract is designed to be extended by future features:

**P2 Extensions** (not in this contract):
- Collision detection methods for collectibles
- Scene transition methods to IslandHubScene
- HUD overlay for displaying resources

**P3 Extensions** (not in this contract):
- Particle effect spawning for wake trails
- Audio playback for ocean ambient sounds
- Advanced input (touch controls, gamepad)

**Backward Compatibility**: All extensions must maintain this foundation contract unchanged
