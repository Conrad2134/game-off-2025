import Phaser from 'phaser';

/**
 * Base class for all collectibles (seashells, wood)
 */
export class Collectible extends Phaser.Physics.Arcade.Sprite {
  public collectibleType: 'seashell' | 'wood';
  public isCollected: boolean = false;
  public collectibleId: string;
  public bobSpeed: number = 2;
  public bobAmplitude: number = 5;
  private bobOffset: number = 0;
  private baseY: number = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    collectibleType: 'seashell' | 'wood'
  ) {
    super(scene, x, y, texture);
    
    this.collectibleType = collectibleType;
    this.collectibleId = `${collectibleType}_${Date.now()}_${Math.random()}`;
    
    // Add to scene
    scene.add.existing(this);
    scene.physics.add.existing(this);
    
    // Configure physics
    if (this.body) {
      (this.body as Phaser.Physics.Arcade.Body).allowGravity = false;
      (this.body as Phaser.Physics.Arcade.Body).immovable = true;
    }
    
    // Initially inactive
    this.setActive(false);
    this.setVisible(false);
  }

  /**
   * Activate collectible at position
   */
  spawn(x: number, y: number, scrollSpeed: number, bobSpeed?: number, bobAmplitude?: number): void {
    this.setPosition(x, y);
    this.baseY = y; // Store base Y position for bobbing
    this.setActive(true);
    this.setVisible(true);
    this.isCollected = false;
    this.bobOffset = Math.random() * Math.PI * 2; // Random start phase
    
    if (bobSpeed !== undefined) {
      this.bobSpeed = bobSpeed;
    }
    if (bobAmplitude !== undefined) {
      this.bobAmplitude = bobAmplitude;
    }
    
    if (this.body) {
      this.body.enable = true;
      (this.body as Phaser.Physics.Arcade.Body).setVelocity(-scrollSpeed, 0);
    }
  }

  /**
   * Deactivate and return to pool
   */
  despawn(): void {
    this.setActive(false);
    this.setVisible(false);
    this.isCollected = false;
    
    if (this.body) {
      this.body.enable = false;
      (this.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    }
  }

  /**
   * Update collectible with bobbing animation
   */
  update(time: number, _delta: number): void {
    if (!this.active) return;
    
    // Bobbing animation using stored base Y position
    const bobOffset = Math.sin((time + this.bobOffset * 1000) / 1000 * this.bobSpeed) * this.bobAmplitude;
    this.y = this.baseY + bobOffset;
  }

  /**
   * Called when collected by player
   */
  onCollect(): void {
    this.isCollected = true;
  }
}
