import Phaser from 'phaser';

export class Raft {
  private sprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Rectangle;
  private x: number;
  private y: number;
  private velocityX: number = 0;
  private velocityY: number = 0;
  private displayWidth: number = 64;
  private displayHeight: number = 32;

  constructor(scene: Phaser.Scene, x: number, y: number, texture?: string) {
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

    // Update sprite position
    this.sprite.setPosition(this.x, this.y);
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
