import Phaser from 'phaser';
import { Raft } from '../entities/raft';
import assetManifest from '../data/assets.json';
import { NavigationHUD } from '../components/navigation-hud';
import { DifficultyScaler } from '../systems/difficulty-scaler';
import { ProceduralSpawner } from '../systems/procedural-spawner';
import { CollisionDetector } from '../systems/collision-detector';
import { StorageUtil } from '../utils/storage';

interface NavigationSession {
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

export class OceanScene extends Phaser.Scene {
  private ocean!: Phaser.GameObjects.TileSprite;
  private raft!: Raft;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private assetErrors: Map<string, boolean> = new Map();
  private songKeys: string[] = ['wayfinding-1', 'wayfinding-2', 'wayfinding-3'];
  private currentSongIndex: number = 0;
  private currentMusic?: Phaser.Sound.BaseSound;
  private shuffledSongKeys: string[] = [];
  
  // Mini-game systems
  private hud!: NavigationHUD;
  private difficultyScaler!: DifficultyScaler;
  private spawner!: ProceduralSpawner;
  private collisionDetector!: CollisionDetector;
  private session!: NavigationSession;
  private config: any;
  
  // Debug
  private debugText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'ocean' });
  }

  preload(): void {
    // Register error handler for failed asset loads
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.load.on('loaderror', (file: any) => {
      console.warn(`Asset load failed: ${file.key}`);
      this.assetErrors.set(file.key, true);
    });

    // Load configuration
    this.load.json('minigames', 'src/data/minigames.json');

    // Load assets from manifest
    Object.entries(assetManifest.sprites).forEach(([key, def]) => {
      this.load.image(key, def.path);
    });

    // Load mini-game sprites - force reload by adding timestamp
    const timestamp = Date.now();
    this.load.svg('rock', `assets/sprites/hazards/rock.svg?t=${timestamp}`, { width: 48, height: 48 });
    this.load.svg('wave', `assets/sprites/hazards/wave.svg?t=${timestamp}`, { width: 64, height: 48 });
    this.load.svg('storm', `assets/sprites/hazards/storm.svg?t=${timestamp}`, { width: 80, height: 64 });
    this.load.svg('seashell', `assets/sprites/collectibles/seashell.svg?t=${timestamp}`, { width: 48, height: 48 });
    this.load.svg('wood', `assets/sprites/collectibles/wood.svg?t=${timestamp}`, { width: 40, height: 32 });

    // Load music files
    this.songKeys.forEach((key, index) => {
      this.load.audio(key, `assets/audio/songs/wayfinding-${index + 1}.mp3`);
    });
    
    // Load mini-game audio (optional, with error handling)
    this.load.audio('collision-rock', 'assets/audio/collision-rock.mp3');
    this.load.audio('collision-wave', 'assets/audio/collision-wave.mp3');
    this.load.audio('collision-storm', 'assets/audio/collision-storm.mp3');
    this.load.audio('collect-shell', 'assets/audio/collect-shell.mp3');
    this.load.audio('collect-wood', 'assets/audio/collect-wood.mp3');
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // Create ocean background
    if (this.assetErrors.has('ocean')) {
      // Fallback: blue rectangle
      this.ocean = this.add.tileSprite(0, 0, width, height, '');
      this.ocean.setTint(0x1e90ff);
    } else {
      this.ocean = this.add.tileSprite(0, 0, width, height, 'ocean');
    }
    this.ocean.setOrigin(0, 0);

    // Create raft entity at center
    const texture = this.assetErrors.has('raft') ? undefined : 'raft';
    const characterTexture = this.assetErrors.has('character') ? undefined : 'character';
    const mastTexture = this.assetErrors.has('mast') ? undefined : 'mast';
    this.raft = new Raft(this, width / 2, height / 2, texture, characterTexture, mastTexture);

    // Initialize input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = this.input.keyboard!.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }) as any;

    // Setup event handlers for focus/blur
    this.game.events.on('blur', this.handlePause, this);
    this.game.events.on('focus', this.handleResume, this);

    // Handle visibility change (minimize/tab switch)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.handlePause();
      }
    });
    // Handle window resize
    this.scale.on('resize', this.handleResize, this);

    // Shuffle the song keys and start playing music
    this.shuffledSongKeys = Phaser.Utils.Array.Shuffle([...this.songKeys]);
    this.currentSongIndex = 0;
    this.playNextSong();

    // Initialize mini-game systems
    this.initMiniGameSystems();
  }

  private initMiniGameSystems(): void {
    // Load configuration
    const minigamesData = this.cache.json.get('minigames');
    this.config = minigamesData?.oceanNavigation || this.getDefaultConfig();
    
    // Initialize session
    this.initSession();
    
    // Initialize difficulty scaler
    this.difficultyScaler = new DifficultyScaler(
      this.config.difficulty,
      this.config.session.targetDuration,
      this.config.session.scrollSpeed
    );
    
    // Initialize procedural spawner
    this.spawner = new ProceduralSpawner(this, {
      chunkWidth: this.config.spawning.chunkWidth,
      minSpacing: this.config.spawning.minSpacing,
      maxActiveObjects: this.config.spawning.maxActiveObjects,
      cellSize: this.config.spawning.cellSize,
      cooldowns: {
        rock: this.config.hazards.rock.cooldown,
        wave: this.config.hazards.wave.cooldown,
        storm: this.config.hazards.storm.cooldown,
        seashell: this.config.collectibles.seashell.cooldown,
        wood: this.config.collectibles.wood.cooldown
      },
      objects: {
        ...this.config.hazards,
        ...this.config.collectibles
      }
    });
    
    // Initialize collision detector
    const groups = this.spawner.getGroups();
    this.collisionDetector = new CollisionDetector(
      this,
      this.raft,
      {
        rocks: groups.rocks,
        waves: groups.waves,
        storms: groups.storms
      },
      {
        seashells: groups.seashells,
        wood: groups.wood
      }
    );
    
    this.collisionDetector.setCallbacks(
      (damage, source) => {
        this.session.damagesTaken++;
        this.hud.flashDamage();
        console.log(`Damaged by ${source}: -${damage} health`);
      },
      (type, value) => {
        if (type === 'seashell') {
          this.session.shellsCollected += value;
          this.hud.flashShell();
          console.log(`Collected seashell! Total: ${this.session.shellsCollected}`);
        }
      },
      (amount) => {
        this.session.woodCollected++;
        this.hud.flashHeal();
        console.log(`Healed by wood: +${amount} health`);
      }
    );
    
    this.collisionDetector.initialize();
    
    // Create HUD
    this.hud = new NavigationHUD(this);
    this.hud.update(
      this.raft.health,
      this.raft.maxHealth,
      this.session.shellsCollected
    );
    
    // Create debug text
    this.debugText = this.add.text(10, 100, '', {
      fontSize: '14px',
      color: '#00ff00',
      backgroundColor: '#000000',
      padding: { x: 5, y: 5 }
    });
    this.debugText.setScrollFactor(0);
    this.debugText.setDepth(3000);
  }

  private initSession(): void {
    this.session = {
      startTime: Date.now(),
      elapsedTime: 0,
      targetDuration: this.config.session.targetDuration,
      distanceTraveled: 0,
      scrollSpeed: this.config.session.scrollSpeed,
      shellsCollected: 0,
      damagesTaken: 0,
      woodCollected: 0,
      status: 'in-progress'
    };
  }

  private playNextSong(): void {
    // Stop current music if playing
    if (this.currentMusic) {
      this.currentMusic.stop();
    }

    // Play the next song in the shuffled playlist
    const songKey = this.shuffledSongKeys[this.currentSongIndex];
    if (!this.assetErrors.has(songKey)) {
      this.currentMusic = this.sound.add(songKey);
      this.currentMusic.play();
      
      // When song ends, play the next one
      this.currentMusic.once('complete', () => {
        this.currentSongIndex = (this.currentSongIndex + 1) % this.shuffledSongKeys.length;
        // Re-shuffle when we've played all songs
        if (this.currentSongIndex === 0) {
          this.shuffledSongKeys = Phaser.Utils.Array.Shuffle([...this.songKeys]);
        }
        this.playNextSong();
      });
    }
  }

  update(time: number, delta: number): void {
    // Scroll ocean horizontally with wavy vertical motion
    this.ocean.tilePositionX += 0.5;
    // Use sine wave for natural vertical oscillation
    this.ocean.tilePositionY = Math.sin(time * 0.001) * 20;

    // Update mini-game session if active
    if (this.session && this.session.status === 'in-progress') {
      this.updateMiniGameSession(time, delta);
    }

    // Process input
    const speed = 160;
    const verticalSpeed = 240; // Faster vertical movement
    const driftSpeed = -80; // Natural left drift
    let velocityX = driftSpeed; // Start with natural drift
    let velocityY = 0;

    // Right key overrides drift
    if (this.cursors.right.isDown || this.wasd.right.isDown) {
      velocityX = speed;
    }
    
    if (this.cursors.up.isDown || this.wasd.up.isDown) {
      velocityY = -verticalSpeed;
    }
    if (this.cursors.down.isDown || this.wasd.down.isDown) {
      velocityY = verticalSpeed;
    }

    // Normalize diagonal movement
    if (velocityX !== 0 && velocityY !== 0) {
      velocityX *= 0.707;
      velocityY *= 0.707;
    }

    // Update raft
    this.raft.setVelocity(velocityX, velocityY);
    this.raft.update(delta, {
      width: this.cameras.main.width,
      height: this.cameras.main.height,
    });
  }

  private updateMiniGameSession(_time: number, delta: number): void {
    // Update session timing
    this.session.elapsedTime += delta;
    
    // Calculate current difficulty
    const difficulty = this.difficultyScaler.calculate(
      this.session.elapsedTime,
      this.session.distanceTraveled
    );
    
    // Update distance traveled - use a proper scroll rate
    // Match the ocean scroll speed (0.5 pixels/frame * 60fps = 30 px/sec)
    this.session.distanceTraveled += (delta / 1000) * 30; // Convert to pixels per second
    
    // Update spawner
    this.spawner.update(this.session.distanceTraveled, delta, difficulty);
    
    // Update collision detector
    this.collisionDetector.update(delta);
    
    // Update HUD
    this.hud.update(
      this.raft.health,
      this.raft.maxHealth,
      this.session.shellsCollected
    );
    
    // Get group counts for debug
    const groups = this.spawner.getGroups();
    const activeCount = 
      groups.rocks.countActive(true) +
      groups.waves.countActive(true) +
      groups.storms.countActive(true) +
      groups.seashells.countActive(true) +
      groups.wood.countActive(true);
    
    // Update debug text
    this.debugText.setText([
      `Time: ${Math.floor(this.session.elapsedTime / 1000)}s`,
      `Distance: ${Math.floor(this.session.distanceTraveled)}px`,
      `Active Objects: ${activeCount}`,
      `Difficulty: ${difficulty.spawnRate.toFixed(2)}`,
      `Available: ${difficulty.availableHazards.join(',')} / ${difficulty.availableCollectibles.join(',')}`
    ].join('\n'));
    
    // Check completion conditions
    this.checkCompletionConditions();
  }

  private checkCompletionConditions(): void {
    // Success condition: reached target duration
    if (this.session.elapsedTime >= this.session.targetDuration) {
      this.completeSession(true, 'destination-reached');
    }
    
    // Failure condition: raft destroyed
    if (this.raft.health <= 0) {
      this.completeSession(false, 'raft-destroyed');
    }
  }

  private completeSession(success: boolean, reason: string): void {
    if (this.session.status !== 'in-progress') {
      return; // Prevent double-completion
    }
    
    this.session.status = success ? 'success' : 'failure';
    this.session.completionReason = reason as any;
    
    console.log(`Session ${success ? 'SUCCESS' : 'FAILURE'}: ${reason}`);
    console.log(`Shells collected: ${this.session.shellsCollected}`);
    console.log(`Damages taken: ${this.session.damagesTaken}`);
    
    // Persist shells on success
    if (success && this.session.shellsCollected > 0) {
      try {
        StorageUtil.saveShells(this.session.shellsCollected);
        console.log(`Shells saved to LocalStorage. Total: ${StorageUtil.getTotalShells()}`);
      } catch (error) {
        console.error('Failed to save shells:', error);
      }
    }
    
    // Show completion screen
    this.showCompletionScreen(success);
  }

  private showCompletionScreen(success: boolean): void {
    const { width, height } = this.cameras.main;
    
    // Semi-transparent overlay
    const overlay = this.add.rectangle(0, 0, width, height, 0x000000, 0.7);
    overlay.setOrigin(0, 0);
    overlay.setScrollFactor(0);
    overlay.setDepth(2000);
    
    // Result panel
    const panelWidth = 400;
    const panelHeight = 300;
    const panel = this.add.rectangle(
      width / 2,
      height / 2,
      panelWidth,
      panelHeight,
      success ? 0x4CAF50 : 0xF44336
    );
    panel.setScrollFactor(0);
    panel.setDepth(2001);
    
    // Title
    const title = this.add.text(
      width / 2,
      height / 2 - 100,
      success ? '🎉 Destination Reached!' : '💀 Raft Destroyed',
      {
        fontSize: '32px',
        color: '#ffffff',
        fontStyle: 'bold'
      }
    );
    title.setOrigin(0.5);
    title.setScrollFactor(0);
    title.setDepth(2002);
    
    // Stats
    const stats = this.add.text(
      width / 2,
      height / 2 - 20,
      `🐚 Shells Collected: ${this.session.shellsCollected}\n` +
      `💔 Damages Taken: ${this.session.damagesTaken}\n` +
      `🪵 Wood Collected: ${this.session.woodCollected}\n` +
      `⏱️ Time: ${Math.floor(this.session.elapsedTime / 1000)}s`,
      {
        fontSize: '20px',
        color: '#ffffff',
        align: 'center'
      }
    );
    stats.setOrigin(0.5);
    stats.setScrollFactor(0);
    stats.setDepth(2002);
    
    // Buttons
    this.createButton(width / 2 - 80, height / 2 + 100, 'Retry', () => {
      this.scene.restart();
    });
    
    this.createButton(width / 2 + 80, height / 2 + 100, 'Exit', () => {
      this.scene.start('start');
    });
  }

  private createButton(x: number, y: number, text: string, onClick: () => void): Phaser.GameObjects.Container {
    const button = this.add.container(x, y);
    button.setScrollFactor(0);
    button.setDepth(2002);
    
    const bg = this.add.rectangle(0, 0, 120, 40, 0x2196F3);
    bg.setInteractive({ useHandCursor: true });
    
    const label = this.add.text(0, 0, text, {
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold'
    });
    label.setOrigin(0.5);
    
    button.add([bg, label]);
    
    bg.on('pointerdown', onClick);
    bg.on('pointerover', () => {
      bg.setFillStyle(0x1976D2);
    });
    bg.on('pointerout', () => {
      bg.setFillStyle(0x2196F3);
    });
    
    return button;
  }

  private getDefaultConfig(): any {
    return {
      session: {
        targetDuration: 90000,
        scrollSpeed: 100,
        totalDistance: 9000
      },
      raft: {
        maxHealth: 3,
        invulnerabilityDuration: 500,
        moveSpeed: 200
      },
      spawning: {
        chunkWidth: 800,
        minSpacing: 100,
        maxActiveObjects: 20,
        cellSize: 150
      },
      difficulty: {
        spawnRate: { start: 0.5, end: 2.0, exponent: 1.5 },
        hazardRatio: { start: 0.5, end: 0.7, exponent: 1.0 },
        speedMultiplier: { start: 1.0, end: 1.3, exponent: 1.0 },
        milestones: [
          { progress: 0.0, unlocks: ['rock', 'seashell'] },
          { progress: 0.3, unlocks: ['wave', 'wood'] },
          { progress: 0.6, unlocks: ['storm'] }
        ]
      },
      hazards: {
        rock: { spawnWeight: 1.0, cooldown: 2000 },
        wave: { spawnWeight: 0.8, cooldown: 3000 },
        storm: { spawnWeight: 0.5, cooldown: 5000 }
      },
      collectibles: {
        seashell: { spawnWeight: 1.0, cooldown: 1500 },
        wood: { spawnWeight: 0.6, cooldown: 4000 }
      }
    };
  }

  private clearInputState(): void {
    this.raft.setVelocity(0, 0);
  }

  private handlePause(): void {
    this.scene.pause();
    this.clearInputState();
    if (this.currentMusic && this.currentMusic.isPlaying) {
      this.currentMusic.pause();
    }
  }

  private handleResume(): void {
    this.scene.resume();
    if (this.currentMusic && this.currentMusic.isPaused) {
      this.currentMusic.resume();
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const { width, height } = gameSize;
    this.ocean.setSize(width, height);
  }
}
