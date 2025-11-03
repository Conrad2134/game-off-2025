# Research: Ocean Navigation Mini-Game

**Feature**: 002-ocean-navigation  
**Date**: November 3, 2025  
**Status**: Complete

## Overview

This document consolidates research findings for implementing the ocean navigation mini-game. Research focused on three critical technical areas: auto-scrolling implementation, procedural spawning algorithms, and collision detection systems.

## 1. Auto-Scrolling Implementation

### Decision: Object Movement (Not Camera Scrolling)

**Rationale:**
- Simpler collision detection without coordinate transformations
- Easier bounds checking for spawning/despawning
- Better suited for fixed-width viewport with vertical-only player control
- Lower computational overhead than camera scrolling

**Implementation Pattern:**
```typescript
// In scene update loop
const scrollSpeed = 100; // pixels per second
hazard.x -= scrollSpeed * (delta / 1000);

// Despawn when off-screen
if (hazard.x < -100) {
  hazardPool.killAndHide(hazard);
}
```

**Alternatives Considered:**
- **Camera scrolling** (`camera.scrollX += speed`): Rejected due to coordinate transformation overhead and more complex collision math. Only beneficial if camera effects (shake, zoom) are needed during scrolling.

### Scroll Speed Calculation

**Decision: 100-150 px/s with difficulty scaling**

**Rationale:**
- For 1-2 minute sessions: 100 px/s × 90s = 9000 pixels total distance
- Objects traverse 1024px screen in ~10 seconds (reasonable reaction time)
- Allows gradual speed increase (100 → 180 px/s) for difficulty scaling

**Performance Target:**
- Frame-rate independent movement: `x -= speed * (delta / 1000)`
- Maintains smooth 60 FPS even with variable frame times

## 2. Procedural Spawning System

### Decision: Hybrid Chunked Spawning with Weighted Random Distribution

**Rationale:**
- Real-time friendly: Generates only upcoming content, not entire level
- Predictable performance: Fixed object budget per chunk
- Flexible: Easy to tune difficulty via weights and spawn rates
- Guarantees fairness: Lane-based system ensures navigable paths

**Implementation Pattern:**
```typescript
// Divide horizontal space into chunks (200px wide)
const CHUNK_WIDTH = 200;

// Spawn next chunk when approaching viewport edge
if (viewportRight >= nextChunkX - 200) {
  spawnChunk(nextChunkX, difficultyParams);
  nextChunkX += CHUNK_WIDTH;
}
```

**Alternatives Considered:**
- **Pure Perlin Noise**: Rejected because it creates smooth gradients, not discrete spawn points. Difficult to guarantee minimum spacing and creates performance overhead for simple spawn decisions.
- **Fully Random**: Rejected because it can't guarantee navigable paths or prevent unfair clustering.

### Fairness Mechanisms

**Decision: Lane-Based Spawning + Spatial Grid**

**Lane System:**
```typescript
// Divide vertical space into 3 lanes
const lanes = [
  { minY: 0, maxY: viewportHeight * 0.33 },
  { minY: viewportHeight * 0.33, maxY: viewportHeight * 0.66 },
  { minY: viewportHeight * 0.66, maxY: viewportHeight }
];

// Always keep at least 1 lane clear
const maxBlockedLanes = 2;
```

**Spatial Grid:**
- Minimum spacing: 80-100px between any two objects
- Grid-based collision check (O(1) lookup vs O(n) scanning)
- Prevents overlapping spawns and unreachable collectibles

**Type-Specific Cooldowns:**
```typescript
const SPAWN_COOLDOWNS = {
  rock: 800,    // Can spawn every 0.8s
  wave: 1500,   // Can spawn every 1.5s
  storm: 3000   // Can spawn every 3s
};
```

### Difficulty Scaling

**Decision: Multi-Factor Progressive Scaling**

**Curves:**
```typescript
function calculateDifficulty(distanceTraveled: number): DifficultyParams {
  const progress = Math.min(distanceTraveled / 20000, 1.0); // 0-1
  
  return {
    spawnRate: 0.5 + (1.5 * Math.pow(progress, 1.5)),     // Exponential
    hazardRatio: 0.5 + (0.2 * progress),                   // Linear 50% → 70%
    speedMultiplier: 1.0 + (0.3 * progress),               // Linear 1.0x → 1.3x
    hazardTypes: unlockTypesByProgress(progress)           // Milestone-based
  };
}
```

**Type Unlocking Milestones:**
- 0% progress: Rocks + Seashells
- 30% progress: + Waves + Wood
- 60% progress: + Storms

**Rationale:**
- Exponential spawn rate increase creates escalating challenge
- Linear hazard ratio prevents overwhelming difficulty spike
- Gradual speed increase maintains playability while increasing pressure
- Type unlocking provides distinct difficulty phases

## 3. Collision Detection

### Decision: Phaser Arcade Physics with Object Pooling

**Rationale:**
- Lightweight AABB collision: <5ms response time (well under 100ms requirement)
- Built-in spatial hashing: Handles 100+ objects at 60 FPS
- Simple API: `overlap()` for collections, `collider()` for damage
- Perfect fit for 2D side-scrolling navigation

**Performance Profile:**
- 50-100 simultaneous objects: ~2-3ms physics overhead per frame
- Collision response: <5ms typical
- Leaves 13-14ms per frame for rendering/logic at 60 FPS target

**Alternatives Considered:**
- **Matter.js**: Rejected due to overkill complexity (realistic physics simulation not needed) and higher performance cost (~5-10ms for similar object count).
- **Custom Collision**: Rejected because Arcade Physics already provides optimized spatial hashing. Custom implementation would require significant effort to match performance.

### Architecture Pattern

**Separate Physics Groups:**
```typescript
// Create groups for each object type
this.rocks = this.physics.add.group({ maxSize: 15 });
this.waves = this.physics.add.group({ maxSize: 10 });
this.storms = this.physics.add.group({ maxSize: 5 });
this.seashells = this.physics.add.group({ maxSize: 20 });
this.wood = this.physics.add.group({ maxSize: 10 });
```

**Collision Setup:**
```typescript
// Damage interactions (use overlap for softer response)
this.physics.add.overlap(raft, rocks, handleRockCollision, null, this);
this.physics.add.overlap(raft, waves, handleWaveCollision, null, this);
this.physics.add.overlap(raft, storms, handleStormCollision, null, this);

// Collection interactions
this.physics.add.overlap(raft, seashells, collectSeashell, null, this);
this.physics.add.overlap(raft, wood, collectWood, null, this);
```

**Object Pooling:**
```typescript
// Spawn from pool
const rock = this.rocks.get(x, y, 'rock');
if (rock) {
  rock.setActive(true).setVisible(true);
  rock.body.enable = true;
}

// Return to pool when off-screen
if (rock.x < -100) {
  rock.setActive(false).setVisible(false);
  rock.body.enable = false; // Disable physics
}
```

### Performance Optimizations

**Collision Bounds:**
- Use circular collision bounds for round objects (rocks, shells): `sprite.setCircle(radius)`
- Use rectangular bounds for elongated objects (waves): Default sprite bounds
- Avoid pixel-perfect collision (too expensive for real-time gameplay)

**Physics Configuration:**
```typescript
// Disable unnecessary features
rock.body.setAllowGravity(false);
rock.body.setImmovable(true);
rock.body.setAllowRotation(false);

// Enable spatial hashing (Arcade Physics default)
// Reduces collision checks from O(n²) to O(n)
```

**Resource Management:**
- Recycle objects immediately when off-screen (no delay)
- Pool sizes: 15-20 objects per type (based on max simultaneous on-screen count)
- Disable physics body when pooled: `body.enable = false`

## Configuration Data Structure

All spawning and collision parameters will be data-driven via `src/data/minigames.json`:

```json
{
  "oceanNavigation": {
    "spawning": {
      "chunkWidth": 200,
      "minSpacing": 80,
      "scrollSpeed": 100,
      "sessionDuration": 90000
    },
    "difficulty": {
      "spawnRate": { "start": 0.5, "end": 2.0, "exponent": 1.5 },
      "hazardRatio": { "start": 0.5, "end": 0.7, "exponent": 1.0 },
      "speedMultiplier": { "start": 1.0, "end": 1.3, "exponent": 1.0 },
      "milestones": [
        { "progress": 0.0, "types": ["rock", "seashell"] },
        { "progress": 0.3, "types": ["wave", "wood"] },
        { "progress": 0.6, "types": ["storm"] }
      ]
    },
    "hazards": {
      "rock": { "damage": 1, "weight": 0.5, "cooldown": 800 },
      "wave": { "damage": 1, "weight": 0.3, "cooldown": 1500 },
      "storm": { "damage": 1, "weight": 0.2, "cooldown": 3000 }
    },
    "collectibles": {
      "seashell": { "weight": 0.7, "cooldown": 500 },
      "wood": { "weight": 0.3, "cooldown": 2000 }
    },
    "raft": {
      "maxHealth": 3,
      "woodHealing": 1
    }
  }
}
```

## Implementation Files

Based on this research, the following files will be created:

### Core Systems
- `src/systems/procedural-spawner.ts`: Chunked spawning with lane-based safety
- `src/systems/collision-detector.ts`: Arcade Physics wrapper with group management
- `src/systems/difficulty-scaler.ts`: Progressive difficulty calculation

### Game Entities
- `src/entities/hazard.ts`: Base class for all hazards
- `src/entities/rock.ts`, `wave.ts`, `storm.ts`: Specific hazard types
- `src/entities/collectible.ts`: Seashells and wood pieces

### Scene
- `src/scenes/ocean-navigation-scene.ts`: Main mini-game scene orchestrating all systems

### Utilities
- `src/utils/object-pool.ts`: Generic pooling implementation (if needed beyond Phaser Groups)
- `src/utils/storage.ts`: LocalStorage wrapper for shell persistence

## Performance Budget

| System | Target Time/Frame | Notes |
|--------|-------------------|-------|
| Physics (collision) | 2-3ms | Arcade Physics with 50-100 objects |
| Spawning | <1ms | Only spawn 3-5 objects per frame max |
| Object movement | <2ms | Simple x-position updates |
| Rendering | 8-10ms | Phaser's responsibility |
| Game logic | 2-3ms | Raft control, health, scoring |
| **Total** | **~16ms** | Target: 60 FPS (16.67ms per frame) |

## Testing Strategy

### Manual Browser Testing Checklist
1. **Auto-scrolling**: Verify smooth rightward scroll at 60 FPS
2. **Spawning**: Confirm objects appear on right edge and despawn on left
3. **Fairness**: Test that navigable paths always exist (no complete blocks)
4. **Collision**: Verify hazard damage and collectible pickup work correctly
5. **Difficulty**: Confirm gradual increase in spawn rate and hazard density
6. **Performance**: Monitor FPS counter, should maintain 60 FPS throughout
7. **Edge cases**: Test behavior at screen edges, rapid direction changes

### Performance Testing
- Test on mid-range device (iPhone 11 equivalent, mid-tier laptop)
- Monitor browser DevTools Performance tab for frame drops
- Verify object pool sizes are sufficient (no emergency allocations)
- Confirm LocalStorage shell persistence works after completion/failure

## Conclusion

This research establishes a solid technical foundation for the ocean navigation mini-game:
- **Object movement** provides simple, performant auto-scrolling
- **Chunked spawning** with lane-based safety guarantees fair gameplay
- **Arcade Physics** delivers fast collision detection under performance budget
- **Data-driven configuration** enables easy tuning without code changes

All decisions align with the constitution's principles: scene-first architecture, data-driven design, browser-first development, and performance requirements (60 FPS, <100ms response).
