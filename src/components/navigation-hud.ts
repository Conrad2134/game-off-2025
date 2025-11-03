import Phaser from 'phaser';

/**
 * HUD component for displaying ocean navigation progress
 */
export class NavigationHUD {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  
  // Text elements
  private healthText: Phaser.GameObjects.Text;
  private shellText: Phaser.GameObjects.Text;
  
  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    
    // Create container for all HUD elements
    this.container = scene.add.container(0, 0);
    this.container.setScrollFactor(0);
    this.container.setDepth(1000);
    
    // Health display (top left)
    const healthBg = scene.add.rectangle(10, 10, 120, 40, 0x000000, 0.5);
    healthBg.setOrigin(0, 0);
    this.healthText = scene.add.text(20, 20, '❤️ 3/3', {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold'
    });
    this.healthText.setOrigin(0, 0);
    
    // Shell counter (top left, below health)
    const shellBg = scene.add.rectangle(10, 60, 120, 40, 0x000000, 0.5);
    shellBg.setOrigin(0, 0);
    this.shellText = scene.add.text(20, 70, '🐚 0', {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold'
    });
    this.shellText.setOrigin(0, 0);
    
    // Add all elements to container
    this.container.add([
      healthBg, this.healthText,
      shellBg, this.shellText
    ]);
  }

  /**
   * Update HUD with current session state
   */
  update(
    health: number,
    maxHealth: number,
    shells: number
  ): void {
    // Update health display
    const hearts = '❤️'.repeat(health) + '🖤'.repeat(maxHealth - health);
    this.healthText.setText(`${hearts}`);
    
    // Update shell counter
    this.shellText.setText(`🐚 ${shells}`);
  }

  /**
   * Show damage feedback animation
   */
  flashDamage(): void {
    this.healthText.setTint(0xff0000);
    this.scene.time.delayedCall(200, () => {
      this.healthText.clearTint();
    });
  }

  /**
   * Show heal feedback animation
   */
  flashHeal(): void {
    this.healthText.setTint(0x00ff00);
    this.scene.time.delayedCall(200, () => {
      this.healthText.clearTint();
    });
  }

  /**
   * Show shell collection animation
   */
  flashShell(): void {
    this.shellText.setTint(0xFFD700);
    this.scene.tweens.add({
      targets: this.shellText,
      scale: 1.3,
      duration: 100,
      yoyo: true,
      onComplete: () => {
        this.shellText.clearTint();
      }
    });
  }

  /**
   * Hide HUD
   */
  hide(): void {
    this.container.setVisible(false);
  }

  /**
   * Show HUD
   */
  show(): void {
    this.container.setVisible(true);
  }

  /**
   * Destroy HUD
   */
  destroy(): void {
    this.container.destroy();
  }
}
