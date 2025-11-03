# Data Model: Ocean Navigation Mini-Game

**Feature**: 002-ocean-navigation  
**Date**: November 3, 2025  
**Status**: Phase 1 Complete

## Overview

This document defines the data structures and entities for the ocean navigation mini-game. All entities align with the scene-first architecture and data-driven design principles from the constitution.

## Core Entities

### 1. NavigationSession

Represents a single playthrough of the mini-game from start to completion or failure.

**TypeScript Interface:**
```typescript
interface NavigationSession {
  // Timing
  startTime: number;           // Timestamp when session began
  elapsedTime: number;         // Milliseconds elapsed since start
  targetDuration: number;      // Target session duration (90000ms = 1.5 min)
  
  // Progress
  distanceTraveled: number;    // Horizontal distance scrolled (pixels)
  scrollSpeed: number;         // Current scroll speed (px/s)
  
  // Statistics
  shellsCollected: number;     // Shells collected this session
  damagesTaken: number;        // Number of hazard collisions
  woodCollected: number;       // Wood pieces collected
  
  // State
  status: 'in-progress' | 'success' | 'failure';
  completionReason?: 'destination-reached' | 'raft-destroyed' | 'abandoned';
}
```

**Lifecycle:**
1. **Created** when mini-game scene starts
2. **Updated** every frame with elapsed time and distance
3. **Completed** when:
   - Success: `elapsedTime >= targetDuration`
   - Failure: `raftHealth <= 0`
   - Abandoned: Player quits before completion
4. **Persisted** only on success (shells added to total)

**Validation Rules:**
- `elapsedTime` must be ≥ 0
- `distanceTraveled` must be ≥ 0
- `shellsCollected` must be ≥ 0
- `damagesTaken` must be ≥ 0
- `status` transitions: `in-progress` → `success` or `failure` (no reversal)

---

### 2. RaftState

Represents the player's vessel condition and status during navigation.

**TypeScript Interface:**
```typescript
interface RaftState {
  // Position & Movement
  x: number;                   // Horizontal position (mostly static during auto-scroll)
  y: number;                   // Vertical position (player-controlled)
  velocityY: number;           // Vertical movement speed
  
  // Health System
  health: number;              // Current health (0-3)
  maxHealth: number;           // Maximum health (3)
  isInvulnerable: boolean;     // Brief invulnerability after taking damage
  invulnerabilityTimer: number; // Milliseconds remaining
  
  // Collision State
  collisionBounds: {
    width: number;
    height: number;
    offsetX: number;
    offsetY: number;
  };
  
  // Visual State
  isVisible: boolean;
  isDamaged: boolean;          // Visual feedback flag (flashing)
}
```

**State Transitions:**
```
health = 3 (full) → health = 2 (damaged) → health = 1 (critical) → health = 0 (destroyed)
                ↑
                └── wood collected: health += 1 (capped at maxHealth)
```

**Validation Rules:**
- `health` must be in range [0, maxHealth]
- `maxHealth` must be 3 (per FR-013)
- `isInvulnerable` is true for 500ms after taking damage
- Cannot collect wood when `health == maxHealth`
- `y` position must stay within viewport bounds

**Enhanced from 001-ocean-raft-foundation:**
- Adds health system (new)
- Adds invulnerability frames (new)
- Adds damage visual state (new)
- Retains existing movement mechanics

---

### 3. OceanHazard

Base entity for all dangerous obstacles that damage the raft.

**TypeScript Interface:**
```typescript
interface OceanHazard {
  // Identity
  id: string;                  // Unique identifier
  type: 'rock' | 'wave' | 'storm';
  
  // Position & Movement
  x: number;                   // Horizontal position
  y: number;                   // Vertical position
  velocityX: number;           // Leftward scroll speed
  
  // Collision
  collisionShape: 'circle' | 'rectangle';
  collisionRadius?: number;    // If circle
  collisionBounds?: {          // If rectangle
    width: number;
    height: number;
  };
  
  // Properties
  damage: number;              // Health points to subtract (typically 1)
  isActive: boolean;           // Whether hazard can cause damage
  hasCollided: boolean;        // Prevents multiple collisions
  
  // Visuals
  spriteKey: string;           // Asset reference
  scale: number;               // Size multiplier
}
```

**Specific Hazard Types:**

#### 3a. Rock
```typescript
interface Rock extends OceanHazard {
  type: 'rock';
  collisionShape: 'circle';
  collisionRadius: 30;
  damage: 1;
  spriteKey: 'rock';
}
```
- **Spawn Weight**: 0.5 (50% of hazards)
- **Cooldown**: 800ms between spawns
- **Behavior**: Static obstacle, no special effects

#### 3b. Wave
```typescript
interface Wave extends OceanHazard {
  type: 'wave';
  collisionShape: 'rectangle';
  collisionBounds: { width: 60, height: 80 };
  damage: 1;
  spriteKey: 'wave';
  pushForce: number;           // Vertical displacement force
}
```
- **Spawn Weight**: 0.3 (30% of hazards)
- **Cooldown**: 1500ms between spawns
- **Behavior**: Pushes raft vertically on collision, causing control challenge
- **Special**: Applies `pushForce` to raft's `velocityY` on collision

#### 3c. Storm
```typescript
interface Storm extends OceanHazard {
  type: 'storm';
  collisionShape: 'circle';
  collisionRadius: 100;
  damage: 1;
  spriteKey: 'storm';
  duration: number;            // How long storm effect lasts
  intensityMultiplier: number; // Difficulty increase while in storm
}
```
- **Spawn Weight**: 0.2 (20% of hazards)
- **Cooldown**: 3000ms between spawns
- **Behavior**: Large area of effect, reduces visibility, increases spawn density
- **Unlocked**: At 60% progress milestone

**Lifecycle:**
1. **Spawned** by ProceduralSpawner at right edge of viewport
2. **Updated** every frame (moves left with scroll speed)
3. **Collision** detected by Arcade Physics overlap
4. **Despawned** when `x < -100` (off left edge)

**Validation Rules:**
- `damage` must be > 0
- `velocityX` must be < 0 (leftward movement)
- `hasCollided` prevents re-triggering on same hazard
- Only unlocked hazard types can spawn at current difficulty

---

### 4. Collectible

Represents items the player can collect for benefits.

**TypeScript Interface:**
```typescript
interface Collectible {
  // Identity
  id: string;
  type: 'seashell' | 'wood';
  
  // Position & Movement
  x: number;
  y: number;
  velocityX: number;           // Leftward scroll speed
  
  // Collision
  collectionRadius: number;    // Distance for collection trigger
  
  // State
  isCollected: boolean;        // Whether already collected
  isActive: boolean;           // Whether can be collected
  
  // Visuals
  spriteKey: string;
  scale: number;
  bobSpeed: number;            // Float animation speed
  bobAmplitude: number;        // Float animation height
}
```

**Specific Collectible Types:**

#### 4a. Seashell
```typescript
interface Seashell extends Collectible {
  type: 'seashell';
  collectionRadius: 40;
  spriteKey: 'seashell';
  value: 1;                    // Shells added to count
}
```
- **Spawn Weight**: 0.7 (70% of collectibles)
- **Cooldown**: 500ms between spawns
- **Effect**: Adds 1 to `NavigationSession.shellsCollected`
- **Persistence**: Saved to LocalStorage only on session success

#### 4b. Wood
```typescript
interface Wood extends Collectible {
  type: 'wood';
  collectionRadius: 40;
  spriteKey: 'wood';
  healAmount: 1;               // Health points restored
}
```
- **Spawn Weight**: 0.3 (30% of collectibles)
- **Cooldown**: 2000ms between spawns
- **Effect**: Restores 1 health point to raft (capped at maxHealth)
- **Constraint**: Cannot collect if `raftHealth == maxHealth`
- **Unlocked**: At 30% progress milestone

**Lifecycle:**
1. **Spawned** by ProceduralSpawner at right edge
2. **Updated** every frame (moves left, bobs vertically)
3. **Collection** detected by Arcade Physics overlap
4. **Despawned** immediately on collection or when off-screen

**Validation Rules:**
- `collectionRadius` must be > 0
- `isCollected` prevents double-collection
- Wood collection fails gracefully if raft at max health

---

### 5. DifficultyParams

Defines the current difficulty state for procedural generation.

**TypeScript Interface:**
```typescript
interface DifficultyParams {
  // Progression
  progress: number;            // 0.0 to 1.0 (0% to 100%)
  distanceTraveled: number;    // Pixels scrolled
  
  // Spawn Rates
  spawnRate: number;           // Objects per second (0.5 to 2.0)
  hazardRatio: number;         // % of spawns that are hazards (0.5 to 0.7)
  
  // Speed
  scrollSpeedMultiplier: number; // 1.0 to 1.3
  
  // Type Availability
  availableHazards: ('rock' | 'wave' | 'storm')[];
  availableCollectibles: ('seashell' | 'wood')[];
}
```

**Calculation Formula:**
```typescript
function calculateDifficulty(distanceTraveled: number): DifficultyParams {
  const totalDistance = 9000; // 100 px/s * 90s
  const progress = Math.min(distanceTraveled / totalDistance, 1.0);
  
  return {
    progress,
    distanceTraveled,
    
    // Exponential curve for spawn rate
    spawnRate: 0.5 + (1.5 * Math.pow(progress, 1.5)),
    
    // Linear increase for hazard ratio
    hazardRatio: 0.5 + (0.2 * progress),
    
    // Linear increase for scroll speed
    scrollSpeedMultiplier: 1.0 + (0.3 * progress),
    
    // Milestone-based type unlocking
    availableHazards: [
      'rock',
      ...(progress >= 0.3 ? ['wave'] : []),
      ...(progress >= 0.6 ? ['storm'] : [])
    ],
    availableCollectibles: [
      'seashell',
      ...(progress >= 0.3 ? ['wood'] : [])
    ]
  };
}
```

**Milestone Thresholds:**
- **0% (Start)**: Rocks + Seashells only
- **30%**: Unlock Waves + Wood
- **60%**: Unlock Storms

**Validation Rules:**
- `progress` must be in range [0.0, 1.0]
- `spawnRate` must be in range [0.5, 2.0]
- `hazardRatio` must be in range [0.5, 0.7]
- `scrollSpeedMultiplier` must be in range [1.0, 1.3]

---

### 6. ShellCollection

Persistent data structure for tracking total shells across all sessions.

**TypeScript Interface:**
```typescript
interface ShellCollection {
  totalShells: number;         // Total shells from all successful sessions
  lastUpdated: number;         // Timestamp of last save
  sessionsCompleted: number;   // Number of successful completions
  
  // Session History (optional, for analytics)
  history?: {
    sessionId: string;
    shellsEarned: number;
    completedAt: number;
  }[];
}
```

**LocalStorage Key:** `spirit-of-the-wayfinder:shellCollection`

**Persistence Logic:**
```typescript
// Load on game start
const saved = localStorage.getItem('spirit-of-the-wayfinder:shellCollection');
const shellCollection: ShellCollection = saved 
  ? JSON.parse(saved)
  : { totalShells: 0, lastUpdated: Date.now(), sessionsCompleted: 0 };

// Save on successful session completion
function saveShells(sessionShells: number): void {
  shellCollection.totalShells += sessionShells;
  shellCollection.sessionsCompleted += 1;
  shellCollection.lastUpdated = Date.now();
  
  localStorage.setItem(
    'spirit-of-the-wayfinder:shellCollection',
    JSON.stringify(shellCollection)
  );
}
```

**Validation Rules:**
- `totalShells` must be ≥ 0
- Only increment on `status === 'success'`
- If LocalStorage unavailable, fail gracefully (log warning, continue with in-memory only)

---

## Entity Relationships

```
NavigationSession (1)
  ├─> RaftState (1)
  ├─> OceanHazard (*) [spawned dynamically]
  │   ├─> Rock
  │   ├─> Wave
  │   └─> Storm
  ├─> Collectible (*) [spawned dynamically]
  │   ├─> Seashell
  │   └─> Wood
  └─> DifficultyParams (1) [calculated from session progress]

ShellCollection (1) [persistent]
  └─> Receives shellsCollected from successful NavigationSession
```

**Key Interactions:**
1. **RaftState** collides with **OceanHazard** → `health -= hazard.damage`
2. **RaftState** collects **Seashell** → `NavigationSession.shellsCollected += 1`
3. **RaftState** collects **Wood** → `health = Math.min(health + 1, maxHealth)`
4. **NavigationSession** reaches target duration → `status = 'success'` → `ShellCollection.totalShells += shellsCollected`
5. **RaftState.health** reaches 0 → `NavigationSession.status = 'failure'` → shells discarded

---

## Configuration Data

All entity parameters are defined in `src/data/minigames.json`:

```json
{
  "oceanNavigation": {
    "session": {
      "targetDuration": 90000,
      "scrollSpeed": 100,
      "totalDistance": 9000
    },
    "raft": {
      "maxHealth": 3,
      "invulnerabilityDuration": 500,
      "moveSpeed": 200
    },
    "spawning": {
      "chunkWidth": 200,
      "minSpacing": 80,
      "maxActiveObjects": 50
    },
    "difficulty": {
      "spawnRate": {
        "start": 0.5,
        "end": 2.0,
        "exponent": 1.5
      },
      "hazardRatio": {
        "start": 0.5,
        "end": 0.7
      },
      "speedMultiplier": {
        "start": 1.0,
        "end": 1.3
      },
      "milestones": [
        { "progress": 0.0, "unlocks": ["rock", "seashell"] },
        { "progress": 0.3, "unlocks": ["wave", "wood"] },
        { "progress": 0.6, "unlocks": ["storm"] }
      ]
    },
    "hazards": {
      "rock": {
        "damage": 1,
        "spawnWeight": 0.5,
        "cooldown": 800,
        "collisionRadius": 30,
        "spriteKey": "rock"
      },
      "wave": {
        "damage": 1,
        "spawnWeight": 0.3,
        "cooldown": 1500,
        "collisionBounds": { "width": 60, "height": 80 },
        "pushForce": 150,
        "spriteKey": "wave"
      },
      "storm": {
        "damage": 1,
        "spawnWeight": 0.2,
        "cooldown": 3000,
        "collisionRadius": 100,
        "duration": 5000,
        "intensityMultiplier": 1.5,
        "spriteKey": "storm"
      }
    },
    "collectibles": {
      "seashell": {
        "spawnWeight": 0.7,
        "cooldown": 500,
        "collectionRadius": 40,
        "value": 1,
        "spriteKey": "seashell"
      },
      "wood": {
        "spawnWeight": 0.3,
        "cooldown": 2000,
        "collectionRadius": 40,
        "healAmount": 1,
        "spriteKey": "wood"
      }
    }
  }
}
```

---

## Type Definitions

TypeScript type definitions will be added to `src/types/game.d.ts`:

```typescript
// Add to existing game.d.ts

declare namespace OceanNavigation {
  interface Session {
    startTime: number;
    elapsedTime: number;
    targetDuration: number;
    distanceTraveled: number;
    scrollSpeed: number;
    shellsCollected: number;
    damagesTaken: number;
    woodCollected: number;
    status: 'in-progress' | 'success' | 'failure';
    completionReason?: 'destination-reached' | 'raft-destroyed' | 'abandoned';
  }

  interface RaftState {
    x: number;
    y: number;
    velocityY: number;
    health: number;
    maxHealth: number;
    isInvulnerable: boolean;
    invulnerabilityTimer: number;
    collisionBounds: {
      width: number;
      height: number;
      offsetX: number;
      offsetY: number;
    };
    isVisible: boolean;
    isDamaged: boolean;
  }

  type HazardType = 'rock' | 'wave' | 'storm';
  type CollectibleType = 'seashell' | 'wood';

  interface Hazard {
    id: string;
    type: HazardType;
    x: number;
    y: number;
    velocityX: number;
    collisionShape: 'circle' | 'rectangle';
    collisionRadius?: number;
    collisionBounds?: { width: number; height: number };
    damage: number;
    isActive: boolean;
    hasCollided: boolean;
    spriteKey: string;
    scale: number;
  }

  interface Collectible {
    id: string;
    type: CollectibleType;
    x: number;
    y: number;
    velocityX: number;
    collectionRadius: number;
    isCollected: boolean;
    isActive: boolean;
    spriteKey: string;
    scale: number;
    bobSpeed: number;
    bobAmplitude: number;
  }

  interface DifficultyParams {
    progress: number;
    distanceTraveled: number;
    spawnRate: number;
    hazardRatio: number;
    scrollSpeedMultiplier: number;
    availableHazards: HazardType[];
    availableCollectibles: CollectibleType[];
  }

  interface ShellCollection {
    totalShells: number;
    lastUpdated: number;
    sessionsCompleted: number;
    history?: Array<{
      sessionId: string;
      shellsEarned: number;
      completedAt: number;
    }>;
  }
}
```

---

## Summary

This data model provides:
- **6 core entities** with clear responsibilities
- **Type-safe interfaces** for all game objects
- **Validation rules** to prevent invalid states
- **Data-driven configuration** via JSON
- **Persistence mechanism** for shell collection
- **Clear relationships** between entities

All entities align with:
- ✅ **Scene-First Architecture**: Entities managed by OceanNavigationScene
- ✅ **Data-Driven Design**: All parameters in minigames.json
- ✅ **Performance Requirements**: Optimized for 60 FPS with pooling
- ✅ **Browser-First**: LocalStorage for persistence, no server needed
