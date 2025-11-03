import { OceanHazard } from './hazard';

/**
 * Storm hazard - large area of effect with visual overlay
 */
export class Storm extends OceanHazard {
  public duration: number = 5000;
  public intensityMultiplier: number = 1.5;
  private graphics: Phaser.GameObjects.Graphics;
  
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'storm', 'storm');
    
    // Set large circular collision area
    if (this.body) {
      (this.body as Phaser.Physics.Arcade.Body).setCircle(100);
    }
    
    // Create visual overlay effect
    this.graphics = scene.add.graphics();
    this.graphics.setDepth(this.depth - 1);
    this.graphics.setAlpha(0.3);
  }
  
  update(_time: number, _delta: number): void {
    if (!this.active) {
      this.graphics.clear();
      return;
    }
    
    // Draw storm area
    this.graphics.clear();
    this.graphics.fillStyle(0x333333, 0.3);
    this.graphics.fillCircle(this.x, this.y, 100);
    
    // Rotate storm sprite for effect
    this.rotation += 0.02 * (_delta / 16.67);
  }
  
  despawn(): void {
    super.despawn();
    this.graphics.clear();
  }
}
