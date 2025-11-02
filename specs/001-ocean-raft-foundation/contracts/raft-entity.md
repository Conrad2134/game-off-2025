# API Contract: Raft Entity

**Entity**: Raft (Game Entity Class)  
**Purpose**: Represents player-controlled raft with movement and visual representation  
**Lifecycle**: Created in OceanScene.create(), exists for scene duration

---

## Public Interface

### Constructor

```typescript
constructor(
  scene: Phaser.Scene,
  x: number,
  y: number,
  texture?: string
)
```

**Purpose**: Create a raft entity at specified position with optional texture

**Parameters**:
- `scene`: Parent Phaser scene (required for adding game objects)
- `x`: Initial X position in pixels
- `y`: Initial Y position in pixels
- `texture`: Optional asset key for raft sprite (default: fallback rectangle)

**Preconditions**:
- Scene must be initialized
- Position (x, y) should be within viewport bounds (will be clamped if not)

**Side Effects**:
- Creates Phaser.Sprite or Phaser.Rectangle game object
- Adds game object to scene display list
- Sets initial position and display size

**Postconditions**:
- Raft visible in scene (FR-003)
- Position initialized
- velocityX and velocityY = 0 (idle state)

**Error Handling**:
- If texture is undefined or load failed: Creates brown rectangle (0x8B4513, 64x32px)
- Invalid position: Clamped to valid bounds on first update

**Example**:
```typescript
this.raft = new Raft(this, 400, 300, 'raft');
// or with fallback:
this.raft = new Raft(this, 400, 300); // Uses colored rectangle
```

---

### setVelocity(vx: number, vy: number)

```typescript
setVelocity(vx: number, vy: number): void
```

**Purpose**: Set raft's movement velocity for current frame

**Parameters**:
- `vx`: Velocity in X direction (pixels/second), range [-speed, +speed]
- `vy`: Velocity in Y direction (pixels/second), range [-speed, +speed]

**Preconditions**: Raft constructed

**Side Effects**:
- Updates internal velocityX and velocityY fields
- Does NOT apply velocity to position (that happens in update)

**Postconditions**:
- Velocity stored for application in next update() call

**Validation**:
- Values outside [-speed, +speed] are clamped
- Diagonal movement (vx ≠ 0 && vy ≠ 0) is normalized by caller (OceanScene)

**Performance**: O(1), <1ms execution

**Example**:
```typescript
this.raft.setVelocity(-200, 0); // Move left at full speed
this.raft.setVelocity(141, 141); // Move diagonally (already normalized)
this.raft.setVelocity(0, 0);    // Stop movement
```

---

### update(delta: number, bounds: { width: number, height: number })

```typescript
update(
  delta: number,
  bounds: { width: number; height: number }
): void
```

**Purpose**: Update raft position based on current velocity and clamp to boundaries

**Parameters**:
- `delta`: Time since last frame in milliseconds (e.g., 16.67 at 60 FPS)
- `bounds`: Viewport dimensions for boundary clamping

**Preconditions**:
- Raft constructed
- Velocity set via setVelocity()

**Side Effects**:
- Calculates new position: `newX = x + (velocityX * delta / 1000)`
- Clamps position to stay within bounds (FR-015)
- Updates sprite.x and sprite.y

**Postconditions**:
- Raft moved according to velocity (FR-005 to FR-008)
- Position guaranteed within bounds (FR-014, FR-015)
- Visual sprite position updated

**Validation**:
```typescript
// After update:
assert(this.x >= this.displayWidth / 2);
assert(this.x <= bounds.width - this.displayWidth / 2);
assert(this.y >= this.displayHeight / 2);
assert(this.y <= bounds.height - this.displayHeight / 2);
```

**Performance**: 
- O(1) position calculation and clamping
- Executes in <1ms
- Called every frame (60 times/second)

**Example**:
```typescript
// In OceanScene.update():
const delta = 16.67; // ms
const bounds = { 
  width: this.cameras.main.width,
  height: this.cameras.main.height
};
this.raft.update(delta, bounds);
```

---

### getPosition()

```typescript
getPosition(): { x: number; y: number }
```

**Purpose**: Retrieve current raft position

**Returns**: Object with current x and y coordinates

**Preconditions**: Raft constructed

**Side Effects**: None (read-only)

**Performance**: O(1), <1ms

**Example**:
```typescript
const pos = this.raft.getPosition();
console.log(`Raft at (${pos.x}, ${pos.y})`);
```

---

### getBounds()

```typescript
getBounds(): Phaser.Geom.Rectangle
```

**Purpose**: Get raft's collision bounds for future collision detection features

**Returns**: Phaser.Geom.Rectangle representing raft's spatial extent

**Preconditions**: Raft constructed

**Side Effects**: None (read-only)

**Performance**: O(1), <1ms

**Future Use**: Collision with collectibles, NPCs, obstacles (P2/P3)

**Example**:
```typescript
const bounds = this.raft.getBounds();
// Future: if (Phaser.Geom.Rectangle.Overlaps(bounds, item.getBounds())) { ... }
```

---

## Private/Internal Fields

### sprite

```typescript
private sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Rectangle
```

**Purpose**: Visual game object representing the raft

**Type**: 
- `Phaser.GameObjects.Sprite` if texture loaded successfully
- `Phaser.GameObjects.Rectangle` if texture missing (fallback)

**Lifecycle**: Created in constructor, destroyed with scene

---

### x, y

```typescript
private x: number
private y: number
```

**Purpose**: Current raft position in world space (pixels)

**Range**: 
- x: [displayWidth/2, viewport.width - displayWidth/2]
- y: [displayHeight/2, viewport.height - displayHeight/2]

**Updated By**: update() method every frame

---

### velocityX, velocityY

```typescript
private velocityX: number
private velocityY: number
```

**Purpose**: Current movement velocity in pixels/second

**Range**: [-speed, +speed] for each component

**Set By**: setVelocity() method

**Applied By**: update() method

---

### speed

```typescript
private readonly speed: number = 200
```

**Purpose**: Maximum movement speed in any direction (pixels/second)

**Value**: 200 (constant, meets FR-011 requirement for consistent speed)

**Rationale**: 200 px/s allows crossing 1024px viewport in ~5s (SC-004)

---

### displayWidth, displayHeight

```typescript
private displayWidth: number = 64
private displayHeight: number = 32
```

**Purpose**: Visual dimensions of raft sprite/rectangle

**Default**: 64x32 pixels (rectangular raft shape)

**Used For**: Boundary clamping calculations (half-width/half-height)

---

## State Contract

### State Diagram

```
[Constructed]
     ↓
  [Idle] ←─────┐
     ↓         │
 [Moving] ─────┘
```

**State Definitions**:
- **Idle**: velocityX = 0, velocityY = 0 (no movement)
- **Moving**: velocityX ≠ 0 or velocityY ≠ 0 (active movement)

**State Transitions**:
- Idle → Moving: setVelocity() called with non-zero values
- Moving → Idle: setVelocity() called with (0, 0)
- Moving → Moving: setVelocity() called with different direction

**State Invariants**:
- Position always within bounds after update()
- Velocity magnitude never exceeds speed constant
- Sprite position always matches internal x/y fields

---

## Movement Contract

### Movement Calculation

```typescript
// Per frame:
const deltaSeconds = delta / 1000;
const newX = this.x + (this.velocityX * deltaSeconds);
const newY = this.y + (this.velocityY * deltaSeconds);

// Clamp to bounds:
this.x = Phaser.Math.Clamp(
  newX,
  this.displayWidth / 2,
  bounds.width - this.displayWidth / 2
);
this.y = Phaser.Math.Clamp(
  newY,
  this.displayHeight / 2,
  bounds.height - this.displayHeight / 2
);

// Update visual:
this.sprite.setPosition(this.x, this.y);
```

**Properties**:
- Frame-rate independent (delta-based)
- Maintains consistent speed (FR-011)
- Respects boundaries (FR-015)
- Smooth continuous motion (SC-007)

---

### Diagonal Movement Normalization

**Responsibility**: Caller (OceanScene) must normalize diagonal velocity

**Rationale**: 
- Diagonal velocity (vx=200, vy=200) gives magnitude √(200²+200²) ≈ 283 px/s
- Exceeds speed limit of 200 px/s
- Caller multiplies by 0.707 (1/√2) to normalize

**Example (in OceanScene)**:
```typescript
if (velocityX !== 0 && velocityY !== 0) {
  velocityX *= 0.707;
  velocityY *= 0.707;
}
this.raft.setVelocity(velocityX, velocityY);
```

**Contract**: Raft class does NOT enforce this normalization, trusts caller

---

## Boundary Contract

### Boundary Clamping Rules

**Visual Center**: Sprite origin at center (0.5, 0.5)

**Boundaries**:
- Left edge: `x >= displayWidth / 2`
- Right edge: `x <= bounds.width - displayWidth / 2`
- Top edge: `y >= displayHeight / 2`
- Bottom edge: `y <= bounds.height - displayHeight / 2`

**Behavior at Boundary** (FR-015):
- Raft stops moving in blocked direction
- Raft can still move in perpendicular direction
- No bounce, no wrap-around

**Example**:
```typescript
// Raft at right edge:
this.x = bounds.width - displayWidth/2; // Clamped
this.velocityX = 200; // Trying to move right
update(delta, bounds); 
// Result: this.x unchanged, raft stays at right edge
```

---

## Performance Contract

| Operation | Complexity | Max Time | Frequency |
|-----------|-----------|----------|-----------|
| Constructor | O(1) | <10ms | Once per scene |
| setVelocity() | O(1) | <1ms | Every frame (60/s) |
| update() | O(1) | <1ms | Every frame (60/s) |
| getPosition() | O(1) | <1ms | As needed |
| getBounds() | O(1) | <1ms | As needed |

**Total Frame Budget**: <2ms for all raft operations per frame (leaves 14ms for rest of scene)

---

## Error Handling Contract

| Error Condition | Response | Requirement |
|-----------------|----------|-------------|
| Missing texture | Use brown rectangle fallback | Principle IV |
| Out-of-bounds initial position | Clamp on first update | FR-014, FR-015 |
| Invalid velocity (NaN, Infinity) | Treat as 0 | Defensive |
| Negative bounds | Clamp to [0, 0] | Defensive |

**No Crash Guarantee**: All error conditions handled gracefully

---

## Testing Contract

### Unit Test Scenarios (if implemented)

1. **Constructor with Texture**: Creates sprite
2. **Constructor without Texture**: Creates rectangle
3. **setVelocity**: Updates internal velocityX/Y
4. **update with Zero Velocity**: Position unchanged
5. **update with Velocity**: Position changes by velocity * delta
6. **update at Right Boundary**: Position clamped, doesn't exceed
7. **update at Left Boundary**: Position clamped, doesn't go negative
8. **Diagonal Movement**: Normalized velocity moves at correct speed
9. **getPosition**: Returns current x/y
10. **getBounds**: Returns rectangle matching position and size

### Integration Test Scenarios (with OceanScene)

1. **Raft Visible on Scene**: Verify sprite appears
2. **Raft Moves on Input**: Press key, raft position changes
3. **Raft Stops at Edge**: Move to boundary, verify stop
4. **Raft Responds to setVelocity**: OceanScene sets velocity, raft moves

---

## Dependencies

### External Dependencies

- `phaser`: ^3.80.0 (Phaser.Scene, Phaser.GameObjects, Phaser.Geom, Phaser.Math)

### Internal Dependencies

- None (self-contained entity class)

### Browser APIs

- None (all rendering via Phaser)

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
- Collision detection methods (overlaps with collectibles)
- Sprite animation (rowing animation)
- Inventory system (store collected items)
- Speed upgrade support (variable speed constant)

**P3 Extensions** (not in this contract):
- Particle emitter for wake trail
- Rotation based on movement direction
- Bobbing animation for floating effect
- Audio (rowing sound effects)

**Backward Compatibility**: All extensions must maintain this foundation contract unchanged
