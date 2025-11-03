# Contract: OceanNavigationScene

**File**: `src/scenes/ocean-navigation-scene.ts`  
**Type**: Phaser Scene  
**Purpose**: Main scene orchestrating the ocean navigation mini-game

## Public Interface

### Scene Key
```typescript
static readonly KEY = 'OceanNavigationScene';
```

### Scene Lifecycle Methods

#### `init(data?: SceneData): void`
Called when scene is started via `scene.start()`.

**Parameters:**
- `data.fromScene?: string` - The scene that launched this mini-game
- `data.difficulty?: number` - Optional starting difficulty multiplier (default: 1.0)

**Responsibilities:**
- Store reference to previous scene for return navigation
- Initialize session parameters
- Reset all game state

**Postconditions:**
- `this.session` initialized with default values
- Previous scene reference stored for completion/failure navigation

---

#### `preload(): void`
Load all assets required for the mini-game.

**Responsibilities:**
- Load hazard sprites (rock, wave, storm)
- Load collectible sprites (seashell, wood)
- Load audio effects (collision, collection)
- Load UI assets (health indicator, progress bar)

**Postconditions:**
- All assets available for use in `create()`
- Loading progress displayed to player
- Graceful fallback if assets missing (per Asset Independence principle)

---

#### `create(): void`
Initialize game objects and systems.

**Responsibilities:**
- Create ocean background (reuse from 001-ocean-raft-foundation)
- Instantiate raft entity with health system
- Initialize ProceduralSpawner system
- Initialize CollisionDetector system
- Initialize DifficultyScaler system
- Set up UI (NavigationHUD)
- Configure physics (Arcade Physics)
- Set up input handlers (keyboard/touch)
- Start session timer

**Postconditions:**
- All game systems operational
- Raft visible and controllable
- Session status set to 'in-progress'
- First objects spawned on right edge
- UI displays initial state (3/3 health, 0 shells)

---

#### `update(time: number, delta: number): void`
Main game loop executed every frame.

**Parameters:**
- `time` - Total elapsed time since game start (milliseconds)
- `delta` - Time since last frame (milliseconds)

**Responsibilities:**
1. Update session progress:
   - Increment `elapsedTime`
   - Calculate `distanceTraveled`
   - Update `scrollSpeed` based on difficulty
2. Update difficulty parameters via DifficultyScaler
3. Update ProceduralSpawner (spawn new objects, despawn off-screen)
4. Move all objects leftward at scroll speed
5. Update raft position (vertical movement only)
6. Process collision detection via CollisionDetector
7. Update UI (health, shells, progress)
8. Check completion conditions
9. Handle invulnerability timer

**Postconditions:**
- All game objects positions updated
- Collisions processed and effects applied
- Session state reflects current progress
- Scene transitions triggered if session complete/failed

---

### Public Methods

#### `handleHazardCollision(raft: Raft, hazard: OceanHazard): void`
Called by CollisionDetector when raft collides with hazard.

**Parameters:**
- `raft` - The player's raft entity
- `hazard` - The hazard that was hit

**Preconditions:**
- `raft.isInvulnerable === false`
- `hazard.isActive === true`
- `hazard.hasCollided === false`

**Responsibilities:**
- Apply damage to raft: `raft.health -= hazard.damage`
- Mark hazard as collided: `hazard.hasCollided = true`
- Trigger invulnerability: `raft.isInvulnerable = true`, set timer
- Play collision audio/visual feedback
- Update damage counter: `session.damagesTaken++`
- Check for raft destruction: if `raft.health <= 0`, trigger failure

**Postconditions:**
- Raft health reduced by hazard damage amount
- Invulnerability active for 500ms
- Visual feedback displayed (raft flashing, particle effect)
- Session transitions to 'failure' if health reaches 0

**Side Effects:**
- Audio: Play collision sound effect
- Visual: Raft sprite flashes red, damage particle effect
- UI: Health indicator updates

---

#### `handleCollectiblePickup(raft: Raft, collectible: Collectible): void`
Called by CollisionDetector when raft collects item.

**Parameters:**
- `raft` - The player's raft entity
- `collectible` - The collectible that was picked up

**Preconditions:**
- `collectible.isCollected === false`
- `collectible.isActive === true`

**Responsibilities:**
- Mark collectible as collected: `collectible.isCollected = true`
- Apply effect based on type:
  - **Seashell**: `session.shellsCollected++`
  - **Wood**: `raft.health = Math.min(raft.health + 1, raft.maxHealth)` (if not at max)
- Despawn collectible immediately
- Play collection audio/visual feedback
- Update session counters

**Postconditions:**
- Collectible removed from game
- Session shell count or raft health updated
- Visual/audio feedback played

**Side Effects:**
- Audio: Play collection sound effect (different per type)
- Visual: Collectible sprite animates to UI counter (tween)
- UI: Shell counter or health indicator updates

---

#### `completeSession(success: boolean, reason: string): void`
End the current navigation session.

**Parameters:**
- `success` - Whether session completed successfully
- `reason` - Completion reason ('destination-reached', 'raft-destroyed', 'abandoned')

**Preconditions:**
- `session.status === 'in-progress'`

**Responsibilities:**
- Update session status: `session.status = success ? 'success' : 'failure'`
- Set completion reason: `session.completionReason = reason`
- If success:
  - Persist shells to LocalStorage via StorageUtil
  - Play victory audio/visual
  - Show completion screen with stats
- If failure:
  - Discard collected shells (no persistence)
  - Play failure audio/visual
  - Show retry screen
- Stop all spawning and scrolling
- Disable player input
- Wait for player acknowledgment (button press)

**Postconditions:**
- Session status finalized
- Shells persisted if successful, discarded if failed
- Player sees completion/failure screen
- Scene ready to transition back to previous scene or retry

**Side Effects:**
- LocalStorage: Write shell collection data (if success)
- Audio: Play completion/failure music
- Visual: Display modal overlay with session statistics
- Scene: Queued transition to previous scene or retry

---

#### `retrySession(): void`
Restart the mini-game from beginning.

**Responsibilities:**
- Reset all session state to initial values
- Reset raft to full health and starting position
- Clear all spawned objects
- Reset difficulty to starting parameters
- Restart session timer

**Postconditions:**
- Game state identical to fresh `create()` call
- Session status set to 'in-progress'
- Player can begin navigating again

---

#### `exitToHub(): void`
Return to the previous scene (typically island hub).

**Responsibilities:**
- Stop all game systems
- Clean up all spawned objects
- Return pooled objects
- Transition scene to previous scene

**Postconditions:**
- Scene stopped
- Memory cleaned up (objects returned to pools)
- Previous scene active

---

## Internal Systems

The scene orchestrates these systems (details in separate contracts):

### ProceduralSpawner
- **Purpose**: Generate hazards and collectibles dynamically
- **Contract**: [procedural-spawner.md](./procedural-spawner.md)

### CollisionDetector
- **Purpose**: Detect and respond to collisions
- **Contract**: [collision-system.md](./collision-system.md)

### DifficultyScaler
- **Purpose**: Calculate difficulty parameters based on progress
- **Contract**: [difficulty-scaler.md](./difficulty-scaler.md)

### NavigationHUD (Component)
- **Purpose**: Display health, shells, progress to player
- **Contract**: Internal component (no separate contract)

---

## State Management

### Scene Data (Phaser Registry)
```typescript
// Accessible via this.registry
{
  'oceanNav:session': NavigationSession,
  'oceanNav:raftState': RaftState,
  'oceanNav:difficulty': DifficultyParams,
  'player:shellCollection': ShellCollection  // Persistent across all scenes
}
```

### Scene Events
```typescript
// Emitted by this scene
this.events.emit('session:started', session);
this.events.emit('session:completed', session);
this.events.emit('session:failed', session);
this.events.emit('raft:damaged', { health, damage });
this.events.emit('raft:healed', { health, healAmount });
this.events.emit('collectible:picked', { type, value });
```

---

## Dependencies

### Internal Dependencies
- `src/entities/raft.ts` - Raft entity (enhanced from 001)
- `src/entities/hazard.ts` - Base hazard class
- `src/entities/rock.ts`, `wave.ts`, `storm.ts` - Specific hazards
- `src/entities/collectible.ts` - Seashell and wood entities
- `src/systems/procedural-spawner.ts` - Spawning system
- `src/systems/collision-detector.ts` - Collision handling
- `src/systems/difficulty-scaler.ts` - Difficulty calculation
- `src/components/navigation-hud.ts` - UI display
- `src/utils/storage.ts` - LocalStorage wrapper

### External Dependencies
- `phaser` - Game engine (Arcade Physics, Scene, GameObjects)

### Data Dependencies
- `src/data/minigames.json` - Configuration parameters
- `src/data/assets.json` - Asset manifest

---

## Error Handling

### Asset Loading Failures
```typescript
// In preload()
this.load.on('loaderror', (file) => {
  console.warn(`Failed to load asset: ${file.key}`);
  // Use fallback (colored rectangle, silent audio)
});
```

### LocalStorage Failures
```typescript
// In completeSession()
try {
  StorageUtil.saveShells(session.shellsCollected);
} catch (error) {
  console.error('Failed to persist shells:', error);
  // Show warning to player but allow game to continue
  this.showStorageWarning();
}
```

### Invalid State Transitions
```typescript
// In completeSession()
if (session.status !== 'in-progress') {
  console.error('Cannot complete session: already completed');
  return; // Prevent double-completion
}
```

---

## Performance Contracts

- **Frame Rate**: Maintain 60 FPS throughout session
- **Update Time**: Scene `update()` must complete in <5ms per frame
- **Memory**: Max 50-100 active game objects at any time
- **Spawning**: Spawn max 3-5 objects per frame to avoid hitches
- **Collision**: Process all collision checks in <3ms per frame

---

## Testing Checklist

### Manual Testing
- ✅ Scene starts when launched from hub
- ✅ Assets load with progress indicator
- ✅ Raft controllable with keyboard/touch
- ✅ Objects spawn on right edge and scroll left
- ✅ Collisions with hazards reduce health correctly
- ✅ Collecting shells increments counter
- ✅ Collecting wood heals raft (if not at max health)
- ✅ Session completes after ~90 seconds
- ✅ Raft destruction triggers failure
- ✅ Shells persist on success, discarded on failure
- ✅ Retry functionality works correctly
- ✅ Exit returns to previous scene

### Edge Cases
- ✅ Multiple simultaneous collisions handled correctly
- ✅ Invulnerability prevents double-damage
- ✅ Wood collection fails gracefully at max health
- ✅ Session can't be completed twice
- ✅ LocalStorage failure doesn't crash game
- ✅ Missing assets fall back to placeholders

---

## Version History

- **1.0**: Initial contract (Phase 1 - November 3, 2025)
