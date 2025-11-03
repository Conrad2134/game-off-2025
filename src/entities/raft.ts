import Phaser from 'phaser';

export class Raft {
  private sprite: Phaser.Physics.Arcade.Sprite | Phaser.Physics.Arcade.Image;
  private characterSprite: Phaser.GameObjects.Sprite | null = null;
  private mastSprite: Phaser.GameObjects.Sprite | null = null;
  private scene: Phaser.Scene;
  private x: number;
  private y: number;
  private displayWidth: number = 96;
  private displayHeight: number = 48;
  
  // Health system (for ocean navigation mini-game)
  public health: number = 3;
  public maxHealth: number = 3;
  public isInvulnerable: boolean = false;
  public invulnerabilityTimer: number = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, texture?: string, characterTexture?: string, mastTexture?: string) {
    this.scene = scene;
    this.x = x;
    this.y = y;

    // Make raft bigger when no character sprite (home island display)
    if (!characterTexture) {
      this.displayWidth = 128;
      this.displayHeight = 64;
    }

    // Create physics-enabled sprite
    if (texture && scene.textures.exists(texture)) {
      this.sprite = scene.physics.add.sprite(x, y, texture);
      this.sprite.setDisplaySize(this.displayWidth, this.displayHeight);
    } else {
      // Fallback: create a simple texture and use it
      const graphics = scene.add.graphics();
      graphics.fillStyle(0x8b4513, 1);
      graphics.fillRect(0, 0, this.displayWidth, this.displayHeight);
      graphics.generateTexture('raft-fallback', this.displayWidth, this.displayHeight);
      graphics.destroy();
      
      this.sprite = scene.physics.add.sprite(x, y, 'raft-fallback');
    }
    
    // Configure physics body
    if (this.sprite.body) {
      const body = this.sprite.body as Phaser.Physics.Arcade.Body;
      body.setCollideWorldBounds(true);
      body.setSize(this.displayWidth, this.displayHeight);
    }
    // Add mast sprite on the raft (offset to the right)
    if (mastTexture && scene.textures.exists(mastTexture)) {
      const mastScale = characterTexture ? 1 : 1.5; // Bigger mast without character
      const mastOffset = characterTexture ? 16 : 20;
      const mastHeight = characterTexture ? 48 : 64;
      this.mastSprite = scene.add.sprite(x + mastOffset, y - 16, mastTexture);
      this.mastSprite.setDisplaySize(24 * mastScale, mastHeight);
    }

    // Add character sprite on top of the raft (offset to the left)
    if (characterTexture && scene.textures.exists(characterTexture)) {
      this.characterSprite = scene.add.sprite(x - 12, y - 8, characterTexture);
      this.characterSprite.setDisplaySize(32, 32);
    }
  }

  setVelocity(vx: number, vy: number): void {
    // Apply velocity to physics body
    if (this.sprite.body) {
      const body = this.sprite.body as Phaser.Physics.Arcade.Body;
      body.setVelocity(vx, vy);
    }
  }

  update(_delta: number, bounds: { width: number; height: number }): void {
    // Physics body handles position updates, we just track it
    this.x = this.sprite.x;
    this.y = this.sprite.y;

    // Clamp to boundaries (physics body should handle this with collideWorldBounds)
    const halfWidth = this.displayWidth / 2;
    const halfHeight = this.displayHeight / 2;

    // Manual clamping as backup
    if (this.x < halfWidth || this.x > bounds.width - halfWidth ||
        this.y < halfHeight || this.y > bounds.height - halfHeight) {
      const clampedX = Phaser.Math.Clamp(this.x, halfWidth, bounds.width - halfWidth);
      const clampedY = Phaser.Math.Clamp(this.y, halfHeight, bounds.height - halfHeight);
      this.sprite.setPosition(clampedX, clampedY);
      this.x = clampedX;
      this.y = clampedY;
    }

    // Update companion sprite positions
    if (this.mastSprite) {
      this.mastSprite.setPosition(this.x + 16, this.y - 16);
    }
    if (this.characterSprite) {
      this.characterSprite.setPosition(this.x - 12, this.y - 8);
    }
  }

  getPosition(): { x: number; y: number } {
    return { x: this.x, y: this.y };
  }

  getBounds(): Phaser.Geom.Rectangle {
    return new Phaser.Geom.Rectangle(
      this.x - this.displayWidth / 2,
      this.y - this.displayHeight / 2,
      this.displayWidth,
      this.displayHeight
    );
  }

  // Health system methods
  takeDamage(amount: number): void {
    if (this.isInvulnerable) {
      return;
    }
    
    this.health = Math.max(0, this.health - amount);
    this.isInvulnerable = true;
    this.invulnerabilityTimer = 500; // 500ms invulnerability
    
    // Visual feedback
    this.sprite.setTint(0xff0000); // Red tint
  }

  heal(amount: number): void {
    this.health = Math.min(this.maxHealth, this.health + amount);
    
    // Visual feedback
    this.sprite.setTint(0x00ff00); // Green tint
    this.scene.time.delayedCall(200, () => {
      if (this.sprite) {
        this.sprite.clearTint();
      }
    });
  }

  updateInvulnerability(delta: number): void {
    if (this.isInvulnerable) {
      this.invulnerabilityTimer -= delta;
      
      if (this.invulnerabilityTimer <= 0) {
        this.isInvulnerable = false;
        this.invulnerabilityTimer = 0;
        this.sprite.clearTint();
        this.sprite.setAlpha(1.0);
      } else {
        // Flash effect
        const flashInterval = 100;
        const shouldShow = Math.floor(this.invulnerabilityTimer / flashInterval) % 2 === 0;
        this.sprite.setAlpha(shouldShow ? 1.0 : 0.5);
        
        if (this.characterSprite) {
          this.characterSprite.setAlpha(shouldShow ? 1.0 : 0.5);
        }
        if (this.mastSprite) {
          this.mastSprite.setAlpha(shouldShow ? 1.0 : 0.5);
        }
      }
    }
  }

  resetHealth(): void {
    this.health = this.maxHealth;
    this.isInvulnerable = false;
    this.invulnerabilityTimer = 0;
    this.sprite.clearTint();
    this.sprite.setAlpha(1.0);
    if (this.characterSprite) {
      this.characterSprite.setAlpha(1.0);
    }
    if (this.mastSprite) {
      this.mastSprite.setAlpha(1.0);
    }
  }

  getSprite(): Phaser.Physics.Arcade.Sprite | Phaser.Physics.Arcade.Image {
    return this.sprite;
  }
}
