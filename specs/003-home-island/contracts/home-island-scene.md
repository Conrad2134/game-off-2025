# Contract: HomeIslandScene

**Feature**: 003-home-island  
**Date**: November 3, 2025  
**Type**: Phaser Scene Contract

## Overview

This contract defines the public API for the `HomeIslandScene` class, including initialization, lifecycle methods, public methods, and events. The scene serves as the central hub where players explore, interact with NPCs, and transition to other gameplay areas.

---

## Scene Configuration

### Scene Key
```typescript
sceneKey: 'home-island'
```

### Scene Class
```typescript
export class HomeIslandScene extends Phaser.Scene {
  constructor() {
    super({ key: 'home-island' });
  }
}
```

---

## Public API

### Initialization

#### `init(data?: SceneTransitionData): void`

Called when scene starts. Receives transition data from previous scene.

**Parameters:**
```typescript
interface SceneTransitionData {
  fromScene?: 'start' | 'ocean' | string;
  spawnPoint?: string; // Default: 'default'
  playerData?: {
    position?: { x: number; y: number };
    facingDirection?: 'up' | 'down' | 'left' | 'right';
  };
  sessionResults?: {
    success: boolean;
    shellsCollected: number;
    damagesTaken: number;
  };
}
```

**Behavior:**
- Store transition data for use in `create()`
- Set spawn point (default to 'default' if not provided)
- Update shell count if `sessionResults` provided

**Example:**
```typescript
// From StartScene
this.scene.start('home-island', {
  fromScene: 'start',
  spawnPoint: 'default'
});

// From OceanScene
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

### Asset Loading

#### `preload(): void`

Loads all assets required for home island scene.

**Assets to Load:**
- Sprites: Player character, NPCs, stalls, terrain, UI elements
- Tilemaps (optional): Island layout
- Audio (future): Ambient sounds, interaction sounds

**Implementation:**
```typescript
preload(): void {
  const assets = this.cache.json.get('assets');
  const islandAssets = assets.homeIsland || {};
  
  // Load character sprites
  Object.entries(islandAssets.characters || {}).forEach(([key, path]) => {
    this.load.image(key, path);
  });
  
  // Load structure sprites
  Object.entries(islandAssets.structures || {}).forEach(([key, path]) => {
    this.load.image(key, path);
  });
  
  // Load terrain sprites
  Object.entries(islandAssets.terrain || {}).forEach(([key, path]) => {
    this.load.image(key, path);
  });
  
  // Load UI sprites
  Object.entries(islandAssets.ui || {}).forEach(([key, path]) => {
    this.load.image(key, path);
  });
  
  // Load configuration data
  this.load.json('entities', 'src/data/entities.json');
  this.load.json('dialogues', 'src/data/dialogues.json');
}
```

**Fallback Handling:**
- Use colored rectangles if sprites fail to load (existing pattern)
- Log asset errors to console
- Continue execution with fallback visuals

---

### Scene Creation

#### `create(): void`

Initialize scene, create entities, setup systems.

**Execution Order:**
1. Load configuration from JSON files
2. Create background (sand, ocean)
3. Create terrain colliders (rocks, trees, boundaries)
4. Create player character at spawn point
5. Create stationary NPCs
6. Create wandering NPCs
7. Create stalls
8. Initialize interaction system
9. Initialize dialog system
10. Setup collision detection
11. Setup input handlers
12. Setup camera

**Example:**
```typescript
create(): void {
  // 1. Load configuration
  const entitiesData = this.cache.json.get('entities');
  const config = entitiesData.homeIsland;
  
  // 2. Create background
  this.createBackground(config.terrain);
  
  // 3. Create terrain
  this.createTerrain(config);
  
  // 4. Create player
  const spawnPos = config.spawnPoints[this.spawnPoint] || config.spawnPoints.default;
  this.player = new PlayerCharacter(this, spawnPos.x, spawnPos.y);
  
  // 5-7. Create entities
  this.createStationaryNPCs(config.stationaryNPCs);
  this.createWanderingNPCs(config.wanderingNPCs);
  this.createStalls(config.stalls);
  
  // 8-9. Initialize systems
  this.interactionSystem = new InteractionSystem(this, this.player);
  this.dialogBox = new DialogBox(this);
  
  // 10. Setup collisions
  this.setupCollisions();
  
  // 11. Setup input
  this.setupInput();
  
  // 12. Setup camera
  this.cameras.main.startFollow(this.player.sprite);
  this.cameras.main.setBounds(0, 0, config.terrain.width, config.terrain.height);
}
```

---

### Update Loop

#### `update(time: number, delta: number): void`

Called every frame (target: 60 FPS).

**Parameters:**
- `time` (number): Total elapsed time in milliseconds
- `delta` (number): Time since last frame in milliseconds

**Responsibilities:**
1. Check for dialog state (if open, skip normal updates)
2. Update player movement based on input
3. Update wandering NPC AI
4. Update interaction system (find nearest interactable)
5. Handle Enter key press for interactions
6. Update visual indicators

**Example:**
```typescript
update(time: number, delta: number): void {
  // Handle dialog state
  if (this.dialogBox.isVisible()) {
    this.updateDialogMode();
    return;
  }
  
  // Normal gameplay updates
  this.player.update(this.cursors, this.wasd);
  
  this.wanderingNPCs.forEach(npc => {
    npc.update(delta);
  });
  
  this.interactionSystem.update();
  this.updateInteractionIndicators();
  
  // Handle Enter key for interactions
  if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
    this.handleInteraction();
  }
}
```

---

## Public Methods

### Player Management

#### `getPlayer(): PlayerCharacter`
Returns the player character instance.

**Returns:** `PlayerCharacter` - Current player instance

---

### Interaction System

#### `handleInteraction(): void`

Attempts to interact with the nearest interactable entity (NPC or stall).

**Behavior:**
1. Check if any entity is within interaction range
2. Prioritize nearest entity by distance
3. If NPC: Open dialog with greeting message
4. If Stall: Execute stall functionality (show message or trigger transition)
5. Update player state to `inDialog: true`

**Example:**
```typescript
handleInteraction(): void {
  const nearest = this.interactionSystem.getNearestInteractable();
  
  if (!nearest) return;
  
  if (nearest.type === 'npc') {
    const npc = this.getNPCById(nearest.id);
    this.openDialog(npc.dialogContent.greeting, npc.name);
  } else if (nearest.type === 'stall') {
    const stall = this.getStallById(nearest.id);
    this.handleStallInteraction(stall);
  }
}
```

---

#### `openDialog(message: string, speakerName?: string): void`

Opens dialog box with specified message.

**Parameters:**
- `message` (string): Dialog text to display
- `speakerName` (string, optional): Name of speaker for UI display

**Behavior:**
- Show dialog box overlay
- Display message with word wrap
- Freeze player movement
- Set dialog state to active

---

#### `closeDialog(): void`

Closes the dialog box and resumes gameplay.

**Behavior:**
- Hide dialog box
- Resume player movement
- Set dialog state to inactive

---

### Stall Interactions

#### `handleStallInteraction(stall: Stall): void`

Executes stall-specific functionality.

**Parameters:**
- `stall` (Stall): The stall entity being interacted with

**Behavior:**
- If `functionalityType === 'scene-transition'`: Trigger scene transition
- Otherwise: Display `interactionMessage` in dialog

**Example:**
```typescript
handleStallInteraction(stall: Stall): void {
  if (stall.functionalityType === 'scene-transition') {
    // Dock stall → Ocean scene
    this.transitionToOcean();
  } else {
    // Show placeholder message
    this.openDialog(stall.interactionMessage, stall.stallType);
  }
}
```

---

### Scene Transitions

#### `transitionToOcean(): void`

Transitions from home island to ocean navigation scene.

**Behavior:**
1. Save current player position (for future return)
2. Start ocean scene with transition data
3. Pass return information to ocean scene

**Example:**
```typescript
transitionToOcean(): void {
  this.scene.start('ocean', {
    fromScene: 'home-island',
    returnScene: 'home-island',
    returnSpawnPoint: 'dock'
  });
}
```

---

### Data Access

#### `getShellCount(): number`
Returns current shell count from LocalStorage.

**Returns:** `number` - Current shell count

---

#### `getNPCById(id: string): StationaryNPC | WanderingNPC | null`
Retrieves NPC by unique ID.

**Parameters:**
- `id` (string): Unique NPC identifier

**Returns:** NPC instance or null if not found

---

#### `getStallById(id: string): Stall | null`
Retrieves stall by unique ID.

**Parameters:**
- `id` (string): Unique stall identifier

**Returns:** Stall instance or null if not found

---

## Events

### Scene Events

The scene emits the following custom events:

#### `dialog-opened`
Fired when dialog box opens.

**Payload:**
```typescript
{
  speakerId: string;
  speakerType: 'npc' | 'stall';
  message: string;
}
```

**Usage:**
```typescript
this.events.on('dialog-opened', (data) => {
  console.log(`Dialog opened with ${data.speakerId}`);
});
```

---

#### `dialog-closed`
Fired when dialog box closes.

**Payload:** None

---

#### `interaction-range-entered`
Fired when player enters interaction range of an entity.

**Payload:**
```typescript
{
  entityId: string;
  entityType: 'npc' | 'stall';
  distance: number;
}
```

---

#### `interaction-range-exited`
Fired when player exits interaction range.

**Payload:**
```typescript
{
  entityId: string;
  entityType: 'npc' | 'stall';
}
```

---

## Private Implementation Details

*For reference only - not part of public contract*

### Private Properties

```typescript
private config: HomeIslandConfig;
private player: PlayerCharacter;
private stationaryNPCs: StationaryNPC[];
private wanderingNPCs: WanderingNPC[];
private stalls: Stall[];
private terrain: Phaser.Physics.Arcade.StaticGroup;
private interactionSystem: InteractionSystem;
private dialogBox: DialogBox;
private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
private wasd: { up: Key; down: Key; left: Key; right: Key };
private enterKey: Phaser.Input.Keyboard.Key;
private spawnPoint: string;
private returnData: SceneTransitionData;
```

### Private Methods

- `createBackground(config): void` - Render sand/ocean tiles
- `createTerrain(config): void` - Create collision boundaries
- `createStationaryNPCs(config): void` - Instantiate stationary NPCs
- `createWanderingNPCs(config): void` - Instantiate wandering NPCs
- `createStalls(config): void` - Instantiate stalls
- `setupCollisions(): void` - Configure Arcade Physics colliders
- `setupInput(): void` - Initialize keyboard controls
- `updateDialogMode(): void` - Handle updates while dialog is open
- `updateInteractionIndicators(): void` - Show/hide interaction icons

---

## Error Handling

### Asset Loading Failures
- Fallback to colored rectangles
- Log error to console
- Continue execution

### Invalid Spawn Point
- Fallback to 'default' spawn point
- Log warning

### Missing Dialog Content
- Display generic "Hello!" message
- Log warning

### Out-of-Bounds Position
- Clamp to walkable bounds
- Log warning

---

## Performance Guarantees

- **Frame Rate**: Maintain 60 FPS with up to 20 entities
- **Input Response**: <100ms from key press to action
- **Scene Load**: <2 seconds on broadband connection
- **Distance Calculations**: <1ms per frame for 20 entities

---

## Dependencies

### Internal
- `PlayerCharacter` (entity)
- `StationaryNPC` (entity)
- `WanderingNPC` (entity)
- `Stall` (entity)
- `DialogBox` (component)
- `InteractionSystem` (system)
- `StorageUtil` (utility)

### External
- Phaser 3.80+
- `entities.json` (data file)
- `dialogues.json` (data file)
- `assets.json` (data file)

---

## Testing Hooks

### Debug Mode

Enable with URL parameter: `?debug=true`

**Debug Features:**
- Display interaction range circles
- Show collision bounds
- Display FPS counter
- Log entity counts
- Show nearest interactable ID

**Implementation:**
```typescript
if (this.game.config.physics?.arcade?.debug) {
  this.add.circle(this.player.x, this.player.y, INTERACTION_RANGE, 0x00ff00, 0.2);
}
```

---

## Version History

- **v1.0.0** (2025-11-03): Initial contract
  - Scene lifecycle methods
  - Player movement
  - NPC interactions
  - Dialog system
  - Scene transitions

---

## See Also

- [data-model.md](../data-model.md) - Entity definitions
- [interaction-system.md](./interaction-system.md) - Interaction system contract
- [dialog-box.md](./dialog-box.md) - Dialog component contract
- [player-character.md](./player-character.md) - Player entity contract
