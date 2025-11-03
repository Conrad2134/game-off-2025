# Quickstart: Home Island Scene Implementation

**Feature**: 003-home-island  
**Date**: November 3, 2025  
**For**: Developers implementing the home island hub

## Overview

This guide provides step-by-step instructions for implementing the home island scene. Follow the phases in order to build a working feature incrementally.

**Estimated Time**: 6-8 hours for P1 (MVP), +2-3 hours for P2 (full feature)

---

## Prerequisites

- TypeScript 5.x installed and configured
- Phaser 3.80+ in `package.json`
- Vite dev server running (`npm run dev`)
- Existing project structure (from features 001-002)

---

## Phase 0: Setup Data Files

### Step 1: Create entities.json

Add home island configuration to `src/data/entities.json`:

```bash
# If file doesn't exist, create it
touch src/data/entities.json
```

Add this content:

```json
{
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
      }
    ],
    "wanderingNPCs": [],
    "stalls": [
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

### Step 2: Create dialogues.json

Create `src/data/dialogues.json`:

```json
{
  "fisherman": {
    "id": "npc-fisherman",
    "name": "Fisherman",
    "greeting": "Hello, sailor! The seas have been calm today."
  },
  "elder": {
    "id": "npc-elder",
    "name": "Island Elder",
    "greeting": "Welcome, young wayfinder."
  }
}
```

### Step 3: Update assets.json

Add to `src/data/assets.json`:

```json
{
  "sprites": {
    "player-character": "assets/sprites/characters/player.svg",
    "npc-fisherman": "assets/sprites/characters/npc-fisherman.svg",
    "dock": "assets/sprites/structures/dock.svg",
    "interaction-icon": "assets/sprites/ui/interact-icon.svg"
  }
}
```

---

## Phase 1: Create Core Entities (P1)

### Step 4: Create PlayerCharacter Entity

Create `src/entities/player-character.ts`:

```typescript
import Phaser from 'phaser';

export class PlayerCharacter {
  public sprite: Phaser.Physics.Arcade.Sprite;
  private speed: number = 150;
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    
    // Create sprite with fallback
    const texture = scene.textures.exists('player-character') 
      ? 'player-character' 
      : null;
    
    if (!texture) {
      // Fallback: Create colored rectangle
      const graphics = scene.add.graphics();
      graphics.fillStyle(0x00ff00, 1);
      graphics.fillRect(0, 0, 32, 32);
      graphics.generateTexture('player-character-fallback', 32, 32);
      graphics.destroy();
    }
    
    this.sprite = scene.physics.add.sprite(
      x, y, 
      texture || 'player-character-fallback'
    );
    
    // Configure physics
    this.sprite.body.setSize(24, 24);
    this.sprite.body.setOffset(4, 4);
    this.sprite.body.setCollideWorldBounds(true);
  }

  update(cursors: Phaser.Types.Input.Keyboard.CursorKeys, wasd: any): void {
    let vx = 0, vy = 0;

    // Check input
    if (cursors.left.isDown || wasd.left.isDown) vx = -this.speed;
    if (cursors.right.isDown || wasd.right.isDown) vx = this.speed;
    if (cursors.up.isDown || wasd.up.isDown) vy = -this.speed;
    if (cursors.down.isDown || wasd.down.isDown) vy = this.speed;

    // Normalize diagonal movement
    if (vx !== 0 && vy !== 0) {
      vx *= 0.707;
      vy *= 0.707;
    }

    this.sprite.body.setVelocity(vx, vy);
  }

  getPosition(): { x: number; y: number } {
    return { x: this.sprite.x, y: this.sprite.y };
  }
}
```

**Test**: Run dev server, instantiate player, verify movement with WASD/arrows.

---

### Step 5: Create NPC Entity

Create `src/entities/stationary-npc.ts`:

```typescript
import Phaser from 'phaser';

export interface NPCConfig {
  id: string;
  npcType: string;
  x: number;
  y: number;
  spriteKey: string;
  interactionRange: number;
  collisionBounds: { width: number; height: number };
  isInteractable: boolean;
}

export class StationaryNPC {
  public sprite: Phaser.Physics.Arcade.Sprite;
  public id: string;
  public npcType: string;
  public interactionRange: number;
  public isInteractable: boolean;
  private indicator?: Phaser.GameObjects.Sprite;

  constructor(scene: Phaser.Scene, config: NPCConfig) {
    this.id = config.id;
    this.npcType = config.npcType;
    this.interactionRange = config.interactionRange;
    this.isInteractable = config.isInteractable;

    // Create sprite with fallback
    const texture = scene.textures.exists(config.spriteKey) 
      ? config.spriteKey 
      : this.createFallback(scene, config.spriteKey);

    this.sprite = scene.physics.add.sprite(config.x, config.y, texture);
    this.sprite.body.setSize(config.collisionBounds.width, config.collisionBounds.height);
    this.sprite.body.setImmovable(true);
  }

  private createFallback(scene: Phaser.Scene, key: string): string {
    const graphics = scene.add.graphics();
    graphics.fillStyle(0xff0000, 1);
    graphics.fillRect(0, 0, 32, 32);
    graphics.generateTexture(`${key}-fallback`, 32, 32);
    graphics.destroy();
    return `${key}-fallback`;
  }

  showIndicator(): void {
    // Placeholder - will be implemented with InteractionSystem
  }

  hideIndicator(): void {
    // Placeholder
  }

  getPosition(): { x: number; y: number } {
    return { x: this.sprite.x, y: this.sprite.y };
  }
}
```

**Test**: Instantiate NPC, verify sprite appears at correct position.

---

### Step 6: Create Stall Entity

Create `src/entities/stall.ts`:

```typescript
import Phaser from 'phaser';

export interface StallConfig {
  id: string;
  stallType: string;
  x: number;
  y: number;
  spriteKey: string;
  interactionRange: number;
  interactionMessage: string;
  collisionBounds: { width: number; height: number };
  isActive: boolean;
  functionalityType: string | null;
}

export class Stall {
  public sprite: Phaser.Physics.Arcade.Sprite;
  public id: string;
  public stallType: string;
  public interactionRange: number;
  public interactionMessage: string;
  public isActive: boolean;
  public functionalityType: string | null;

  constructor(scene: Phaser.Scene, config: StallConfig) {
    this.id = config.id;
    this.stallType = config.stallType;
    this.interactionRange = config.interactionRange;
    this.interactionMessage = config.interactionMessage;
    this.isActive = config.isActive;
    this.functionalityType = config.functionalityType;

    // Create sprite with fallback
    const texture = scene.textures.exists(config.spriteKey) 
      ? config.spriteKey 
      : this.createFallback(scene, config.spriteKey);

    this.sprite = scene.physics.add.sprite(config.x, config.y, texture);
    this.sprite.body.setSize(config.collisionBounds.width, config.collisionBounds.height);
    this.sprite.body.setImmovable(true);
  }

  private createFallback(scene: Phaser.Scene, key: string): string {
    const graphics = scene.add.graphics();
    graphics.fillStyle(0x8B4513, 1);
    graphics.fillRect(0, 0, 64, 48);
    graphics.generateTexture(`${key}-fallback`, 64, 48);
    graphics.destroy();
    return `${key}-fallback`;
  }

  getPosition(): { x: number; y: number } {
    return { x: this.sprite.x, y: this.sprite.y };
  }
}
```

---

## Phase 2: Create UI Components (P1)

### Step 7: Create DialogBox Component

Create `src/components/dialog-box.ts`:

```typescript
import Phaser from 'phaser';

export class DialogBox extends Phaser.GameObjects.Container {
  private background: Phaser.GameObjects.Graphics;
  private speakerText: Phaser.GameObjects.Text;
  private messageText: Phaser.GameObjects.Text;
  private visible: boolean = false;

  constructor(scene: Phaser.Scene) {
    super(scene, 50, scene.cameras.main.height - 200);

    const width = scene.cameras.main.width - 100;
    const height = 150;

    // Background
    this.background = scene.add.graphics();
    this.background.fillStyle(0x000000, 0.8);
    this.background.fillRoundedRect(0, 0, width, height, 10);
    this.background.lineStyle(3, 0xffffff, 1.0);
    this.background.strokeRoundedRect(0, 0, width, height, 10);
    this.add(this.background);

    // Speaker name
    this.speakerText = scene.add.text(20, 20, '', {
      fontSize: '18px',
      color: '#ffdd00',
      fontStyle: 'bold'
    });
    this.add(this.speakerText);

    // Message text
    this.messageText = scene.add.text(20, 50, '', {
      fontSize: '20px',
      color: '#ffffff',
      wordWrap: { width: width - 40 }
    });
    this.add(this.messageText);

    this.setDepth(1000);
    this.setVisible(false);
    scene.add.existing(this);
  }

  show(message: string, speakerName?: string): void {
    this.messageText.setText(message);
    this.speakerText.setText(speakerName || '');
    this.setVisible(true);
    this.visible = true;
    this.scene.events.emit('dialog-opened', { message, speakerName });
  }

  hide(): void {
    this.setVisible(false);
    this.visible = false;
    this.messageText.setText('');
    this.speakerText.setText('');
    this.scene.events.emit('dialog-closed');
  }

  isVisible(): boolean {
    return this.visible;
  }
}
```

**Test**: Call `show()` with a message, verify dialog appears. Call `hide()`, verify it disappears.

---

## Phase 3: Create Game Systems (P1)

### Step 8: Create InteractionSystem

Create `src/systems/interaction-system.ts`:

```typescript
import Phaser from 'phaser';
import { PlayerCharacter } from '../entities/player-character';
import { StationaryNPC } from '../entities/stationary-npc';
import { Stall } from '../entities/stall';

interface InteractableEntity {
  id: string;
  type: 'npc' | 'stall';
  getPosition: () => { x: number; y: number };
  interactionRange: number;
  reference: StationaryNPC | Stall;
}

export class InteractionSystem {
  private scene: Phaser.Scene;
  private player: PlayerCharacter;
  private entities: Map<string, InteractableEntity> = new Map();
  private nearestEntity: InteractableEntity | null = null;

  constructor(scene: Phaser.Scene, player: PlayerCharacter) {
    this.scene = scene;
    this.player = player;
  }

  registerEntity(entity: InteractableEntity): void {
    this.entities.set(entity.id, entity);
  }

  update(): void {
    const playerPos = this.player.getPosition();
    let nearest: InteractableEntity | null = null;
    let nearestDist = Infinity;

    this.entities.forEach(entity => {
      const entityPos = entity.getPosition();
      const distance = Phaser.Math.Distance.Between(
        playerPos.x, playerPos.y,
        entityPos.x, entityPos.y
      );

      if (distance <= entity.interactionRange && distance < nearestDist) {
        nearest = entity;
        nearestDist = distance;
      }
    });

    // Check if nearest changed
    if (nearest?.id !== this.nearestEntity?.id) {
      this.scene.events.emit('nearest-changed', {
        previous: this.nearestEntity,
        current: nearest
      });
    }

    this.nearestEntity = nearest;
  }

  getNearestInteractable(): InteractableEntity | null {
    return this.nearestEntity;
  }
}
```

---

## Phase 4: Create Home Island Scene (P1)

### Step 9: Create HomeIslandScene

Create `src/scenes/home-island-scene.ts`:

```typescript
import Phaser from 'phaser';
import { PlayerCharacter } from '../entities/player-character';
import { StationaryNPC } from '../entities/stationary-npc';
import { Stall } from '../entities/stall';
import { DialogBox } from '../components/dialog-box';
import { InteractionSystem } from '../systems/interaction-system';

export class HomeIslandScene extends Phaser.Scene {
  private player!: PlayerCharacter;
  private stationaryNPCs: StationaryNPC[] = [];
  private stalls: Stall[] = [];
  private dialogBox!: DialogBox;
  private interactionSystem!: InteractionSystem;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: any;
  private enterKey!: Phaser.Input.Keyboard.Key;
  private terrain!: Phaser.Physics.Arcade.StaticGroup;
  private config: any;
  private spawnPoint: string = 'default';

  constructor() {
    super({ key: 'home-island' });
  }

  init(data?: any): void {
    this.spawnPoint = data?.spawnPoint || 'default';
  }

  preload(): void {
    // Assets loaded via assets.json in main preloader
    this.load.json('entities', 'src/data/entities.json');
    this.load.json('dialogues', 'src/data/dialogues.json');
  }

  create(): void {
    // Load configuration
    const entitiesData = this.cache.json.get('entities');
    this.config = entitiesData.homeIsland;

    // Create background
    this.createBackground();

    // Create terrain boundaries
    this.createTerrain();

    // Create player
    const spawn = this.config.spawnPoints[this.spawnPoint];
    this.player = new PlayerCharacter(this, spawn.x, spawn.y);

    // Create NPCs
    this.createNPCs();

    // Create stalls
    this.createStalls();

    // Setup collisions
    this.setupCollisions();

    // Initialize systems
    this.interactionSystem = new InteractionSystem(this, this.player);
    this.registerInteractables();
    
    this.dialogBox = new DialogBox(this);

    // Setup input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    });
    this.enterKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    // Setup camera
    this.cameras.main.startFollow(this.player.sprite);
    this.cameras.main.setBounds(0, 0, this.config.terrain.width, this.config.terrain.height);
  }

  update(time: number, delta: number): void {
    // Handle dialog mode
    if (this.dialogBox.isVisible()) {
      this.player.sprite.body.setVelocity(0, 0);
      
      if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
        this.dialogBox.hide();
      }
      return;
    }

    // Normal gameplay
    this.player.update(this.cursors, this.wasd);
    this.interactionSystem.update();

    // Handle interactions
    if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
      this.handleInteraction();
    }
  }

  private createBackground(): void {
    // Simple colored background
    this.add.rectangle(
      this.config.terrain.width / 2,
      this.config.terrain.height / 2,
      this.config.terrain.width,
      this.config.terrain.height,
      0xF4A460 // Sandy brown
    );
  }

  private createTerrain(): void {
    this.terrain = this.physics.add.staticGroup();
    
    // Create boundary walls (invisible)
    const bounds = this.config.walkableBounds;
    // Top wall
    const top = this.add.rectangle(bounds.minX + (bounds.maxX - bounds.minX) / 2, bounds.minY, bounds.maxX - bounds.minX, 10, 0x000000, 0);
    this.physics.add.existing(top, true);
    this.terrain.add(top);
    
    // Bottom, left, right walls similarly...
  }

  private createNPCs(): void {
    const dialogues = this.cache.json.get('dialogues');
    
    this.config.stationaryNPCs.forEach((npcConfig: any) => {
      const npc = new StationaryNPC(this, npcConfig);
      this.stationaryNPCs.push(npc);
    });
  }

  private createStalls(): void {
    this.config.stalls.forEach((stallConfig: any) => {
      const stall = new Stall(this, stallConfig);
      this.stalls.push(stall);
    });
  }

  private setupCollisions(): void {
    // Player collides with terrain
    this.physics.add.collider(this.player.sprite, this.terrain);
    
    // Player collides with NPCs
    this.stationaryNPCs.forEach(npc => {
      this.physics.add.collider(this.player.sprite, npc.sprite);
    });
    
    // Player collides with stalls
    this.stalls.forEach(stall => {
      this.physics.add.collider(this.player.sprite, stall.sprite);
    });
  }

  private registerInteractables(): void {
    // Register NPCs
    this.stationaryNPCs.forEach(npc => {
      this.interactionSystem.registerEntity({
        id: npc.id,
        type: 'npc',
        getPosition: () => npc.getPosition(),
        interactionRange: npc.interactionRange,
        reference: npc
      });
    });
    
    // Register stalls
    this.stalls.forEach(stall => {
      this.interactionSystem.registerEntity({
        id: stall.id,
        type: 'stall',
        getPosition: () => stall.getPosition(),
        interactionRange: stall.interactionRange,
        reference: stall
      });
    });
  }

  private handleInteraction(): void {
    const nearest = this.interactionSystem.getNearestInteractable();
    if (!nearest) return;

    if (nearest.type === 'npc') {
      const npc = nearest.reference as StationaryNPC;
      const dialogues = this.cache.json.get('dialogues');
      const dialogData = dialogues[npc.npcType];
      this.dialogBox.show(dialogData.greeting, dialogData.name);
    } else if (nearest.type === 'stall') {
      const stall = nearest.reference as Stall;
      if (stall.functionalityType === 'scene-transition') {
        this.scene.start('ocean', {
          fromScene: 'home-island',
          returnScene: 'home-island',
          returnSpawnPoint: 'dock'
        });
      } else {
        this.dialogBox.show(stall.interactionMessage, stall.stallType);
      }
    }
  }
}
```

---

### Step 10: Register Scene in Main

Update `src/main.ts` to include HomeIslandScene:

```typescript
import { HomeIslandScene } from './scenes/home-island-scene';

const config: Phaser.Types.Core.GameConfig = {
  // ... existing config
  scene: [StartScene, HomeIslandScene, OceanScene]
};
```

Update StartScene to transition to home island:

```typescript
// In start-scene.ts
onStartClick(): void {
  this.scene.start('home-island');
}
```

---

## Testing Checklist

### P1 - Core Functionality

- [ ] Home island loads after clicking Start
- [ ] Player can move with WASD and arrow keys
- [ ] Player cannot move through NPCs
- [ ] Player cannot move through stalls
- [ ] When near NPC and pressing Enter, dialog appears
- [ ] Dialog shows NPC greeting message
- [ ] Pressing Enter again closes dialog
- [ ] Player movement blocked while dialog open
- [ ] Dock stall transitions to ocean scene
- [ ] Ocean scene returns to home island at dock

---

## Troubleshooting

### Assets Not Loading

**Symptom**: Colored rectangles instead of sprites

**Solution**: Check asset paths in `assets.json` and verify files exist in `public/assets/`

### NPCs Not Interactable

**Symptom**: Enter key does nothing near NPC

**Solution**: 
1. Check `interactionRange` in entities.json (should be 60+)
2. Verify InteractionSystem is registered in scene
3. Check console for nearest entity ID

### Dialog Not Appearing

**Symptom**: No dialog box when pressing Enter

**Solution**:
1. Verify dialogues.json loaded correctly
2. Check dialog box depth (should be 1000)
3. Verify `isVisible()` returns true after `show()`

---

## Next Steps

### P2 Features (After P1 Complete)

1. **Wandering NPCs**: Implement `WanderingNPC` class with timer-based AI
2. **Visual Indicators**: Add interaction icons above NPCs when in range
3. **More Content**: Add 3-5 more NPCs with unique greetings

### P3 Polish (After P2 Complete)

1. **Animations**: Walking animations for player
2. **Dialog Animations**: Fade in/out effects
3. **Audio**: Ambient island sounds, interaction sound effects

---

## Resources

- [data-model.md](./data-model.md) - Complete entity definitions
- [contracts/home-island-scene.md](./contracts/home-island-scene.md) - Full scene API
- [contracts/interaction-system.md](./contracts/interaction-system.md) - Interaction system details
- [research.md](./research.md) - Technical decisions and rationale

---

## Support

If you encounter issues, check:
1. Browser console for errors
2. Network tab for failed asset loads
3. Phaser debug mode (`?debug=true` in URL)

**Estimated Total Time**: 6-8 hours for P1 implementation
