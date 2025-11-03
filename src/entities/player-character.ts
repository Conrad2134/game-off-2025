/**
 * PlayerCharacter entity for Home Island scene
 * Represents the player avatar that can walk around the island
 */

import Phaser from 'phaser';

export interface PlayerCharacterConfig {
  scene: Phaser.Scene;
  x: number;
  y: number;
  spriteKey: string;
  speed?: number;
}

export class PlayerCharacter extends Phaser.GameObjects.Container {
  private sprite: Phaser.GameObjects.Sprite;
  private speed: number;
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys | undefined;
  private wasdKeys: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  } | undefined;

  constructor(config: PlayerCharacterConfig) {
    super(config.scene, config.x, config.y);
    
    this.speed = config.speed || 150;
    
    // Create sprite
    this.sprite = config.scene.add.sprite(0, 0, config.spriteKey);
    this.add(this.sprite);
    
    // Add to scene
    config.scene.add.existing(this);
    
    // Enable physics
    config.scene.physics.add.existing(this);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(true);
    body.setSize(this.sprite.width * 0.6, this.sprite.height * 0.4);
    body.setOffset(-this.sprite.width * 0.3, this.sprite.height * 0.3);
    
    // Setup input
    this.setupInput();
  }

  private setupInput(): void {
    // Arrow keys
    if (this.scene.input.keyboard) {
      this.cursors = this.scene.input.keyboard.createCursorKeys();
      
      // WASD keys
      this.wasdKeys = {
        W: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
    }
  }

  public update(_delta: number): void {
    if (!this.cursors && !this.wasdKeys) {
      return;
    }

    const body = this.body as Phaser.Physics.Arcade.Body;
    
    // Reset velocity
    body.setVelocity(0);

    let moving = false;
    let velocityX = 0;
    let velocityY = 0;

    // Check input from both control schemes
    if (this.cursors?.left.isDown || this.wasdKeys?.A.isDown) {
      velocityX = -this.speed;
      moving = true;
    } else if (this.cursors?.right.isDown || this.wasdKeys?.D.isDown) {
      velocityX = this.speed;
      moving = true;
    }

    if (this.cursors?.up.isDown || this.wasdKeys?.W.isDown) {
      velocityY = -this.speed;
      moving = true;
    } else if (this.cursors?.down.isDown || this.wasdKeys?.S.isDown) {
      velocityY = this.speed;
      moving = true;
    }

    // Apply velocity
    if (moving) {
      // Normalize diagonal movement
      if (velocityX !== 0 && velocityY !== 0) {
        const factor = Math.sqrt(2) / 2;
        velocityX *= factor;
        velocityY *= factor;
      }
      
      body.setVelocity(velocityX, velocityY);
      
      // Update sprite facing direction
      this.updateFacingDirection(velocityX, velocityY);
    }
  }

  private updateFacingDirection(velocityX: number, _velocityY: number): void {
    // Flip sprite based on horizontal movement
    if (velocityX < 0) {
      this.sprite.setFlipX(true);
    } else if (velocityX > 0) {
      this.sprite.setFlipX(false);
    }
    
    // Could add rotation or animation state changes here if needed
  }

  public getPosition(): Phaser.Math.Vector2 {
    return new Phaser.Math.Vector2(this.x, this.y);
  }

  public setPlayerSpeed(speed: number): void {
    this.speed = speed;
  }

  public getPlayerSpeed(): number {
    return this.speed;
  }
}
