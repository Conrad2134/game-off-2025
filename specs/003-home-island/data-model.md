# Data Model: Home Island Scene

**Feature**: 003-home-island  
**Date**: November 3, 2025  
**Status**: Complete

## Overview

This document defines all entities, their fields, relationships, and validation rules for the home island scene implementation. All entities follow the scene-first, data-driven architecture defined in the project constitution.

---

## Entity Definitions

### 1. Player Character

**Description**: The player's controllable avatar in the home island scene using 2D top-down movement.

**TypeScript Interface:**
```typescript
interface PlayerCharacterState {
  // Position
  x: number;
  y: number;
  
  // Movement
  velocityX: number;
  velocityY: number;
  speed: number; // pixels per second (default: 150)
  
  // State
  isMoving: boolean;
  facingDirection: 'up' | 'down' | 'left' | 'right';
  
  // Interaction
  canInteract: boolean;
  inDialog: boolean;
  nearestInteractable: string | null; // NPC/Stall ID
  
  // Physics
  collisionBounds: {
    width: number;
    height: number;
    offsetX: number;
    offsetY: number;
  };
}
```

**Validation Rules:**
- `x`, `y` must be within scene bounds (0 to scene width/height)
- `speed` must be positive, range 100-200 pixels/second
- `velocityX`, `velocityY` range: -speed to +speed
- `facingDirection` must be one of four cardinal directions
- `canInteract` is false when `inDialog` is true

**State Transitions:**
```
idle → moving (when velocity ≠ 0)
moving → idle (when velocity = 0)
canInteract → inDialog (when Enter pressed near NPC)
inDialog → canInteract (when Enter pressed to close dialog)
```

**Relationships:**
- Has collision with: Terrain, NPCs, Stalls
- Can interact with: Stationary NPCs, Wandering NPCs (when stopped), Stalls

---

### 2. Stationary NPC

**Description**: Non-player characters fixed at specific locations who can be interacted with for dialog.

**TypeScript Interface:**
```typescript
interface StationaryNPC {
  // Identity
  id: string; // Unique identifier (e.g., "npc-fisherman-01")
  npcType: string; // References dialogues.json (e.g., "fisherman")
  
  // Position (fixed)
  x: number;
  y: number;
  
  // Appearance
  spriteKey: string; // References assets.json
  facingDirection: 'up' | 'down' | 'left' | 'right';
  
  // Interaction
  interactionRange: number; // pixels (default: 60 = 1.5 tiles)
  dialogContent: DialogContent;
  
  // Physics
  collisionBounds: {
    width: number;
    height: number;
  };
  
  // State
  isInteractable: boolean; // Can be disabled for cutscenes, etc.
  hasBeenInteractedWith: boolean; // Track first interaction
}

interface DialogContent {
  greeting: string; // Initial "Hello" message
  // Future: conversations, quests
}
```

**Validation Rules:**
- `id` must be unique across all NPCs
- `x`, `y` must be within walkable island area
- `interactionRange` must be positive, typical range 40-100 pixels
- `spriteKey` must exist in assets.json
- `facingDirection` must be valid cardinal direction

**Data Source:**
- Configuration: `src/data/entities.json`
- Dialog content: `src/data/dialogues.json`

**Example Data:**
```json
// entities.json
{
  "stationaryNPCs": [
    {
      "id": "npc-fisherman-01",
      "npcType": "fisherman",
      "x": 200,
      "y": 450,
      "spriteKey": "npc-fisherman",
      "facingDirection": "down",
      "interactionRange": 60,
      "collisionBounds": { "width": 32, "height": 32 }
    }
  ]
}

// dialogues.json
{
  "fisherman": {
    "greeting": "Hello, sailor! The seas have been calm today.",
    "id": "npc-fisherman"
  }
}
```

---

### 3. Wandering NPC

**Description**: Mobile non-player characters that move autonomously using random wandering behavior.

**TypeScript Interface:**
```typescript
interface WanderingNPC {
  // Identity
  id: string;
  npcType: string; // References dialogues.json (if interactable)
  
  // Position (dynamic)
  x: number;
  y: number;
  
  // Movement
  velocityX: number;
  velocityY: number;
  speed: number; // pixels per second (default: 50, slower than player)
  
  // Wandering AI
  wanderTimer: number; // milliseconds since last direction change
  wanderInterval: number; // milliseconds between direction changes (default: 2000)
  currentDirection: { x: number; y: number }; // Normalized vector
  
  // Appearance
  spriteKey: string;
  facingDirection: 'up' | 'down' | 'left' | 'right';
  
  // Interaction (optional - some wandering NPCs may not be interactable)
  isInteractable: boolean;
  interactionRange: number; // Only used if isInteractable = true
  dialogContent: DialogContent | null;
  
  // Physics
  collisionBounds: {
    width: number;
    height: number;
  };
  
  // Constraints
  wanderBounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } | null; // Optional: restrict wandering area
}
```

**Validation Rules:**
- `id` must be unique across all entities
- `speed` must be positive, typically 30-70 pixels/second (slower than player)
- `wanderInterval` must be positive, typical range 1000-5000 ms
- `currentDirection` must be normalized (magnitude ≈ 1) or zero vector
- If `isInteractable` is true, `dialogContent` must not be null
- `wanderBounds` if set, must be within scene bounds

**State Transitions:**
```
idle → wandering (after wanderInterval)
wandering → idle (50% chance on direction change)
wandering → wandering-new-direction (after wanderInterval)
wandering → idle (on collision with obstacle)
```

**Behavior Logic:**
```typescript
// Direction selection
const directions = [
  { x: 1, y: 0 },    // right
  { x: -1, y: 0 },   // left
  { x: 0, y: 1 },    // down
  { x: 0, y: -1 },   // up
  { x: 0.707, y: 0.707 },   // diagonal down-right
  { x: -0.707, y: 0.707 },  // diagonal down-left
  { x: 0.707, y: -0.707 },  // diagonal up-right
  { x: -0.707, y: -0.707 }  // diagonal up-left
];

// 50% chance to stop, otherwise pick random direction
if (Math.random() < 0.5) {
  currentDirection = { x: 0, y: 0 };
} else {
  currentDirection = randomChoice(directions);
}
```

**Example Data:**
```json
{
  "wanderingNPCs": [
    {
      "id": "npc-villager-01",
      "npcType": "villager",
      "x": 300,
      "y": 250,
      "spriteKey": "npc-villager",
      "speed": 50,
      "wanderInterval": 2000,
      "isInteractable": false,
      "collisionBounds": { "width": 32, "height": 32 },
      "wanderBounds": {
        "minX": 100,
        "maxX": 500,
        "minY": 100,
        "maxY": 400
      }
    }
  ]
}
```

---

### 4. Stall

**Description**: Interactive structures at fixed locations representing shops, quest givers, or services.

**TypeScript Interface:**
```typescript
interface Stall {
  // Identity
  id: string; // Unique identifier (e.g., "stall-merchant-01")
  stallType: 'merchant' | 'dock' | 'quest-board' | 'upgrade-station';
  
  // Position (fixed)
  x: number;
  y: number;
  
  // Appearance
  spriteKey: string; // References assets.json
  
  // Interaction
  interactionRange: number; // pixels (default: 60)
  interactionMessage: string; // Initially placeholder (e.g., "Coming Soon!")
  
  // Physics
  collisionBounds: {
    width: number;
    height: number;
  };
  
  // State
  isActive: boolean; // Can be disabled for narrative reasons
  
  // Future: Functionality hooks
  functionalityType: string | null; // Reserved for future features
}
```

**Validation Rules:**
- `id` must be unique across all stalls
- `x`, `y` must be within island bounds
- `interactionRange` must be positive
- `stallType` must be one of defined types
- `collisionBounds` must be larger than player collision bounds

**Special Cases:**
- **Dock Stall**: Triggers scene transition to ocean navigation
  - `functionalityType: "scene-transition"`
  - `interactionMessage: "Board your raft?"`
  
**Example Data:**
```json
{
  "stalls": [
    {
      "id": "stall-merchant-01",
      "stallType": "merchant",
      "x": 350,
      "y": 200,
      "spriteKey": "stall-shop",
      "interactionRange": 60,
      "interactionMessage": "Merchant's Stall - Coming Soon!",
      "collisionBounds": { "width": 64, "height": 48 },
      "isActive": true,
      "functionalityType": null
    },
    {
      "id": "stall-dock-01",
      "stallType": "dock",
      "x": 600,
      "y": 500,
      "spriteKey": "dock",
      "interactionRange": 80,
      "interactionMessage": "Board your raft and set sail?",
      "collisionBounds": { "width": 96, "height": 64 },
      "isActive": true,
      "functionalityType": "scene-transition"
    }
  ]
}
```

---

### 5. Dialog System State

**Description**: Represents the current state of the dialog system.

**TypeScript Interface:**
```typescript
interface DialogSystemState {
  // Active dialog
  isActive: boolean;
  currentSpeaker: {
    id: string; // NPC or Stall ID
    name: string; // Display name
    type: 'npc' | 'stall';
  } | null;
  
  // Message
  currentMessage: string;
  
  // Input
  canDismiss: boolean; // Prevents rapid open/close
  enterKeyPressed: boolean; // Debouncing state
  
  // Visual
  isVisible: boolean; // Dialog box visibility
  fadeState: 'idle' | 'fading-in' | 'fading-out';
}
```

**Validation Rules:**
- If `isActive` is true, `currentSpeaker` must not be null
- If `isActive` is true, `currentMessage` must not be empty
- `canDismiss` should be false for at least 100ms after dialog opens

**State Machine:**
```
closed → opening (when interaction triggered)
opening → open (after fade-in complete or immediate)
open → closing (when Enter pressed)
closing → closed (after fade-out or immediate)
```

---

### 6. Home Island Scene State

**Description**: Overall scene state and configuration.

**TypeScript Interface:**
```typescript
interface HomeIslandSceneState {
  // Scene metadata
  sceneKey: 'home-island';
  
  // Environment
  terrain: {
    width: number;
    height: number;
    tileSize: number; // pixels (e.g., 32 or 40)
  };
  
  // Boundaries
  walkableBounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  
  // Entities
  player: PlayerCharacterState;
  stationaryNPCs: StationaryNPC[];
  wanderingNPCs: WanderingNPC[];
  stalls: Stall[];
  
  // Systems
  dialogSystem: DialogSystemState;
  interactionSystem: {
    interactionRange: number; // Global default
    nearestInteractable: {
      id: string;
      type: 'npc' | 'stall';
      distance: number;
    } | null;
  };
  
  // Spawn points
  spawnPoints: {
    [key: string]: { x: number; y: number };
  };
  
  // Session data
  returnData: {
    fromScene: string | null;
    spawnPoint: string;
  };
  
  // Persistent state (from LocalStorage)
  shellCount: number;
}
```

**Spawn Points:**
```json
{
  "default": { "x": 400, "y": 300 },    // Initial spawn
  "dock": { "x": 600, "y": 480 },       // Returning from ocean
  "north-entrance": { "x": 400, "y": 50 } // Future: other areas
}
```

---

### 7. Scene Transition Data

**Description**: Data passed between scenes for continuity.

**TypeScript Interface:**
```typescript
interface SceneTransitionData {
  // Source scene
  fromScene: 'home-island' | 'ocean' | 'start';
  
  // Destination spawn
  spawnPoint: string;
  
  // Optional: Player state preservation
  playerData?: {
    position?: { x: number; y: number };
    facingDirection?: 'up' | 'down' | 'left' | 'right';
  };
  
  // Optional: Session results (from mini-games)
  sessionResults?: {
    success: boolean;
    shellsCollected: number;
    damagesTaken: number;
  };
}
```

**Usage Examples:**
```typescript
// Home Island → Ocean Navigation
this.scene.start('ocean', {
  fromScene: 'home-island',
  spawnPoint: 'dock',
  returnScene: 'home-island' // Ocean needs to know where to return
});

// Ocean Navigation → Home Island
this.scene.start('home-island', {
  fromScene: 'ocean',
  spawnPoint: 'dock',
  sessionResults: {
    success: true,
    shellsCollected: 5,
    damagesTaken: 2
  }
});
```

---

## Data Files Structure

### src/data/entities.json

```json
{
  "$schema": "../types/entities.schema.json",
  "homeIsland": {
    "terrain": {
      "width": 800,
      "height": 600,
      "tileSize": 40
    },
    "walkableBounds": {
      "minX": 50,
      "maxX": 750,
      "minY": 50,
      "maxY": 550
    },
    "spawnPoints": {
      "default": { "x": 400, "y": 300 },
      "dock": { "x": 600, "y": 480 }
    },
    "stationaryNPCs": [
      {
        "id": "npc-fisherman-01",
        "npcType": "fisherman",
        "x": 200,
        "y": 450,
        "spriteKey": "npc-fisherman",
        "facingDirection": "down",
        "interactionRange": 60,
        "collisionBounds": { "width": 32, "height": 32 },
        "isInteractable": true
      },
      {
        "id": "npc-elder-01",
        "npcType": "elder",
        "x": 400,
        "y": 150,
        "spriteKey": "npc-elder",
        "facingDirection": "down",
        "interactionRange": 60,
        "collisionBounds": { "width": 32, "height": 32 },
        "isInteractable": true
      }
    ],
    "wanderingNPCs": [
      {
        "id": "npc-villager-01",
        "npcType": "villager",
        "x": 300,
        "y": 250,
        "spriteKey": "npc-villager",
        "speed": 50,
        "wanderInterval": 2000,
        "isInteractable": false,
        "collisionBounds": { "width": 32, "height": 32 },
        "wanderBounds": {
          "minX": 100,
          "maxX": 500,
          "minY": 100,
          "maxY": 400
        }
      }
    ],
    "stalls": [
      {
        "id": "stall-merchant-01",
        "stallType": "merchant",
        "x": 350,
        "y": 200,
        "spriteKey": "stall-shop",
        "interactionRange": 60,
        "interactionMessage": "Merchant's Stall - Coming Soon!",
        "collisionBounds": { "width": 64, "height": 48 },
        "isActive": true,
        "functionalityType": null
      },
      {
        "id": "stall-dock-01",
        "stallType": "dock",
        "x": 600,
        "y": 500,
        "spriteKey": "dock",
        "interactionRange": 80,
        "interactionMessage": "Board your raft and set sail?",
        "collisionBounds": { "width": 96, "height": 64 },
        "isActive": true,
        "functionalityType": "scene-transition"
      }
    ]
  }
}
```

### src/data/dialogues.json

```json
{
  "$schema": "../types/dialogues.schema.json",
  "fisherman": {
    "id": "npc-fisherman",
    "name": "Fisherman",
    "greeting": "Hello, sailor! The seas have been calm today. Perfect for gathering shells!"
  },
  "elder": {
    "id": "npc-elder",
    "name": "Island Elder",
    "greeting": "Welcome, young wayfinder. The ocean calls to those brave enough to answer."
  },
  "merchant": {
    "id": "npc-merchant",
    "name": "Merchant",
    "greeting": "Greetings! I have wares to trade... well, I will soon!"
  },
  "villager": {
    "id": "npc-villager",
    "name": "Villager",
    "greeting": "Nice weather we're having!"
  }
}
```

### src/data/assets.json (additions)

```json
{
  "sprites": {
    "player-character": "assets/sprites/characters/player.svg",
    "npc-fisherman": "assets/sprites/characters/npc-fisherman.svg",
    "npc-elder": "assets/sprites/characters/npc-elder.svg",
    "npc-villager": "assets/sprites/characters/npc-villager.svg",
    "npc-merchant": "assets/sprites/characters/npc-merchant.svg",
    "stall-shop": "assets/sprites/structures/stall-shop.svg",
    "dock": "assets/sprites/structures/dock.svg",
    "interaction-icon": "assets/sprites/ui/interact-icon.svg",
    "tree": "assets/sprites/terrain/tree.svg",
    "rock-obstacle": "assets/sprites/terrain/rock.svg",
    "sand-tile": "assets/sprites/terrain/sand.svg",
    "water-tile": "assets/sprites/terrain/water.svg"
  }
}
```

---

## Relationships Diagram

```
┌──────────────────┐
│ HomeIslandScene  │
└────────┬─────────┘
         │
         ├─── Player Character
         │     ├─── collides with → Terrain
         │     ├─── collides with → NPCs
         │     ├─── collides with → Stalls
         │     └─── interacts with → Nearest Interactable
         │
         ├─── Stationary NPCs (array)
         │     ├─── has → Dialog Content (from dialogues.json)
         │     └─── detected by → Interaction System
         │
         ├─── Wandering NPCs (array)
         │     ├─── has → Wandering AI State
         │     ├─── collides with → Terrain
         │     ├─── collides with → Other NPCs
         │     └─── optionally has → Dialog Content
         │
         ├─── Stalls (array)
         │     ├─── has → Interaction Message
         │     └─── optionally triggers → Scene Transition
         │
         ├─── Dialog System
         │     ├─── displays message from → NPC or Stall
         │     └─── blocks → Player Movement
         │
         └─── Interaction System
               └─── finds → Nearest Interactable within range
```

---

## Validation Summary

### At Scene Load:
1. Validate all entity IDs are unique
2. Verify all `spriteKey` references exist in `assets.json`
3. Verify all `npcType` references exist in `dialogues.json`
4. Check all positions are within scene bounds
5. Validate spawn points exist in configuration

### At Runtime:
1. Distance calculations for interaction range
2. Collision bounds overlap for physics
3. Dialog state machine transitions
4. Wandering bounds enforcement
5. Scene transition data validation

### Error Handling:
- Missing sprite → Use colored rectangle fallback (existing pattern)
- Missing dialog → Display generic "Hello!" message
- Invalid spawn point → Use "default" spawn
- Out-of-bounds position → Clamp to walkable bounds

---

## TypeScript Type Definitions

**File**: `src/types/game.d.ts` (additions)

```typescript
// Entities
export interface PlayerCharacterState { /* as defined above */ }
export interface StationaryNPC { /* as defined above */ }
export interface WanderingNPC { /* as defined above */ }
export interface Stall { /* as defined above */ }
export interface DialogContent { /* as defined above */ }

// Systems
export interface DialogSystemState { /* as defined above */ }
export interface InteractionSystem { /* as defined above */ }

// Scene
export interface HomeIslandSceneState { /* as defined above */ }
export interface SceneTransitionData { /* as defined above */ }

// Configuration (from JSON files)
export interface HomeIslandConfig {
  terrain: {
    width: number;
    height: number;
    tileSize: number;
  };
  walkableBounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  spawnPoints: { [key: string]: { x: number; y: number } };
  stationaryNPCs: StationaryNPC[];
  wanderingNPCs: WanderingNPC[];
  stalls: Stall[];
}

export interface DialogueData {
  [npcType: string]: {
    id: string;
    name: string;
    greeting: string;
  };
}
```

---

## Implementation Notes

### Performance Considerations:
- **NPC Count**: Target 10-15 total NPCs (5-8 stationary, 2-5 wandering, 2-3 stalls)
- **Distance Checks**: O(n) per frame, acceptable for n < 20
- **Collision Groups**: Use Phaser groups for efficient physics
- **State Updates**: Only update wandering NPCs and interaction checks

### Future Extensions:
- Add `questState` to NPCs for quest tracking
- Add `inventory` requirements to Stalls
- Add `animationStates` for more complex animations
- Add `soundEffects` per entity type
- Add `dialogOptions` for branching conversations

---

## Conclusion

All entities are defined with complete TypeScript interfaces, validation rules, and data file structures. This model supports:
- ✅ Data-driven configuration (JSON files)
- ✅ Type safety (TypeScript interfaces)
- ✅ Scene-first architecture (all state in scene)
- ✅ Extensibility (future features)
- ✅ Validation at load and runtime

**Status**: ✅ Ready for contract generation (Phase 1)
