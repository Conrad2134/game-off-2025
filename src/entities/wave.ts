import { OceanHazard } from './hazard';

/**
 * Wave hazard - pushes raft vertically on collision
 */
export class Wave extends OceanHazard {
  public pushForce: number = 150;
  
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'wave', 'wave');
    
    // Set rectangular collision bounds
    if (this.body) {
      (this.body as Phaser.Physics.Arcade.Body).setSize(60, 80);
    }
  }
  
  // Optional: Add wave animation (visual only - no position change)
  update(_time: number, _delta: number): void {
    if (!this.active) return;
    
    // Visual bobbing animation using scale instead of position
    const scaleOffset = Math.sin(_time / 500) * 0.1;
    this.setScale(1 + scaleOffset);
  }
}
