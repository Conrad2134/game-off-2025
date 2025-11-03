import { Collectible } from './collectible';

/**
 * Wood collectible - restores health
 */
export class Wood extends Collectible {
  public healAmount: number = 1;
  
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'wood', 'wood');
    
    // Set collection radius
    if (this.body) {
      (this.body as Phaser.Physics.Arcade.Body).setCircle(20);
    }
    
    this.bobSpeed = 1.5;
    this.bobAmplitude = 3;
  }
}
