# Contract: CollisionDetector

**File**: `src/systems/collision-detector.ts`  
**Type**: System Class  
**Purpose**: Manage collision detection and response between raft and ocean objects using Phaser Arcade Physics

## Public Interface

### Constructor
```typescript
constructor(
  scene: Phaser.Scene,
  raft: Raft,
  hazardGroups: HazardGroups,
  collectibleGroups: CollectibleGroups
)
```

**Parameters:**
- `scene` - Reference to Phaser scene
- `raft` - The player's raft entity
- `hazardGroups` - Object containing physics groups for each hazard type
- `collectibleGroups` - Object containing physics groups for each collectible type

**HazardGroups Interface:**
```typescript
interface HazardGroups {
  rocks: Phaser.Physics.Arcade.Group;
  waves: Phaser.Physics.Arcade.Group;
  storms: Phaser.Physics.Arcade.Group;
}
```

**CollectibleGroups Interface:**
```typescript
interface CollectibleGroups {
  seashells: Phaser.Physics.Arcade.Group;
  wood: Phaser.Physics.Arcade.Group;
}
```

**Postconditions:**
- Collision callbacks registered with Phaser physics system
- All groups configured for collision detection
- System ready to detect collisions

---

### Public Methods

#### `initialize(): void`
Set up collision detection between raft and all object types.

**Responsibilities:**
1. Configure collision bounds for raft (circular or rectangular)
2. Register overlap callbacks for each hazard type:
   - `physics.add.overlap(raft, rocks, handleRockCollision)`
   - `physics.add.overlap(raft, waves, handleWaveCollision)`
   - `physics.add.overlap(raft, storms, handleStormCollision)`
3. Register overlap callbacks for each collectible type:
   - `physics.add.overlap(raft, seashells, handleSeashellCollection)`
   - `physics.add.overlap(raft, wood, handleWoodCollection)`
4. Configure physics properties (gravity disabled, immovable hazards)

**Postconditions:**
- All collision relationships established
- Physics properties configured
- Callbacks bound to correct context

**Implementation:**
```typescript
initialize(): void {
  // Configure raft collision bounds
  this.raft.setCircle(30); // 30px radius for circular collision
  
  // Hazard collisions (damage interactions)
  this.scene.physics.add.overlap(
    this.raft,
    this.hazardGroups.rocks,
    this.handleRockCollision,
    null,
    this
  );
  
  this.scene.physics.add.overlap(
    this.raft,
    this.hazardGroups.waves,
    this.handleWaveCollision,
    null,
    this
  );
  
  this.scene.physics.add.overlap(
    this.raft,
    this.hazardGroups.storms,
    this.handleStormCollision,
    null,
    this
  );
  
  // Collectible interactions
  this.scene.physics.add.overlap(
    this.raft,
    this.collectibleGroups.seashells,
    this.handleSeashellCollection,
    null,
    this
  );
  
  this.scene.physics.add.overlap(
    this.raft,
    this.collectibleGroups.wood,
    this.handleWoodCollection,
    null,
    this
  );
}
```

---

#### `handleRockCollision(raft: Raft, rock: Rock): void`
Process collision between raft and rock hazard.

**Parameters:**
- `raft` - Player's raft entity
- `rock` - Rock hazard that was hit

**Preconditions:**
- `raft.isInvulnerable === false`
- `rock.isActive === true`
- `rock.hasCollided === false`

**Responsibilities:**
1. Check invulnerability (exit early if invulnerable)
2. Apply damage: `raft.health -= rock.damage` (typically 1)
3. Activate invulnerability: `raft.isInvulnerable = true`, timer = 500ms
4. Mark rock as collided: `rock.hasCollided = true`
5. Trigger visual feedback (raft flash, particle effect)
6. Play collision sound
7. Update damage counter in session
8. Emit collision event
9. Check for raft destruction

**Postconditions:**
- Raft health reduced by 1
- Invulnerability active for 500ms
- Visual and audio feedback played
- Session damage counter incremented
- Scene notified of collision
- If `raft.health <= 0`, failure triggered

**Implementation:**
```typescript
private handleRockCollision(raft: Raft, rock: Rock): void {
  // Invulnerability check
  if (raft.isInvulnerable || rock.hasCollided) {
    return;
  }
  
  // Apply damage
  raft.health -= rock.damage;
  rock.hasCollided = true;
  
  // Activate invulnerability
  raft.isInvulnerable = true;
  raft.invulnerabilityTimer = 500;
  
  // Feedback
  this.playDamageEffects(raft, rock);
  this.scene.sound.play('collision-rock');
  
  // Update session
  const session = this.scene.registry.get('oceanNav:session');
  session.damagesTaken++;
  
  // Emit event
  this.scene.events.emit('raft:damaged', {
    health: raft.health,
    damage: rock.damage,
    source: 'rock'
  });
  
  // Check for destruction
  if (raft.health <= 0) {
    this.scene.events.emit('raft:destroyed');
    (this.scene as OceanNavigationScene).completeSession(false, 'raft-destroyed');
  }
}
```

**Performance Contract:** <1ms per collision

---

#### `handleWaveCollision(raft: Raft, wave: Wave): void`
Process collision between raft and wave hazard.

**Similar to `handleRockCollision` but with additional behavior:**

**Special Effect:**
- Apply vertical push force to raft: `raft.velocityY += wave.pushForce`
- Push force: +150 or -150 px/s (random direction)
- Creates control challenge (player must compensate)

**Implementation Difference:**
```typescript
private handleWaveCollision(raft: Raft, wave: Wave): void {
  // ... standard collision logic ...
  
  // Special wave behavior: push raft vertically
  const pushDirection = Math.random() < 0.5 ? 1 : -1;
  raft.body.setVelocityY(raft.body.velocity.y + (wave.pushForce * pushDirection));
  
  // ... rest of collision handling ...
}
```

---

#### `handleStormCollision(raft: Raft, storm: Storm): void`
Process collision between raft and storm hazard.

**Similar to rock collision but with area effect:**

**Special Effect:**
- Storm has large collision radius (100px)
- Collision triggers storm visual effect (screen overlay)
- Optional: Increased spawn density while in storm

**Note:** Storm damage only applied once per storm (like rocks), not continuously while inside area.

---

#### `handleSeashellCollection(raft: Raft, seashell: Seashell): void`
Process collection of seashell.

**Parameters:**
- `raft` - Player's raft entity
- `seashell` - Seashell being collected

**Preconditions:**
- `seashell.isCollected === false`
- `seashell.isActive === true`

**Responsibilities:**
1. Mark as collected: `seashell.isCollected = true`
2. Increment session counter: `session.shellsCollected++`
3. Play collection animation (tween to UI)
4. Play collection sound
5. Emit collection event
6. Despawn seashell immediately after animation

**Postconditions:**
- Seashell removed from game
- Session shell count increased by 1
- Visual/audio feedback played
- UI updated to show new count

**Implementation:**
```typescript
private handleSeashellCollection(raft: Raft, seashell: Seashell): void {
  // Prevent double-collection
  if (seashell.isCollected) {
    return;
  }
  
  seashell.isCollected = true;
  seashell.isActive = false;
  
  // Update session
  const session = this.scene.registry.get('oceanNav:session');
  session.shellsCollected++;
  
  // Visual feedback (tween to UI)
  this.scene.tweens.add({
    targets: seashell,
    x: 50, // UI counter position
    y: 50,
    scale: 0.5,
    duration: 300,
    ease: 'Power2',
    onComplete: () => {
      seashell.destroy(); // or return to pool
    }
  });
  
  // Audio feedback
  this.scene.sound.play('collect-shell');
  
  // Emit event
  this.scene.events.emit('collectible:picked', {
    type: 'seashell',
    value: 1
  });
}
```

**Performance Contract:** <1ms per collection

---

#### `handleWoodCollection(raft: Raft, wood: Wood): void`
Process collection of wood piece.

**Similar to seashell collection but with healing:**

**Special Effect:**
- Heal raft: `raft.health = Math.min(raft.health + wood.healAmount, raft.maxHealth)`
- If already at max health, collection fails gracefully (show message?)
- Different audio cue for healing

**Implementation Difference:**
```typescript
private handleWoodCollection(raft: Raft, wood: Wood): void {
  if (wood.isCollected) {
    return;
  }
  
  // Check if at max health
  if (raft.health >= raft.maxHealth) {
    // Optional: Show "Already at full health" message
    return; // Don't collect
  }
  
  wood.isCollected = true;
  wood.isActive = false;
  
  // Heal raft
  const oldHealth = raft.health;
  raft.health = Math.min(raft.health + wood.healAmount, raft.maxHealth);
  const actualHeal = raft.health - oldHealth;
  
  // Update session
  const session = this.scene.registry.get('oceanNav:session');
  session.woodCollected++;
  
  // Feedback
  this.playHealEffects(raft);
  this.scene.sound.play('collect-wood');
  
  // Emit event
  this.scene.events.emit('raft:healed', {
    health: raft.health,
    healAmount: actualHeal
  });
  
  // Despawn wood
  wood.destroy();
}
```

---

#### `update(delta: number): void`
Called every frame to update invulnerability timer.

**Parameters:**
- `delta` - Time since last frame (milliseconds)

**Responsibilities:**
- Decrement invulnerability timer if active
- Disable invulnerability when timer reaches 0
- Update visual feedback (flashing effect)

**Implementation:**
```typescript
update(delta: number): void {
  if (this.raft.isInvulnerable) {
    this.raft.invulnerabilityTimer -= delta;
    
    if (this.raft.invulnerabilityTimer <= 0) {
      this.raft.isInvulnerable = false;
      this.raft.invulnerabilityTimer = 0;
      this.raft.clearTint(); // Stop flashing
    } else {
      // Flash effect (toggle every 100ms)
      const flashInterval = 100;
      const shouldShow = Math.floor(this.raft.invulnerabilityTimer / flashInterval) % 2 === 0;
      this.raft.setAlpha(shouldShow ? 1.0 : 0.5);
    }
  }
}
```

**Performance Contract:** <0.5ms per frame

---

#### `destroy(): void`
Clean up collision detection system.

**Responsibilities:**
- Remove all overlap relationships
- Unbind callbacks
- Clear references

**Postconditions:**
- All physics relationships removed
- Memory cleaned up
- System inactive

---

## Internal Helper Methods

### `playDamageEffects(raft: Raft, hazard: OceanHazard): void`
Trigger visual effects for damage.

**Effects:**
- Screen shake (camera trauma)
- Raft flash red
- Particle explosion at collision point
- Damage number popup

---

### `playHealEffects(raft: Raft): void`
Trigger visual effects for healing.

**Effects:**
- Raft flash green
- Sparkle particles around raft
- Heal number popup (+1)

---

## Physics Configuration

### Collision Bounds

**Raft:**
- Shape: Circle
- Radius: 30px
- Center offset: (0, 0)

**Rock:**
- Shape: Circle
- Radius: 30px

**Wave:**
- Shape: Rectangle
- Width: 60px
- Height: 80px

**Storm:**
- Shape: Circle
- Radius: 100px (large area)

**Seashell:**
- Shape: Circle
- Radius: 20px (smaller for precise collection)

**Wood:**
- Shape: Circle
- Radius: 20px

### Physics Properties
```typescript
// All hazards and collectibles
obj.body.setAllowGravity(false);
obj.body.setImmovable(true);

// Raft
raft.body.setAllowGravity(false);
raft.body.setCollideWorldBounds(true); // Stay in viewport
```

---

## Events Emitted

### Damage Events
```typescript
scene.events.emit('raft:damaged', {
  health: number,
  damage: number,
  source: 'rock' | 'wave' | 'storm'
});

scene.events.emit('raft:destroyed', {});
```

### Collection Events
```typescript
scene.events.emit('collectible:picked', {
  type: 'seashell' | 'wood',
  value: number
});

scene.events.emit('raft:healed', {
  health: number,
  healAmount: number
});
```

---

## Dependencies

### Internal
- `src/entities/raft.ts` - Raft entity
- `src/entities/hazard.ts` - Hazard entities
- `src/entities/collectible.ts` - Collectible entities
- `src/scenes/ocean-navigation-scene.ts` - Scene reference

### External
- `phaser` - Arcade Physics system

---

## Error Handling

### Null/Undefined Objects
```typescript
if (!raft || !hazard) {
  console.error('Collision callback received null object');
  return;
}
```

### Invalid State
```typescript
if (!raft.body || !hazard.body) {
  console.warn('Physics body missing on collision object');
  return;
}
```

### Double-Collision Prevention
```typescript
if (hazard.hasCollided) {
  return; // Already processed this collision
}
```

---

## Performance Contracts

- **Collision Check**: <3ms per frame for 50-100 objects (Arcade Physics spatial hashing)
- **Collision Response**: <1ms per collision event
- **Update Method**: <0.5ms per frame
- **Total Collision System**: <5ms per frame budget

---

## Testing Checklist

### Functional Tests
- ✅ Rock collision reduces health by 1
- ✅ Wave collision reduces health AND pushes raft vertically
- ✅ Storm collision triggers area effect
- ✅ Seashell collection increments counter
- ✅ Wood collection heals raft (if not at max)
- ✅ Wood collection fails at max health (no effect)
- ✅ Invulnerability prevents damage for 500ms
- ✅ Raft flash effect during invulnerability
- ✅ Collision at 0 health triggers failure

### Performance Tests
- ✅ 50+ objects: collision checks <3ms per frame
- ✅ Multiple simultaneous collisions handled correctly
- ✅ No frame drops on rapid collisions
- ✅ Memory stable (no leaks from particles/tweens)

### Edge Cases
- ✅ Collision during invulnerability doesn't damage
- ✅ Multiple hazard collisions in one frame handled
- ✅ Collecting wood at exactly max health fails gracefully
- ✅ hasCollided flag prevents double-damage from same hazard
- ✅ Seashell tween completes even if scene changes

---

## Version History

- **1.0**: Initial contract (Phase 1 - November 3, 2025)
