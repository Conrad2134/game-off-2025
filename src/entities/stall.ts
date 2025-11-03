/**
 * Stall entity
 * Represents interactive stalls on the island (shops, docks, etc.)
 */

import Phaser from 'phaser';
import type { Stall as StallData } from '../types/entities';

export class Stall extends Phaser.GameObjects.Container {
  private sprite: Phaser.GameObjects.Sprite;
  private interactionIcon?: Phaser.GameObjects.Sprite;
  private config: StallData;
  public readonly interactionRange: number;
  public readonly stallType: string;
  public readonly stallId: string;
  public readonly targetScene?: string;
  public readonly functionalityType: 'scene-transition' | 'minigame' | null;

  constructor(scene: Phaser.Scene, config: StallData) {
    super(scene, config.x, config.y);
    
    this.config = config;
    this.stallId = config.id;
    this.stallType = config.stallType;
    this.interactionRange = config.interactionRange;
    this.targetScene = config.targetScene;
    this.functionalityType = config.functionalityType;
    
    // Create sprite
    this.sprite = scene.add.sprite(0, 0, config.spriteKey);
    this.add(this.sprite);
    
    // Add to scene
    scene.add.existing(this);
    
    // Enable physics
    scene.physics.add.existing(this, true); // true = static body
    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(config.collisionBounds.width, config.collisionBounds.height);
    
    this.setDepth(3);
  }

  public showInteractionIcon(iconKey: string = 'interaction-icon'): void {
    if (this.interactionIcon) {
      return; // Already showing
    }
    
    this.interactionIcon = this.scene.add.sprite(0, -this.sprite.height / 2 - 10, iconKey);
    this.add(this.interactionIcon);
    
    // Animate icon (bobbing effect)
    this.scene.tweens.add({
      targets: this.interactionIcon,
      y: this.interactionIcon.y - 5,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  public hideInteractionIcon(): void {
    if (this.interactionIcon) {
      this.scene.tweens.killTweensOf(this.interactionIcon);
      this.interactionIcon.destroy();
      this.interactionIcon = undefined;
    }
  }

  public getData(): StallData {
    return this.config;
  }

  public isActive(): boolean {
    return this.config.isActive;
  }

  public getInteractionMessage(): string {
    return this.config.interactionMessage;
  }

  public interact(): void {
    if (!this.isActive()) {
      return;
    }

    if (this.functionalityType === 'scene-transition' && this.targetScene) {
      // Scene transition will be handled by the interaction system
      console.log(`Transitioning to scene: ${this.targetScene}`);
    } else if (this.functionalityType === 'minigame') {
      // Minigame trigger (not implemented in this phase)
      console.log('Minigame functionality not yet implemented');
    } else {
      // Default interaction (show message)
      console.log(this.getInteractionMessage());
    }
  }
}
