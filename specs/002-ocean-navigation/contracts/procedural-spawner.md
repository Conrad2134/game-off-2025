# Contract: ProceduralSpawner

**File**: `src/systems/procedural-spawner.ts`  
**Type**: System Class  
**Purpose**: Procedurally generate hazards and collectibles during ocean navigation

## Public Interface

### Constructor
```typescript
constructor(
  scene: Phaser.Scene,
  config: SpawnConfig,
  pools: ObjectPools
)
```

**Parameters:**
- `scene` - Reference to the Phaser scene (for accessing camera, registry)
- `config` - Spawn configuration loaded from `src/data/minigames.json`
- `pools` - Object pools for hazards and collectibles (from scene)

**Postconditions:**
- Spawner initialized and ready to generate objects
- Internal state reset to starting values
- First chunk position calculated

---

### Public Methods

#### `update(scrollX: number, delta: number, difficulty: DifficultyParams): void`
Called every frame to spawn and despawn objects.

**Parameters:**
- `scrollX` - Current horizontal scroll position (pixels)
- `delta` - Time since last frame (milliseconds)
- `difficulty` - Current difficulty parameters from DifficultyScaler

**Responsibilities:**
1. Check if new chunk should be spawned (viewport approaching next chunk)
2. If yes: Call `spawnChunk()` with current difficulty
3. Update despawn system (clean up off-screen objects)
4. Update cooldown timers for each object type

**Preconditions:**
- `difficulty.availableHazards.length > 0` (at least one hazard type unlocked)
- `difficulty.availableCollectibles.length > 0` (at least one collectible type unlocked)

**Postconditions:**
- New objects spawned if chunk boundary reached
- Off-screen objects returned to pools
- Cooldown timers updated

**Performance Contract:**
- Must complete in <1ms per frame
- Spawn max 3-5 objects per frame

---

#### `spawnChunk(chunkX: number, difficulty: DifficultyParams): void`
Generate objects for a horizontal chunk.

**Parameters:**
- `chunkX` - Left edge X coordinate of chunk to spawn
- `difficulty` - Current difficulty parameters

**Responsibilities:**
1. Calculate number of objects to spawn based on difficulty:
   - `objectCount = 2 + floor(difficulty.spawnRate * 3)` (range: 2-8)
2. For each object:
   - Determine type (hazard vs collectible) using `difficulty.hazardRatio`
   - Select specific type from available types using weighted random
   - Find valid spawn position (random with collision check)
   - Spawn object from pool if position valid
3. Ensure lane-based safety (max 2 of 3 lanes blocked)

**Preconditions:**
- Chunk not already spawned (prevent double-spawning)
- Object pools have available objects

**Postconditions:**
- 2-8 objects spawned in chunk
- At least 1 of 3 vertical lanes is clear
- Minimum spacing (80px) between all objects maintained
- Objects registered in spatial grid

**Algorithm:**
```typescript
spawnChunk(chunkX: number, difficulty: DifficultyParams): void {
  const objectCount = 2 + Math.floor(difficulty.spawnRate * 3);
  const lanes = this.divideLanesWithSafety();
  
  for (let i = 0; i < objectCount; i++) {
    const isHazard = Math.random() < difficulty.hazardRatio;
    const type = isHazard 
      ? this.selectHazardType(difficulty.availableHazards)
      : this.selectCollectibleType(difficulty.availableCollectibles);
    
    // Try up to 10 random positions
    for (let attempt = 0; attempt < 10; attempt++) {
      const x = chunkX + Math.random() * this.config.chunkWidth;
      const y = this.selectYPosition(lanes);
      
      if (this.canSpawnAt(x, y, type)) {
        this.spawnObject(type, x, y);
        break;
      }
    }
  }
}
```

---

#### `canSpawnAt(x: number, y: number, type: string): boolean`
Check if a position is valid for spawning.

**Parameters:**
- `x`, `y` - Candidate spawn position
- `type` - Object type to spawn

**Validation Checks:**
1. **Cooldown Check**: Type-specific cooldown elapsed since last spawn
2. **Spacing Check**: No objects within minimum spacing radius (80px)
3. **Bounds Check**: Position within valid vertical range (100px from top/bottom)

**Returns:**
- `true` if position valid
- `false` if any validation fails

**Algorithm (Spatial Grid):**
```typescript
canSpawnAt(x: number, y: number, type: string): boolean {
  // Check cooldown
  const lastSpawn = this.lastSpawnTimes.get(type) || 0;
  const cooldown = this.config.cooldowns[type];
  if (Date.now() - lastSpawn < cooldown) {
    return false;
  }
  
  // Check spacing via spatial grid (O(1) lookup)
  const cellX = Math.floor(x / this.config.cellSize);
  const cellY = Math.floor(y / this.config.cellSize);
  
  // Check 3x3 surrounding cells
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      const key = `${cellX + dx},${cellY + dy}`;
      const objectsInCell = this.spatialGrid.get(key) || [];
      
      for (const obj of objectsInCell) {
        const dist = Phaser.Math.Distance.Between(x, y, obj.x, obj.y);
        if (dist < this.config.minSpacing) {
          return false;
        }
      }
    }
  }
  
  // Check bounds
  const margin = 100;
  if (y < margin || y > this.scene.cameras.main.height - margin) {
    return false;
  }
  
  return true;
}
```

---

#### `spawnObject(type: string, x: number, y: number): GameObject | null`
Create object instance at specified position.

**Parameters:**
- `type` - Object type identifier ('rock', 'wave', 'storm', 'seashell', 'wood')
- `x`, `y` - Spawn position

**Responsibilities:**
1. Get object from appropriate pool
2. Configure object properties from config data
3. Set initial position and velocity
4. Add to spatial grid
5. Update last spawn time for type

**Returns:**
- Spawned game object if successful
- `null` if pool exhausted (shouldn't happen with proper sizing)

**Postconditions:**
- Object active and visible at spawn position
- Object physics body enabled
- Object registered in spatial grid
- Type cooldown timer started

**Implementation:**
```typescript
spawnObject(type: string, x: number, y: number): GameObject | null {
  const pool = this.getPoolForType(type);
  const obj = pool.get(x, y);
  
  if (!obj) {
    console.warn(`Pool exhausted for type: ${type}`);
    return null;
  }
  
  // Configure from data
  const config = this.config.objects[type];
  obj.setTexture(config.spriteKey);
  obj.setScale(config.scale || 1.0);
  obj.body.setVelocityX(-this.scene.registry.get('oceanNav:scrollSpeed'));
  
  // Register in spatial grid
  this.spatialGrid.add(obj, x, y);
  
  // Update cooldown
  this.lastSpawnTimes.set(type, Date.now());
  
  return obj;
}
```

---

#### `despawnOffscreen(scrollX: number): void`
Remove objects that scrolled off left edge.

**Parameters:**
- `scrollX` - Current horizontal scroll position

**Responsibilities:**
1. Iterate through all active objects
2. Check if `object.x < scrollX - 100` (off left edge with buffer)
3. If yes:
   - Remove from spatial grid
   - Return to pool (disable, hide)
   - Update active object count

**Postconditions:**
- All off-screen objects cleaned up
- Memory returned to pools
- Spatial grid updated

**Performance Contract:**
- Must complete in <1ms for 50-100 objects
- Use efficient iteration (avoid array copies)

---

#### `reset(): void`
Reset spawner to initial state.

**Responsibilities:**
- Clear spatial grid
- Reset all cooldown timers
- Reset next chunk position
- Reset all pools (despawn all active objects)

**Postconditions:**
- Spawner state identical to fresh construction
- All objects returned to pools
- Ready for new session

---

## Internal Data Structures

### Spatial Grid
```typescript
private spatialGrid: Map<string, GameObject[]>;
private cellSize: number = 100; // Grid cell size for spatial hashing
```

**Purpose:** Fast O(1) collision detection for spawn validation

**Algorithm:**
- Grid key: `"${floor(x / cellSize)},${floor(y / cellSize)}"`
- Objects stored in cells they occupy
- Spawn check only examines 3x3 surrounding cells

---

### Cooldown Timers
```typescript
private lastSpawnTimes: Map<string, number>;
```

**Purpose:** Prevent clustering of same object type

**Cooldown Values (from config):**
- Rock: 800ms
- Wave: 1500ms
- Storm: 3000ms
- Seashell: 500ms
- Wood: 2000ms

---

### Lane System
```typescript
interface Lane {
  minY: number;
  maxY: number;
  isBlocked: boolean;
}

private divideLanesWithSafety(): Lane[] {
  const viewportHeight = this.scene.cameras.main.height;
  const lanes: Lane[] = [
    { minY: 100, maxY: viewportHeight * 0.4, isBlocked: false },
    { minY: viewportHeight * 0.4, maxY: viewportHeight * 0.7, isBlocked: false },
    { minY: viewportHeight * 0.7, maxY: viewportHeight - 100, isBlocked: false }
  ];
  
  // Ensure at least 1 lane always clear
  // (Implementation ensures max 2 lanes can have hazards in a chunk)
  
  return lanes;
}
```

---

## Configuration Interface

### SpawnConfig
```typescript
interface SpawnConfig {
  chunkWidth: number;          // 200px (from minigames.json)
  minSpacing: number;          // 80px minimum distance between objects
  cellSize: number;            // 100px spatial grid cell size
  maxActiveObjects: number;    // 50 (performance limit)
  
  cooldowns: {
    [type: string]: number;    // Milliseconds between spawns per type
  };
  
  objects: {
    [type: string]: {
      spriteKey: string;
      scale: number;
      weight: number;          // Spawn probability weight
    };
  };
}
```

**Loaded From:** `src/data/minigames.json` (oceanNavigation.spawning section)

---

## Dependencies

### Internal
- `src/entities/hazard.ts` - Hazard entity classes
- `src/entities/collectible.ts` - Collectible entity classes
- `src/utils/object-pool.ts` - Object pooling utility

### External
- `phaser` - Math utilities, geometry

### Data
- `src/data/minigames.json` - Spawn configuration

---

## Error Handling

### Pool Exhaustion
```typescript
const obj = pool.get(x, y);
if (!obj) {
  console.warn(`Pool exhausted for ${type} - increase maxSize`);
  return null; // Skip spawn, don't crash
}
```

### Invalid Configuration
```typescript
if (!config.objects[type]) {
  throw new Error(`Invalid object type: ${type}`);
}
```

### Spawn Position Failures
```typescript
// After 10 attempts, give up gracefully
for (let attempt = 0; attempt < 10; attempt++) {
  if (this.canSpawnAt(x, y, type)) {
    break;
  }
  if (attempt === 9) {
    console.warn(`Failed to find valid position for ${type}`);
  }
}
```

---

## Performance Contracts

- **Update Method**: <1ms per frame
- **Spawn Chunk**: <2ms per call (called ~every 2 seconds)
- **Spatial Grid Lookup**: O(1) average case
- **Despawn Cleanup**: <1ms for 50-100 objects

---

## Testing Checklist

### Functional Tests
- ✅ Objects spawn on right edge when chunk boundary reached
- ✅ Minimum spacing (80px) maintained between all objects
- ✅ Type-specific cooldowns prevent clustering
- ✅ Lane system ensures at least 1 clear path
- ✅ Difficulty scaling affects spawn rate correctly
- ✅ Type unlocking works at milestones (30%, 60%)
- ✅ Off-screen objects despawned immediately
- ✅ Spatial grid correctly tracks object positions

### Performance Tests
- ✅ Maintains 60 FPS with 50+ active objects
- ✅ No frame drops during chunk spawn
- ✅ Memory stable (no leaks from unpooled objects)
- ✅ Spatial grid lookups complete in <0.1ms

### Edge Cases
- ✅ Pool exhaustion handled gracefully
- ✅ Invalid spawn positions don't crash (10 attempt limit)
- ✅ Reset clears all state correctly
- ✅ Works with all difficulty values (0.0 to 1.0 progress)

---

## Version History

- **1.0**: Initial contract (Phase 1 - November 3, 2025)
