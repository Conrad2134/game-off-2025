import { Collectible } from './collectible';

/**
 * Seashell collectible - adds to shell counter
 */
export class Seashell extends Collectible {
  public value: number = 1;
  
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'seashell', 'seashell');
    
    // Ensure consistent display size
    this.setDisplaySize(48, 48);
    
    // Set collection radius
    if (this.body) {
      (this.body as Phaser.Physics.Arcade.Body).setCircle(24);
    }
    
    this.bobSpeed = 2;
    this.bobAmplitude = 5;
  }
}
