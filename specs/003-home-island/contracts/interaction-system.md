# Contract: InteractionSystem

**Feature**: 003-home-island  
**Date**: November 3, 2025  
**Type**: Game System Contract

## Overview

The `InteractionSystem` manages proximity detection between the player and interactable entities (NPCs and stalls). It determines which entities are within interaction range, prioritizes the nearest entity, and provides the interface for triggering interactions.

---

## Class Definition

```typescript
export class InteractionSystem {
  constructor(
    scene: Phaser.Scene,
    player: PlayerCharacter,
    config?: InteractionSystemConfig
  );
  
  update(): void;
  getNearestInteractable(): InteractableEntity | null;
  getInteractablesInRange(): InteractableEntity[];
  isInRange(entity: InteractableEntity): boolean;
  destroy(): void;
}
```

---

## Configuration

### InteractionSystemConfig

```typescript
interface InteractionSystemConfig {
  defaultRange?: number; // Default: 60 pixels (1.5 tiles)
  enableVisualFeedback?: boolean; // Default: true
  debugMode?: boolean; // Default: false
}
```

**Defaults:**
```typescript
{
  defaultRange: 60,
  enableVisualFeedback: true,
  debugMode: false
}
```

---

## Public API

### Constructor

#### `constructor(scene, player, config?)`

Creates an interaction system instance.

**Parameters:**
- `scene` (Phaser.Scene): The parent scene
- `player` (PlayerCharacter): The player entity
- `config` (InteractionSystemConfig, optional): Configuration options

**Example:**
```typescript
const interactionSystem = new InteractionSystem(this, this.player, {
  defaultRange: 60,
  enableVisualFeedback: true
});
```

---

### Update

#### `update(): void`

Called every frame to check proximity between player and interactables.

**Behavior:**
1. Get player position
2. Iterate through all interactable entities
3. Calculate distance to each entity
4. Filter entities within range
5. Identify nearest entity
6. Emit events for range changes
7. Update visual indicators (if enabled)

**Performance:**
- Time complexity: O(n) where n = number of interactable entities
- Target: <1ms for n ≤ 20

**Example:**
```typescript
update(time: number, delta: number): void {
  this.interactionSystem.update();
  
  const nearest = this.interactionSystem.getNearestInteractable();
  if (nearest) {
    // Show interaction prompt
  }
}
```

---

### Get Nearest Interactable

#### `getNearestInteractable(): InteractableEntity | null`

Returns the closest interactable entity within range, or null if none in range.

**Returns:**
```typescript
interface InteractableEntity {
  id: string;
  type: 'npc' | 'stall';
  position: { x: number; y: number };
  distance: number;
  interactionRange: number;
  reference: StationaryNPC | WanderingNPC | Stall;
}
```

**Priority Logic:**
- Only considers entities within their `interactionRange`
- Selects entity with smallest distance to player
- Returns null if no entities in range

**Example:**
```typescript
const nearest = this.interactionSystem.getNearestInteractable();
if (nearest) {
  console.log(`Nearest: ${nearest.id} at ${nearest.distance.toFixed(2)}px`);
}
```

---

### Get All Interactables in Range

#### `getInteractablesInRange(): InteractableEntity[]`

Returns all interactable entities currently within range (not just nearest).

**Returns:** Array of `InteractableEntity` objects, sorted by distance (closest first)

**Use Cases:**
- Debugging
- Multiple-target interactions (future feature)
- UI display of nearby entities

**Example:**
```typescript
const inRange = this.interactionSystem.getInteractablesInRange();
console.log(`${inRange.length} entities in range`);
```

---

### Check Range

#### `isInRange(entity): boolean`

Checks if a specific entity is within interaction range of the player.

**Parameters:**
- `entity` (InteractableEntity | string): Entity object or entity ID

**Returns:** `boolean` - True if within range

**Example:**
```typescript
if (this.interactionSystem.isInRange('npc-fisherman-01')) {
  console.log('Fisherman is in range');
}
```

---

### Cleanup

#### `destroy(): void`

Cleans up system resources, removes event listeners.

**Behavior:**
- Remove all event listeners
- Clear internal entity references
- Stop visual feedback (if active)

**Example:**
```typescript
shutdown(): void {
  this.interactionSystem.destroy();
}
```

---

## Distance Calculation

### Algorithm

Uses Euclidean distance for accurate proximity detection:

```typescript
const distance = Phaser.Math.Distance.Between(
  playerX,
  playerY,
  entityX,
  entityY
);

const isInRange = distance <= entity.interactionRange;
```

### Optimization Considerations

**Current Approach (Naive):**
- Calculate distance to all entities every frame
- Acceptable for n ≤ 20 entities

**Future Optimization (if needed for n > 30):**
- Spatial partitioning (quadtree)
- Only check entities in nearby grid cells
- Only recalculate when player moves

---

## Events

The system emits the following events via the scene's event emitter:

### `interaction-available`

Fired when an interactable entity enters range.

**Payload:**
```typescript
{
  entity: InteractableEntity;
  isNearest: boolean;
}
```

**Example:**
```typescript
this.events.on('interaction-available', (data) => {
  if (data.isNearest) {
    this.showInteractionPrompt(data.entity);
  }
});
```

---

### `interaction-unavailable`

Fired when an interactable entity exits range.

**Payload:**
```typescript
{
  entityId: string;
  entityType: 'npc' | 'stall';
}
```

---

### `nearest-changed`

Fired when the nearest interactable entity changes (including becoming null).

**Payload:**
```typescript
{
  previous: InteractableEntity | null;
  current: InteractableEntity | null;
}
```

**Use Case:** Update UI to highlight the interactable entity the player will interact with

---

## Integration with Entities

### Registering Entities

Entities are automatically registered when created in the scene.

**For NPCs:**
```typescript
// In HomeIslandScene.createStationaryNPCs()
this.stationaryNPCs.forEach(npc => {
  this.interactionSystem.registerEntity({
    id: npc.id,
    type: 'npc',
    getPosition: () => ({ x: npc.x, y: npc.y }),
    interactionRange: npc.interactionRange,
    isActive: () => npc.isInteractable,
    reference: npc
  });
});
```

**For Stalls:**
```typescript
// In HomeIslandScene.createStalls()
this.stalls.forEach(stall => {
  this.interactionSystem.registerEntity({
    id: stall.id,
    type: 'stall',
    getPosition: () => ({ x: stall.x, y: stall.y }),
    interactionRange: stall.interactionRange,
    isActive: () => stall.isActive,
    reference: stall
  });
});
```

---

### Entity Interface

Entities must implement this interface to be registered:

```typescript
interface RegisterableEntity {
  id: string;
  type: 'npc' | 'stall';
  getPosition: () => { x: number; y: number };
  interactionRange: number;
  isActive: () => boolean; // Can be disabled/enabled dynamically
  reference: any; // Original entity instance
}
```

---

## Visual Feedback

When `enableVisualFeedback` is true, the system manages interaction indicators.

### Indicator Display Rules

1. **In Range**: Show indicator above/near entity
2. **Nearest**: Highlight indicator (e.g., brighter color, pulsing animation)
3. **Out of Range**: Hide indicator

### Implementation

```typescript
private updateVisualFeedback(): void {
  const nearest = this.getNearestInteractable();
  
  this.registeredEntities.forEach(entity => {
    const inRange = this.isInRange(entity);
    
    if (inRange) {
      entity.reference.showIndicator();
      
      if (entity.id === nearest?.id) {
        entity.reference.highlightIndicator();
      } else {
        entity.reference.unhighlightIndicator();
      }
    } else {
      entity.reference.hideIndicator();
    }
  });
}
```

---

## Debug Mode

When `debugMode` is enabled, the system provides visual debugging:

### Debug Visuals

- **Interaction Circles**: Draw green circles showing interaction range for each entity
- **Distance Lines**: Draw lines from player to all entities with distance labels
- **Text Overlay**: Display nearest entity ID and distance

**Example:**
```typescript
private drawDebugVisuals(): void {
  if (!this.config.debugMode) return;
  
  // Clear previous debug graphics
  this.debugGraphics.clear();
  
  // Draw range circles
  this.registeredEntities.forEach(entity => {
    const pos = entity.getPosition();
    this.debugGraphics.lineStyle(2, 0x00ff00, 0.5);
    this.debugGraphics.strokeCircle(pos.x, pos.y, entity.interactionRange);
  });
  
  // Highlight nearest
  const nearest = this.getNearestInteractable();
  if (nearest) {
    this.debugGraphics.lineStyle(3, 0xffff00, 1.0);
    this.debugGraphics.strokeCircle(
      nearest.position.x,
      nearest.position.y,
      nearest.interactionRange
    );
  }
}
```

---

## Performance Specifications

### Targets

| Metric | Target | Notes |
|--------|--------|-------|
| Update Time | <1ms | For 20 entities |
| Memory Usage | <100KB | Entity references + state |
| Distance Calc | O(n) | Linear scan acceptable for n ≤ 20 |

### Actual Measurements

```typescript
// Performance monitoring
private measurePerformance(): void {
  const start = performance.now();
  this.update();
  const end = performance.now();
  
  if (end - start > 1) {
    console.warn(`InteractionSystem.update took ${end - start}ms`);
  }
}
```

---

## Edge Cases

### Multiple Entities at Same Distance

**Scenario:** Player is equidistant from two entities.

**Resolution:** Select first entity encountered in iteration order (deterministic).

---

### Entity Moves While In Range

**Scenario:** Wandering NPC moves closer/farther while in range.

**Resolution:** Distance recalculated every frame; nearest entity updates dynamically.

---

### Player and NPC Both Moving

**Scenario:** Both player and wandering NPC are in motion.

**Resolution:** Distance calculated based on current frame positions; may flicker in/out of range rapidly.

---

### Range Hysteresis (Future)

To prevent flickering when distance oscillates around threshold:

```typescript
// Not implemented in v1.0, but planned
const effectiveRange = wasInRangePreviousFrame 
  ? entity.interactionRange * 1.1  // 10% hysteresis
  : entity.interactionRange;
```

---

## Testing Interface

### Test Helpers

```typescript
// For unit testing
getRegisteredEntityCount(): number;
getEntityById(id: string): RegisterableEntity | null;
simulatePlayerPosition(x: number, y: number): void; // Testing only
```

**Example Test:**
```typescript
// Test: Nearest entity selection
interactionSystem.simulatePlayerPosition(100, 100);

// Place NPCs at known distances
// npc1 at (150, 100) → distance = 50
// npc2 at (100, 200) → distance = 100

const nearest = interactionSystem.getNearestInteractable();
expect(nearest.id).toBe('npc1');
expect(nearest.distance).toBeCloseTo(50);
```

---

## Error Handling

### Invalid Entity Registration

```typescript
registerEntity(entity: RegisterableEntity): void {
  if (!entity.id) {
    console.error('Cannot register entity without ID');
    return;
  }
  
  if (this.entities.has(entity.id)) {
    console.warn(`Entity ${entity.id} already registered`);
    return;
  }
  
  this.entities.set(entity.id, entity);
}
```

### Player Position Unavailable

```typescript
update(): void {
  if (!this.player || !this.player.sprite) {
    console.warn('InteractionSystem: Player not initialized');
    return;
  }
  
  // Continue with update
}
```

---

## Dependencies

### Internal
- `PlayerCharacter` - Player entity
- `StationaryNPC` - NPC entity
- `WanderingNPC` - Wandering NPC entity
- `Stall` - Stall entity

### External
- `Phaser.Math.Distance.Between()` - Distance calculation
- `Phaser.Scene` - Parent scene reference
- `Phaser.Events.EventEmitter` - Event system

---

## Example Usage

### Complete Integration

```typescript
// In HomeIslandScene

create(): void {
  // Create entities
  this.player = new PlayerCharacter(this, 400, 300);
  this.createNPCs();
  this.createStalls();
  
  // Initialize interaction system
  this.interactionSystem = new InteractionSystem(this, this.player, {
    defaultRange: 60,
    enableVisualFeedback: true,
    debugMode: this.game.config.physics?.arcade?.debug || false
  });
  
  // Register entities
  this.stationaryNPCs.forEach(npc => {
    this.interactionSystem.registerEntity({
      id: npc.id,
      type: 'npc',
      getPosition: () => ({ x: npc.x, y: npc.y }),
      interactionRange: npc.interactionRange,
      isActive: () => npc.isInteractable,
      reference: npc
    });
  });
  
  // Listen for events
  this.events.on('nearest-changed', (data) => {
    if (data.current) {
      this.showInteractionPrompt(data.current);
    } else {
      this.hideInteractionPrompt();
    }
  });
}

update(time: number, delta: number): void {
  // Update interaction system
  this.interactionSystem.update();
  
  // Handle Enter key
  if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
    const nearest = this.interactionSystem.getNearestInteractable();
    if (nearest) {
      this.interact(nearest);
    }
  }
}
```

---

## Version History

- **v1.0.0** (2025-11-03): Initial contract
  - Proximity detection
  - Nearest entity selection
  - Event system
  - Visual feedback
  - Debug mode

---

## See Also

- [home-island-scene.md](./home-island-scene.md) - Scene contract
- [player-character.md](./player-character.md) - Player entity
- [data-model.md](../data-model.md) - Entity definitions
