import Phaser from 'phaser';
import { Raft } from '../entities/raft';
import assetManifest from '../data/assets.json';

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

    // Load assets from manifest
    Object.entries(assetManifest.sprites).forEach(([key, def]) => {
      this.load.image(key, def.path);
    });

    // Load music files
    this.songKeys.forEach((key, index) => {
      this.load.audio(key, `assets/audio/songs/wayfinding-${index + 1}.mp3`);
    });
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

    // Process input
    const speed = 120;
    const driftSpeed = -60; // Natural left drift
    let velocityX = driftSpeed; // Start with natural drift
    let velocityY = 0;

    // Right key overrides drift
    if (this.cursors.right.isDown || this.wasd.right.isDown) {
      velocityX = speed;
    }
    
    if (this.cursors.up.isDown || this.wasd.up.isDown) {
      velocityY = -speed;
    }
    if (this.cursors.down.isDown || this.wasd.down.isDown) {
      velocityY = speed;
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
