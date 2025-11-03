import Phaser from 'phaser';

/**
 * Base class for all ocean hazards
 */
export class OceanHazard extends Phaser.Physics.Arcade.Sprite {
  public hazardType: 'rock' | 'wave' | 'storm';
  public damage: number = 1;
  public hasCollided: boolean = false;
  public hazardId: string;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    hazardType: 'rock' | 'wave' | 'storm'
  ) {
    super(scene, x, y, texture);
    
    this.hazardType = hazardType;
    this.hazardId = `${hazardType}_${Date.now()}_${Math.random()}`;
    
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
   * Activate hazard at position
   */
  spawn(x: number, y: number, scrollSpeed: number): void {
    this.setPosition(x, y);
    this.setActive(true);
    this.setVisible(true);
    this.hasCollided = false;
    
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
    this.hasCollided = false;
    
    if (this.body) {
      this.body.enable = false;
      (this.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    }
  }

  /**
   * Update hazard (override in subclasses for special behavior)
   */
  update(_time: number, _delta: number): void {
    // Base implementation does nothing
    // Subclasses can override for special effects
  }

  /**
   * Called when hazard collides with raft
   */
  onCollide(): void {
    this.hasCollided = true;
  }
}
