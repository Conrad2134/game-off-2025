import { OceanHazard } from './hazard';

/**
 * Rock hazard - static obstacle
 */
export class Rock extends OceanHazard {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'rock', 'rock');
    
    // Set collision shape to circle
    if (this.body) {
      (this.body as Phaser.Physics.Arcade.Body).setCircle(30);
    }
  }
}
