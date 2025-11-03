/**
 * StationaryNPC entity
 * Represents NPCs that stay in one place and can be interacted with
 */

import Phaser from 'phaser';
import type { StationaryNPC as StationaryNPCData } from '../types/entities';

export class StationaryNPC extends Phaser.GameObjects.Container {
  private sprite: Phaser.GameObjects.Sprite;
  private interactionIcon?: Phaser.GameObjects.Sprite;
  private config: StationaryNPCData;
  public readonly interactionRange: number;
  public readonly npcType: string;
  public readonly npcId: string;

  constructor(scene: Phaser.Scene, config: StationaryNPCData) {
    super(scene, config.x, config.y);
    
    this.config = config;
    this.npcId = config.id;
    this.npcType = config.npcType;
    this.interactionRange = config.interactionRange;
    
    // Create sprite
    this.sprite = scene.add.sprite(0, 0, config.spriteKey);
    this.add(this.sprite);
    
    // Set facing direction
    this.setFacingDirection(config.facingDirection);
    
    // Add to scene
    scene.add.existing(this);
    
    // Enable physics
    scene.physics.add.existing(this, true); // true = static body
    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(config.collisionBounds.width, config.collisionBounds.height);
    
    this.setDepth(5);
  }

  private setFacingDirection(direction: 'up' | 'down' | 'left' | 'right'): void {
    switch (direction) {
      case 'left':
        this.sprite.setFlipX(true);
        break;
      case 'right':
        this.sprite.setFlipX(false);
        break;
      // For up/down, we might add rotation or different sprite frames in the future
      case 'up':
      case 'down':
        break;
    }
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

  public getData(): StationaryNPCData {
    return this.config;
  }

  public isInteractable(): boolean {
    return this.config.isInteractable;
  }
}
