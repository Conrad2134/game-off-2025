import Phaser from 'phaser';

export class Raft {
  private sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Rectangle;
  private characterSprite: Phaser.GameObjects.Sprite | null = null;
  private mastSprite: Phaser.GameObjects.Sprite | null = null;
  private x: number;
  private y: number;
  private velocityX: number = 0;
  private velocityY: number = 0;
  private displayWidth: number = 64;
  private displayHeight: number = 32;

  constructor(scene: Phaser.Scene, x: number, y: number, texture?: string, characterTexture?: string, mastTexture?: string) {
    this.x = x;
    this.y = y;

    // Create sprite or fallback rectangle
    if (texture && scene.textures.exists(texture)) {
      this.sprite = scene.add.sprite(x, y, texture);
      this.sprite.setDisplaySize(this.displayWidth, this.displayHeight);
    } else {
      // Fallback: brown rectangle
      this.sprite = scene.add.rectangle(x, y, this.displayWidth, this.displayHeight, 0x8b4513);
    }
    // Add mast sprite on the raft (offset to the right)
    if (mastTexture && scene.textures.exists(mastTexture)) {
      this.mastSprite = scene.add.sprite(x + 16, y - 16, mastTexture);
      this.mastSprite.setDisplaySize(24, 48);
    }

    // Add character sprite on top of the raft (offset to the left)
    if (characterTexture && scene.textures.exists(characterTexture)) {
      this.characterSprite = scene.add.sprite(x - 12, y - 8, characterTexture);
      this.characterSprite.setDisplaySize(32, 32);
    }
  }

  setVelocity(vx: number, vy: number): void {
    this.velocityX = vx;
    this.velocityY = vy;
  }

  update(delta: number, bounds: { width: number; height: number }): void {
    // Apply velocity to position (delta is in milliseconds)
    const deltaSeconds = delta / 1000;
    const newX = this.x + this.velocityX * deltaSeconds;
    const newY = this.y + this.velocityY * deltaSeconds;

    // Clamp to boundaries
    const halfWidth = this.displayWidth / 2;
    const halfHeight = this.displayHeight / 2;

    this.x = Phaser.Math.Clamp(newX, halfWidth, bounds.width - halfWidth);
    this.y = Phaser.Math.Clamp(newY, halfHeight, bounds.height - halfHeight);

    // Update sprite positions
    this.sprite.setPosition(this.x, this.y);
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
}
