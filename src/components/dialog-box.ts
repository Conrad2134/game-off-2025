/**
 * DialogBox component
 * Displays NPC dialogues and messages
 */

import Phaser from 'phaser';

export interface DialogBoxConfig {
  scene: Phaser.Scene;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  padding?: number;
  textStyle?: Phaser.Types.GameObjects.Text.TextStyle;
}

export class DialogBox extends Phaser.GameObjects.Container {
  private background: Phaser.GameObjects.Graphics;
  private nameText: Phaser.GameObjects.Text;
  private messageText: Phaser.GameObjects.Text;
  private continueIndicator: Phaser.GameObjects.Text;
  private exitHintText: Phaser.GameObjects.Text;
  private boxWidth: number;
  private boxHeight: number;
  private padding: number;
  private currentMessages: string[] = [];
  private currentMessageIndex: number = 0;
  private isVisible: boolean = false;

  constructor(config: DialogBoxConfig) {
    const x = config.x || 0;
    const y = config.y || 0;
    super(config.scene, x, y);
    
    this.boxWidth = config.width || 600;
    this.boxHeight = config.height || 150;
    this.padding = config.padding || 20;
    
    // Create background
    this.background = config.scene.add.graphics();
    this.drawBackground();
    this.add(this.background);
    
    // Create name text (speaker name)
    const nameStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontSize: '20px',
      fontFamily: 'monospace, "Courier New", Courier',
      color: '#FFD700',
      fontStyle: 'bold'
    };
    this.nameText = config.scene.add.text(
      -this.boxWidth / 2 + this.padding,
      -this.boxHeight / 2 + this.padding,
      '',
      nameStyle
    );
    this.add(this.nameText);
    
    // Create message text
    const messageStyle: Phaser.Types.GameObjects.Text.TextStyle = config.textStyle || {
      fontSize: '16px',
      fontFamily: 'monospace, "Courier New", Courier',
      color: '#ffffff',
      wordWrap: { width: this.boxWidth - this.padding * 2 }
    };
    this.messageText = config.scene.add.text(
      -this.boxWidth / 2 + this.padding,
      -this.boxHeight / 2 + this.padding + 30,
      '',
      messageStyle
    );
    this.add(this.messageText);
    
    // Create continue indicator
    this.continueIndicator = config.scene.add.text(
      this.boxWidth / 2 - this.padding - 10,
      this.boxHeight / 2 - this.padding - 5,
      '▼',
      {
        fontSize: '16px',
        color: '#FFD700'
      }
    );
    this.continueIndicator.setOrigin(1, 1);
    this.add(this.continueIndicator);
    
    // Add blinking animation to continue indicator
    config.scene.tweens.add({
      targets: this.continueIndicator,
      alpha: 0.3,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Create exit hint text
    this.exitHintText = config.scene.add.text(
      -this.boxWidth / 2 + this.padding,
      this.boxHeight / 2 - this.padding - 5,
      'Press Enter to exit...',
      {
        fontSize: '12px',
        fontFamily: 'monospace, "Courier New", Courier',
        color: '#888888'
      }
    );
    this.exitHintText.setOrigin(0, 1);
    this.add(this.exitHintText);
    
    // Add to scene
    config.scene.add.existing(this);
    
    // Start hidden
    this.setVisible(false);
    this.setDepth(100);
    
    // Setup input
    this.setupInput();
  }

  private drawBackground(): void {
    this.background.clear();
    
    // Outer border (dark)
    this.background.fillStyle(0x000000, 0.9);
    this.background.fillRect(
      -this.boxWidth / 2,
      -this.boxHeight / 2,
      this.boxWidth,
      this.boxHeight
    );
    
    // Inner border (lighter)
    const borderSize = 4;
    this.background.fillStyle(0x1a1a1a, 1);
    this.background.fillRect(
      -this.boxWidth / 2 + borderSize,
      -this.boxHeight / 2 + borderSize,
      this.boxWidth - borderSize * 2,
      this.boxHeight - borderSize * 2
    );
    
    // Highlight border (top-left)
    this.background.lineStyle(2, 0x4a4a4a, 1);
    this.background.strokeRect(
      -this.boxWidth / 2 + borderSize / 2,
      -this.boxHeight / 2 + borderSize / 2,
      this.boxWidth - borderSize,
      this.boxHeight - borderSize
    );
  }

  private setupInput(): void {
    if (this.scene.input.keyboard) {
      // Space or Enter key to advance dialogue
      this.scene.input.keyboard.on('keydown-SPACE', () => {
        if (this.isVisible) {
          this.advanceDialogue();
        }
      });
      
      this.scene.input.keyboard.on('keydown-ENTER', () => {
        if (this.isVisible) {
          this.advanceDialogue();
        }
      });
    }
  }

  public showDialogue(speakerName: string, messages: string | string[]): void {
    this.currentMessages = Array.isArray(messages) ? messages : [messages];
    this.currentMessageIndex = 0;
    this.isVisible = true;
    
    this.nameText.setText(speakerName);
    this.displayCurrentMessage();
    
    this.setVisible(true);
    this.setAlpha(0);
    
    // Fade in animation
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration: 200,
      ease: 'Power2'
    });
  }

  private displayCurrentMessage(): void {
    if (this.currentMessageIndex < this.currentMessages.length) {
      const message = this.currentMessages[this.currentMessageIndex];
      this.messageText.setText(message);
      
      // Show/hide continue indicator based on whether there are more messages
      const hasMore = this.currentMessageIndex < this.currentMessages.length - 1;
      this.continueIndicator.setVisible(hasMore || this.currentMessages.length > 1);
      
      // Show exit hint on last message
      this.exitHintText.setVisible(!hasMore);
    }
  }

  private advanceDialogue(): void {
    this.currentMessageIndex++;
    
    if (this.currentMessageIndex < this.currentMessages.length) {
      this.displayCurrentMessage();
    } else {
      this.hide();
    }
  }

  public advance(): void {
    if (this.isVisible) {
      this.advanceDialogue();
    }
  }

  public hide(): void {
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 200,
      ease: 'Power2',
      onComplete: () => {
        this.setVisible(false);
        this.isVisible = false;
        this.currentMessages = [];
        this.currentMessageIndex = 0;
      }
    });
  }

  public isShowing(): boolean {
    return this.isVisible;
  }

  public setPosition(x: number, y: number): this {
    super.setPosition(x, y);
    return this;
  }
}
