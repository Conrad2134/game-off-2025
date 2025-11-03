# Research: Home Island Scene

**Feature**: 003-home-island  
**Date**: November 3, 2025  
**Status**: Complete

## Overview

This document consolidates research findings for implementing the home island hub scene with 2D top-down movement, NPC interactions, dialog system, and wandering AI. All decisions are based on Phaser 3.80+ capabilities and existing project patterns.

---

## 1. 2D Top-Down Character Movement

### Decision: 8-Directional Movement with Arcade Physics

**Rationale:**
- Project already uses Phaser Arcade Physics (see `ocean-scene.ts`)
- 8-directional movement provides natural feel for exploration
- Velocity-based approach integrates seamlessly with collision detection
- Consistent with existing input handling pattern (WASD + Arrow keys)

**Implementation Pattern:**
```typescript
// Existing pattern from ocean-scene.ts
this.cursors = this.input.keyboard.createCursorKeys();
this.wasd = this.input.keyboard.addKeys({
  up: Phaser.Input.Keyboard.KeyCodes.W,
  down: Phaser.Input.Keyboard.KeyCodes.S,
  left: Phaser.Input.Keyboard.KeyCodes.A,
  right: Phaser.Input.Keyboard.KeyCodes.D
});

// In update loop
let vx = 0, vy = 0;
const speed = 150; // pixels per second

if (this.cursors.left.isDown || this.wasd.left.isDown) vx = -speed;
if (this.cursors.right.isDown || this.wasd.right.isDown) vx = speed;
if (this.cursors.up.isDown || this.wasd.up.isDown) vy = -speed;
if (this.cursors.down.isDown || this.wasd.down.isDown) vy = speed;

// Normalize diagonal movement (prevent 1.4x speed)
if (vx !== 0 && vy !== 0) {
  vx *= 0.707;
  vy *= 0.707;
}

player.body.setVelocity(vx, vy);
```

**Alternatives Considered:**
- **Grid-based movement**: Rejected due to less fluid feel and incompatibility with existing physics system
- **Position-based movement**: Rejected because we already have Arcade Physics; would require manual collision handling

**Key APIs:**
- `Scene.input.keyboard.createCursorKeys()` - Arrow key handling
- `Scene.input.keyboard.addKeys()` - Custom key mapping (WASD)
- `Sprite.body.setVelocity(x, y)` - Apply velocity to physics body
- `Sprite.body.setCollideWorldBounds(true)` - Prevent walking off screen

**Performance:** Arcade Physics handles 100+ moving bodies at 60 FPS. Home island will have ~15 NPCs max.

---

## 2. NPC Interaction System

### Decision: Proximity Detection with Manual Distance Calculation

**Rationale:**
- Phaser doesn't have built-in "interaction range" concept
- Simple distance calculation (`Phaser.Math.Distance.Between`) is performant for small NPC count
- Allows flexible interaction radius (1.5 tiles = ~48-72 pixels based on tile size)
- Fits well with single-key interaction mechanic (Enter)

**Implementation Pattern:**
```typescript
// Distance calculation (Phaser built-in)
const distance = Phaser.Math.Distance.Between(
  player.x, player.y,
  npc.x, npc.y
);

const INTERACTION_RANGE = 60; // 1.5 tiles at 40px/tile
const isInRange = distance <= INTERACTION_RANGE;

// In update loop - find nearest interactable
let nearestNPC = null;
let nearestDistance = Infinity;

this.npcs.forEach(npc => {
  const dist = Phaser.Math.Distance.Between(
    player.x, player.y, npc.x, npc.y
  );
  if (dist <= INTERACTION_RANGE && dist < nearestDistance) {
    nearestNPC = npc;
    nearestDistance = dist;
  }
});

// Handle Enter key press
if (this.enterKey.isDown && !this.enterKeyPressed && nearestNPC) {
  this.openDialog(nearestNPC);
  this.enterKeyPressed = true;
}
if (this.enterKey.isUp) {
  this.enterKeyPressed = false;
}
```

**Alternatives Considered:**
- **Arcade Physics overlap**: Rejected because it requires circular/rectangular bodies; distance check is more precise for "adjacent" concept
- **Trigger zones**: Rejected as over-engineered for simple proximity check
- **Raycasting**: Rejected as unnecessary complexity

**Key APIs:**
- `Phaser.Math.Distance.Between(x1, y1, x2, y2)` - Calculate distance
- `Scene.input.keyboard.addKey(keyCode)` - Listen for Enter key
- `Key.isDown` / `Key.isUp` - Check key state

**Edge Cases Handled:**
- Multiple NPCs in range → Prioritize nearest by distance
- Key press debouncing → Track previous frame state
- Player moves away during dialog → Dialog remains open (by design)

---

## 3. Dialog System Architecture

### Decision: Overlay UI Component with Scene Pause

**Rationale:**
- Dialog should block player movement (requirement FR-011)
- Simple text box overlay is sufficient for initial "Hello" messages
- Phaser containers (`Phaser.GameObjects.Container`) group UI elements
- Background semi-transparent Graphics object provides readable overlay
- Same Enter key opens and closes dialog (requirement clarification)

**Implementation Pattern:**
```typescript
export class DialogBox extends Phaser.GameObjects.Container {
  private background: Phaser.GameObjects.Graphics;
  private text: Phaser.GameObjects.Text;
  private visible: boolean = false;
  
  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    
    // Semi-transparent background
    this.background = scene.add.graphics();
    this.background.fillStyle(0x000000, 0.8);
    this.background.fillRoundedRect(50, 400, 700, 150, 10);
    this.add(this.background);
    
    // Text with word wrap
    this.text = scene.add.text(70, 420, '', {
      fontSize: '20px',
      color: '#ffffff',
      wordWrap: { width: 660 }
    });
    this.add(this.text);
    
    this.setDepth(1000); // Above all game objects
    this.setVisible(false);
    scene.add.existing(this);
  }
  
  show(message: string): void {
    this.text.setText(message);
    this.setVisible(true);
    this.visible = true;
  }
  
  hide(): void {
    this.setVisible(false);
    this.visible = false;
  }
  
  isVisible(): boolean {
    return this.visible;
  }
}

// In scene
create() {
  this.dialogBox = new DialogBox(this);
  this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
}

update() {
  // Disable movement when dialog is open
  if (this.dialogBox.isVisible()) {
    this.player.body.setVelocity(0, 0);
    
    // Handle Enter to close
    if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
      this.dialogBox.hide();
    }
    return; // Skip normal update logic
  }
  
  // Normal gameplay continues...
}
```

**Alternatives Considered:**
- **Modal scene**: Rejected as over-engineered for simple text display
- **HTML overlay**: Rejected to stay within Phaser ecosystem
- **Separate input system**: Rejected; reusing Enter key simplifies UX

**Key APIs:**
- `Phaser.GameObjects.Container` - Group related UI elements
- `Phaser.GameObjects.Graphics` - Draw background rectangle
- `Phaser.GameObjects.Text` - Display message with word wrap
- `Container.setDepth()` - Ensure UI renders above game objects
- `Phaser.Input.Keyboard.JustDown()` - Detect single key press (no repeat)

**Data Structure:**
```typescript
// dialogues.json
{
  "fisherman": {
    "greeting": "Hello, sailor! Fresh catch today!",
    "id": "npc-fisherman"
  },
  "merchant": {
    "greeting": "Welcome to my stall!",
    "id": "npc-merchant"
  }
}
```

---

## 4. Wandering NPC AI

### Decision: Simple Random Direction Changes with Timer

**Rationale:**
- Specification clarified "simple random wandering with direction changes"
- No pathfinding library needed for basic wandering
- Timer-based direction changes create believable movement
- Collision handling via Arcade Physics (already implemented pattern)

**Implementation Pattern:**
```typescript
export class WanderingNPC extends Phaser.Physics.Arcade.Sprite {
  private wanderTimer: number = 0;
  private wanderInterval: number = 2000; // Change direction every 2 seconds
  private wanderSpeed: number = 50; // Slower than player
  private currentDirection: { x: number; y: number } = { x: 0, y: 0 };
  
  update(delta: number): void {
    this.wanderTimer += delta;
    
    if (this.wanderTimer >= this.wanderInterval) {
      this.pickNewDirection();
      this.wanderTimer = 0;
    }
    
    // Apply movement
    this.body.setVelocity(
      this.currentDirection.x * this.wanderSpeed,
      this.currentDirection.y * this.wanderSpeed
    );
  }
  
  private pickNewDirection(): void {
    // 50% chance to stop
    if (Math.random() < 0.5) {
      this.currentDirection = { x: 0, y: 0 };
      return;
    }
    
    // Random direction (8-directional)
    const directions = [
      { x: 1, y: 0 },   // right
      { x: -1, y: 0 },  // left
      { x: 0, y: 1 },   // down
      { x: 0, y: -1 },  // up
      { x: 0.707, y: 0.707 },   // down-right
      { x: -0.707, y: 0.707 },  // down-left
      { x: 0.707, y: -0.707 },  // up-right
      { x: -0.707, y: -0.707 }  // up-left
    ];
    
    this.currentDirection = Phaser.Utils.Array.GetRandom(directions);
  }
}

// In scene - collision with static objects
create() {
  this.physics.add.collider(wanderingNPC, boundaries, () => {
    // Change direction on collision
    wanderingNPC.pickNewDirection();
  });
  
  // NPCs collide with each other
  this.physics.add.collider(wanderingNPCs, wanderingNPCs);
}
```

**Alternatives Considered:**
- **A* pathfinding**: Rejected as over-engineered for ambient movement
- **Steering behaviors**: Rejected to minimize complexity
- **Predefined paths**: Rejected per spec ("random patterns")

**Key APIs:**
- `Phaser.Utils.Array.GetRandom(array)` - Random selection from array
- `Scene.physics.add.collider()` - Handle collisions between groups
- `Body.setVelocity()` - Apply wandering movement

**Performance:** Timer-based logic runs once per interval, minimal CPU impact.

---

## 5. Collision Detection System

### Decision: Extend Existing CollisionDetector Pattern

**Rationale:**
- Project already has `CollisionDetector` class (see `collision-detector.ts`)
- Arcade Physics overlap/collider pattern is proven
- Static groups for terrain, dynamic groups for NPCs
- Consistent with existing codebase architecture

**Implementation Pattern:**
```typescript
// In HomeIslandScene.create()
// Static collision objects (terrain, stalls, boundaries)
this.terrain = this.physics.add.staticGroup();
this.terrain.create(x, y, 'rock-obstacle');
this.terrain.create(x, y, 'tree');
this.terrain.create(x, y, 'water-boundary');

this.stalls = this.physics.add.staticGroup();
this.stalls.create(x, y, 'merchant-stall');
this.stalls.create(x, y, 'dock');

// Dynamic collision (NPCs)
this.stationaryNPCs = this.physics.add.group();
this.wanderingNPCs = this.physics.add.group();

// Setup collisions
this.physics.add.collider(this.player, this.terrain);
this.physics.add.collider(this.player, this.stalls);
this.physics.add.collider(this.player, this.stationaryNPCs);
this.physics.add.collider(this.player, this.wanderingNPCs);

// NPCs collide with each other and terrain
this.physics.add.collider(this.wanderingNPCs, this.terrain);
this.physics.add.collider(this.wanderingNPCs, this.stalls);
this.physics.add.collider(this.wanderingNPCs, this.stationaryNPCs);
this.physics.add.collider(this.wanderingNPCs, this.wanderingNPCs);
```

**Key APIs:**
- `Scene.physics.add.staticGroup()` - Non-moving collision objects
- `Scene.physics.add.group()` - Dynamic collision objects
- `Scene.physics.add.collider(obj1, obj2)` - Prevent overlap (solid collision)
- `Sprite.body.setSize(width, height)` - Custom hitbox size

**Boundary Handling:**
- World bounds: `player.body.setCollideWorldBounds(true)`
- Custom boundaries: Static group with invisible sprites at island edges

---

## 6. Visual Feedback System

### Decision: Highlight Sprite + Icon Above NPC

**Rationale:**
- Specification requires visual indicator when in range (FR-019)
- Simple sprite tint or overlay provides immediate feedback
- Icon above NPC head is common game pattern (recognized by players)
- Phaser Graphics or Sprite can render highlight

**Implementation Pattern:**
```typescript
// Add interaction indicator to NPC
export class NPC extends Phaser.Physics.Arcade.Sprite {
  private indicator: Phaser.GameObjects.Sprite;
  
  constructor(scene, x, y, texture) {
    super(scene, x, y, texture);
    
    // Create indicator sprite (e.g., "E" key icon or arrow)
    this.indicator = scene.add.sprite(0, -40, 'interaction-icon');
    this.indicator.setVisible(false);
  }
  
  showIndicator(): void {
    this.indicator.setVisible(true);
    this.indicator.setPosition(this.x, this.y - 40);
    
    // Optional: Gentle bob animation
    scene.tweens.add({
      targets: this.indicator,
      y: this.y - 45,
      duration: 500,
      yoyo: true,
      repeat: -1
    });
  }
  
  hideIndicator(): void {
    this.indicator.setVisible(false);
    scene.tweens.killTweensOf(this.indicator);
  }
}

// In scene update
update() {
  // Update indicators based on proximity
  this.npcs.forEach(npc => {
    const distance = Phaser.Math.Distance.Between(
      this.player.x, this.player.y,
      npc.x, npc.y
    );
    
    if (distance <= INTERACTION_RANGE) {
      npc.showIndicator();
    } else {
      npc.hideIndicator();
    }
  });
}
```

**Alternatives Considered:**
- **Outline shader**: Rejected to avoid WebGL complexity
- **Screen-space UI**: Rejected as less intuitive than world-space indicator
- **No indicator**: Rejected per specification (FR-019)

**Key APIs:**
- `Sprite.setVisible(bool)` - Show/hide indicator
- `Scene.tweens.add()` - Animate bobbing effect
- `Graphics.lineStyle()` / `Graphics.strokeCircle()` - Alternative: draw circle around NPC

---

## 7. Scene Transitions

### Decision: Use Existing Scene Manager Pattern

**Rationale:**
- Project already transitions between scenes (`StartScene` → `OceanScene`)
- Phaser Scene Manager handles state preservation
- LocalStorage already used for persistent shell count (see `storage.ts`)

**Implementation Pattern:**
```typescript
// From HomeIslandScene to OceanScene
this.scene.start('ocean', {
  returnTo: 'home-island',
  playerPosition: { x: this.player.x, y: this.player.y }
});

// From OceanScene back to HomeIslandScene
// In ocean-scene.ts endSession()
if (this.config.session.returnScene) {
  this.scene.start(this.config.session.returnScene, {
    spawnPoint: 'dock'
  });
}

// In HomeIslandScene.init()
init(data: any) {
  this.returnData = data || {};
  this.spawnPoint = data.spawnPoint || 'default';
}

create() {
  // Position player based on spawn point
  const spawnPositions = {
    'default': { x: 400, y: 300 },
    'dock': { x: 600, y: 500 }
  };
  
  const spawn = spawnPositions[this.spawnPoint];
  this.player = new Player(this, spawn.x, spawn.y);
}
```

**Data Persistence:**
```typescript
// Already implemented in storage.ts
import { StorageUtil } from '../utils/storage';

// Save before transition
StorageUtil.saveShellCount(this.shellCount);

// Load on return
const shells = StorageUtil.loadShellCount();
```

**Key APIs:**
- `Scene.scene.start(key, data)` - Transition with data passing
- `Scene.init(data)` - Receive transition data
- LocalStorage - Persistent state (already implemented)

---

## 8. Asset Organization

### Decision: Follow Existing Asset Manifest Pattern

**Rationale:**
- Project already uses `src/data/assets.json` for asset management
- Centralized manifest prevents broken references
- Graceful fallbacks already implemented (see `ocean-scene.ts` asset loading)

**Asset Structure:**
```json
// assets.json (additions)
{
  "sprites": {
    "player-character": "assets/sprites/characters/player.svg",
    "npc-fisherman": "assets/sprites/characters/npc-fisherman.svg",
    "npc-merchant": "assets/sprites/characters/npc-merchant.svg",
    "stall-shop": "assets/sprites/structures/stall-shop.svg",
    "interaction-icon": "assets/sprites/ui/interact-icon.svg"
  },
  "tilemaps": {
    "home-island": "assets/tilemaps/home-island.json"
  }
}
```

**Directory Structure:**
```
public/assets/
├── sprites/
│   ├── characters/       # Player, NPCs
│   ├── structures/       # Stalls, buildings
│   ├── terrain/          # Trees, rocks, water
│   └── ui/               # Interaction icons
└── tilemaps/             # Optional: Tiled map files
```

---

## Technology Stack Summary

**Confirmed Stack:**
- **TypeScript 5.x** (strict mode) - Already configured
- **Phaser 3.80+** - Game engine
- **Vite 5.x** - Build tool (HMR for fast iteration)
- **Arcade Physics** - Built-in to Phaser, already in use
- **LocalStorage API** - Already implemented in `storage.ts`

**No Additional Dependencies Needed** - All features implementable with existing stack.

---

## Performance Targets

Based on existing constitution and project requirements:

| Metric | Target | Implementation Notes |
|--------|--------|---------------------|
| Frame Rate | 60 FPS | Phaser maintains this with <100 active objects |
| Input Response | <100ms | Arcade Physics velocity updates are instant |
| Scene Load Time | <2 seconds | Asset preloading in `preload()` phase |
| NPC Count | 10-15 NPCs | Well within Arcade Physics performance budget |
| Distance Checks | Every frame | ~10-15 checks/frame is negligible (<1ms) |

---

## Risk Mitigation

### Identified Risks:

1. **Dialog Input Conflicts**: Enter key both opens and closes dialog
   - **Mitigation**: Use `JustDown()` for single-frame detection, track state

2. **Wandering NPCs Getting Stuck**: May get trapped in corners
   - **Mitigation**: Collision callback triggers new direction pick

3. **Performance with Many NPCs**: Distance checks scale O(n) with NPC count
   - **Mitigation**: Spatial partitioning if >30 NPCs (unlikely per spec)

4. **Asset Loading Failures**: SVG sprites may not load
   - **Mitigation**: Fallback colored rectangles (existing pattern)

---

## Implementation Priority

**Phase 0 (MVP - P1):**
1. Player character with 2D movement
2. Static collision boundaries
3. Stationary NPCs with collision
4. Proximity detection system
5. Dialog system (Enter to open/close)
6. Basic scene layout (beach + ocean visual)

**Phase 1 (Content - P2):**
7. Wandering NPC AI
8. Multiple NPC/Stall configurations
9. Scene transitions (to/from ocean)
10. Visual interaction indicators

**Phase 2 (Polish - P3):**
11. Animations for walking
12. Dialog box animations (fade in/out)
13. NPC idle animations
14. Ambient audio

---

## Conclusion

All technical unknowns resolved. The implementation can proceed using:
- Existing Phaser 3 Arcade Physics patterns (proven in ocean-scene)
- Simple distance-based interaction system
- Container-based dialog UI
- Timer-based wandering AI
- Scene manager for transitions

No additional libraries or complex systems required. All decisions align with constitution principles (scene-first, data-driven, browser-first).

**Status**: ✅ Ready for Phase 1 (Design & Contracts)
