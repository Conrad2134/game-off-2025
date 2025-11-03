/**
 * Home Island Scene
 * The main hub where players can interact with NPCs, visit stalls, and prepare for ocean voyages
 */

import Phaser from 'phaser';
import { PlayerCharacter } from '../entities/player-character';
import { StationaryNPC } from '../entities/stationary-npc';
import { Stall } from '../entities/stall';
import { InteractionSystem } from '../systems/interaction-system';
import type { EntitiesData, HomeIslandData } from '../types/entities';
import entitiesData from '../data/entities.json';
import assetsData from '../data/assets.json';

export class HomeIslandScene extends Phaser.Scene {
  private player!: PlayerCharacter;
  private islandData!: HomeIslandData;
  private interactionSystem!: InteractionSystem;
  private npcs: StationaryNPC[] = [];
  private stalls: Stall[] = [];
  private debugText?: Phaser.GameObjects.Text;
  private debugMode: boolean = false;
  private ocean!: Phaser.GameObjects.TileSprite;
  private assetErrors: Map<string, boolean> = new Map();

  constructor() {
    super({ key: 'home-island' });
  }

  preload(): void {
    // Register error handler for failed asset loads
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.load.on('loaderror', (file: any) => {
      console.warn(`Asset load failed: ${file.key}`);
      this.assetErrors.set(file.key, true);
    });

    // Load island assets
    const assets = assetsData.sprites;
    
    // Load ocean tile sprite
    this.load.image('ocean', assets['ocean'].path);
    
    // Load background
    this.load.svg('island-background', assets['island-background'].path, {
      width: assets['island-background'].width,
      height: assets['island-background'].height
    });
    
    // Load player character (use same as ocean scene) - scaled up 2x
    this.load.svg('player-character', assets['character'].path, {
      width: assets['character'].width * 2,
      height: assets['character'].height * 2
    });
    
    // Load NPC sprites - scaled up 2x
    this.load.svg('npc-fisherman', assets['npc-fisherman'].path, {
      width: assets['npc-fisherman'].width * 2,
      height: assets['npc-fisherman'].height * 2
    });
    this.load.svg('npc-elder', assets['npc-elder'].path, {
      width: assets['npc-elder'].width * 2,
      height: assets['npc-elder'].height * 2
    });
    this.load.svg('npc-merchant', assets['npc-merchant'].path, {
      width: assets['npc-merchant'].width * 2,
      height: assets['npc-merchant'].height * 2
    });
    this.load.svg('npc-villager', assets['npc-villager'].path, {
      width: assets['npc-villager'].width * 2,
      height: assets['npc-villager'].height * 2
    });
    
    // Load structure sprites - scaled up 2x
    this.load.svg('stall-shop', assets['stall-shop'].path, {
      width: assets['stall-shop'].width * 2,
      height: assets['stall-shop'].height * 2
    });
    this.load.svg('dock', assets['dock'].path, {
      width: assets['dock'].width * 2,
      height: assets['dock'].height * 2
    });
    
    // Load terrain elements
    this.load.svg('terrain-tree', assets['terrain-tree'].path, {
      width: assets['terrain-tree'].width,
      height: assets['terrain-tree'].height
    });
    this.load.svg('terrain-rock', assets['terrain-rock'].path, {
      width: assets['terrain-rock'].width,
      height: assets['terrain-rock'].height
    });
    
    // Load UI elements - scaled up 2x
    this.load.svg('interaction-icon', assets['interaction-icon'].path, {
      width: assets['interaction-icon'].width * 2,
      height: assets['interaction-icon'].height * 2
    });
  }

  create(): void {
    // Load island data
    this.islandData = (entitiesData as EntitiesData).homeIsland;
    
    // Setup scene bounds to full screen
    this.setupSceneBounds();
    
    // Create pixelated background
    this.createBackground();
    
    // Create player at spawn point
    this.createPlayer();
    
    // Create NPCs
    this.createNPCs();
    
    // Create stalls
    this.createStalls();
    
    // Setup interaction system
    this.setupInteractionSystem();
    
    // Setup camera
    this.setupCamera();
    
    // Setup debug mode toggle
    this.setupDebugMode();
    
    // Create debug UI
    if (this.debugMode) {
      this.createDebugUI();
    }
  }

  private setupSceneBounds(): void {
    const { width, height } = this.cameras.main;
    this.physics.world.setBounds(0, 0, width, height);
  }

  private createBackground(): void {
    const { width, height } = this.cameras.main;
    
    // Calculate ocean height (bottom 1/4)
    const oceanHeight = height / 4;
    const beachHeight = height - oceanHeight;
    
    // Create pixelated beach background
    const graphics = this.add.graphics();
    
    // Beach - tan/sandy colors with pixelated style
    const beachColors = [
      0xE8D4B0, // Light sand
      0xD4C090, // Mid sand  
      0xC0B080, // Mid-dark sand
      0xB0A070, // Darker sand
    ];
    
    const bandHeight = 8;
    for (let y = 0; y < beachHeight; y += bandHeight) {
      const progress = y / beachHeight;
      const colorIndex = Math.floor(progress * beachColors.length);
      const color = beachColors[Math.min(colorIndex, beachColors.length - 1)];
      graphics.fillStyle(color, 1);
      graphics.fillRect(0, y, width, bandHeight);
    }
    
    // Add some pixelated sand texture details
    graphics.fillStyle(0xA09060, 0.3);
    for (let i = 0; i < 50; i++) {
      const x = Math.floor((Math.random() * width) / 4) * 4;
      const y = Math.floor((Math.random() * beachHeight) / 4) * 4;
      const size = 4;
      graphics.fillRect(x, y, size, size);
    }
    
    graphics.setDepth(-100);
    
    // Create ocean tileSprite (same as ocean scene) for bottom 1/4
    if (this.assetErrors.has('ocean')) {
      // Fallback: blue rectangle
      this.ocean = this.add.tileSprite(0, beachHeight, width, oceanHeight, '');
      this.ocean.setTint(0x1e90ff);
    } else {
      this.ocean = this.add.tileSprite(0, beachHeight, width, oceanHeight, 'ocean');
    }
    this.ocean.setOrigin(0, 0);
    this.ocean.setDepth(-99);
  }

  private createPlayer(): void {
    const { width, height } = this.cameras.main;
    
    // Spawn player in center of screen
    this.player = new PlayerCharacter({
      scene: this,
      x: width / 2,
      y: height / 2,
      spriteKey: 'player-character',
      speed: 150
    });
    
    this.player.setDepth(10);
  }

  private createNPCs(): void {
    const { width, height } = this.cameras.main;
    const beachHeight = (height * 3) / 4; // Top 3/4 is beach
    
    // Create stationary NPCs positioned relative to screen size
    // Scale positions from original 800x600 to current screen size
    for (const npcData of this.islandData.stationaryNPCs) {
      const scaledX = (npcData.x / 800) * width;
      const scaledY = (npcData.y / 600) * beachHeight;
      
      const npc = new StationaryNPC(this, {
        ...npcData,
        x: scaledX,
        y: scaledY
      });
      this.npcs.push(npc);
    }
  }

  private createStalls(): void {
    const { width, height } = this.cameras.main;
    const beachHeight = (height * 3) / 4; // Top 3/4 is beach
    
    // Create stalls positioned relative to screen size
    for (const stallData of this.islandData.stalls) {
      const scaledX = (stallData.x / 800) * width;
      const scaledY = (stallData.y / 600) * beachHeight;
      
      const stall = new Stall(this, {
        ...stallData,
        x: scaledX,
        y: scaledY
      });
      this.stalls.push(stall);
    }
  }

  private setupInteractionSystem(): void {
    this.interactionSystem = new InteractionSystem({
      scene: this,
      player: this.player
    });
    
    // Register all NPCs with the interaction system
    for (const npc of this.npcs) {
      this.interactionSystem.registerNPC(npc);
    }
    
    // Register all stalls with the interaction system
    for (const stall of this.stalls) {
      this.interactionSystem.registerStall(stall);
    }
  }

  private setupCamera(): void {
    const { width, height } = this.cameras.main;
    
    // Setup camera to follow player within screen bounds
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setBounds(0, 0, width, height);
    
    // Fade in
    this.cameras.main.fadeIn(500);
  }

  private setupDebugMode(): void {
    // Toggle debug mode with 'D' key
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-D', () => {
        this.debugMode = !this.debugMode;
        
        if (this.debugMode && !this.debugText) {
          this.createDebugUI();
        } else if (!this.debugMode && this.debugText) {
          this.debugText.destroy();
          this.debugText = undefined;
        }
      });
    }
  }

  private createDebugUI(): void {
    const textStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#00ff00',
      backgroundColor: '#000000',
      padding: { x: 5, y: 5 }
    };
    
    this.debugText = this.add.text(10, 10, '', textStyle);
    this.debugText.setScrollFactor(0);
    this.debugText.setDepth(1000);
  }
  update(_time: number, delta: number): void {
    // Update player
    this.player.update(delta);
    
    // Update interaction system
    this.interactionSystem.update();
    this.interactionSystem.update();
    
    // Update debug UI
    if (this.debugMode && this.debugText) {
      const playerPos = this.player.getPosition();
      const nearbyNPC = this.interactionSystem.getNearbyNPC();
      const nearbyStall = this.interactionSystem.getNearbyStall();
      let entityInfo = 'none';
      if (nearbyNPC) {
        entityInfo = `NPC: ${nearbyNPC.npcType}`;
      } else if (nearbyStall) {
        entityInfo = `Stall: ${nearbyStall.stallType}`;
      }
      
      const debugInfo = [
        'DEBUG MODE (Press D to toggle)',
        `Player: (${Math.round(playerPos.x)}, ${Math.round(playerPos.y)})`,
        `Speed: ${this.player.getPlayerSpeed()}`,
        `Nearby: ${entityInfo}`,
        `Dialog showing: ${this.interactionSystem.isDialogShowing()}`,
        `FPS: ${Math.round(this.game.loop.actualFps)}`,
        '',
        'Controls: Arrow keys/WASD = Move, E/Enter = Interact, Space = Advance'
      ];
      this.debugText.setText(debugInfo.join('\n'));
    }
  }
}
