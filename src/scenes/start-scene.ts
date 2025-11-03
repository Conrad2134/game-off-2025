import Phaser from 'phaser';

export class StartScene extends Phaser.Scene {
  private startButton?: Phaser.GameObjects.Container;
  private titleText?: Phaser.GameObjects.Text;
  private buttonText?: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'start' });
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // Create pixelated ocean background
    const graphics = this.add.graphics();
    
    // Ocean gradient background - pixelated style
    const oceanColors = [
      0x0a4d68, // Deep ocean
      0x088395, // Mid ocean
      0x05bfdb, // Light ocean
      0x00ffca, // Foam/highlights
    ];

    // Create horizontal bands for pixelated ocean effect
    const bandHeight = 8;
    for (let y = 0; y < height; y += bandHeight) {
      const colorIndex = Math.floor((y / height) * oceanColors.length);
      const color = oceanColors[Math.min(colorIndex, oceanColors.length - 1)];
      graphics.fillStyle(color, 1);
      graphics.fillRect(0, y, width, bandHeight);
    }

    // Add some pixelated wave patterns
    graphics.fillStyle(0x05bfdb, 0.3);
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 4 + Math.random() * 8;
      graphics.fillRect(Math.floor(x / 4) * 4, Math.floor(y / 4) * 4, size, size);
    }

    // Game title with pixelated style
    this.titleText = this.add.text(width / 2, height * 0.3, 'SPIRIT OF THE WAYFINDER', {
      fontSize: '56px',
      fontFamily: 'monospace, "Courier New", Courier',
      color: '#ffffff',
      stroke: '#0a4d68',
      strokeThickness: 8,
      shadow: {
        offsetX: 4,
        offsetY: 4,
        color: '#000000',
        blur: 0,
        fill: true,
      },
    });
    this.titleText.setOrigin(0.5);

    // Subtitle
    const subtitleText = this.add.text(width / 2, height * 0.42, 'Journey beyond the reef to save your island', {
      fontSize: '24px',
      fontFamily: 'monospace, "Courier New", Courier',
      color: '#00ffca',
      shadow: {
        offsetX: 2,
        offsetY: 2,
        color: '#000000',
        blur: 0,
        fill: true,
      },
    });
    subtitleText.setOrigin(0.5);

    // Create pixelated start button
    this.createStartButton(width / 2, height * 0.60);
    
    // Create home island button
    this.createHomeIslandButton(width / 2, height * 0.73);
    
    // Create mini-game button (for testing ocean navigation)
    this.createMiniGameButton(width / 2, height * 0.86);

    // Add floating animation to title
    this.tweens.add({
      targets: this.titleText,
      y: this.titleText.y - 10,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Handle window resize
    this.scale.on('resize', this.handleResize, this);
  }

  private createStartButton(x: number, y: number): void {
    const buttonWidth = 200;
    const buttonHeight = 60;
    const padding = 4;

    // Create button container
    this.startButton = this.add.container(x, y);

    // Button background (pixelated style)
    const buttonBg = this.add.graphics();
    
    // Outer border (dark)
    buttonBg.fillStyle(0x0a4d68, 1);
    buttonBg.fillRect(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight);
    
    // Inner fill (lighter)
    buttonBg.fillStyle(0x088395, 1);
    buttonBg.fillRect(
      -buttonWidth / 2 + padding,
      -buttonHeight / 2 + padding,
      buttonWidth - padding * 2,
      buttonHeight - padding * 2
    );

    // Highlight effect (top-left)
    buttonBg.fillStyle(0x05bfdb, 1);
    buttonBg.fillRect(-buttonWidth / 2 + padding, -buttonHeight / 2 + padding, buttonWidth - padding * 2, padding);
    buttonBg.fillRect(-buttonWidth / 2 + padding, -buttonHeight / 2 + padding, padding, buttonHeight - padding * 2);

    // Shadow effect (bottom-right)
    buttonBg.fillStyle(0x063a4f, 1);
    buttonBg.fillRect(-buttonWidth / 2 + padding, buttonHeight / 2 - padding * 2, buttonWidth - padding * 2, padding);
    buttonBg.fillRect(buttonWidth / 2 - padding * 2, -buttonHeight / 2 + padding, padding, buttonHeight - padding * 2);

    // Button text
    this.buttonText = this.add.text(0, 0, 'START', {
      fontSize: '32px',
      fontFamily: 'monospace, "Courier New", Courier',
      color: '#ffffff',
      shadow: {
        offsetX: 2,
        offsetY: 2,
        color: '#000000',
        blur: 0,
        fill: true,
      },
    });
    this.buttonText.setOrigin(0.5);

    // Add elements to container
    this.startButton.add([buttonBg, this.buttonText]);

    // Make button interactive
    const hitArea = new Phaser.Geom.Rectangle(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight);
    this.startButton.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);

    // Button hover effects
    this.startButton.on('pointerover', () => {
      this.buttonText!.setColor('#00ffca');
      this.game.canvas.style.cursor = 'pointer';
    });

    this.startButton.on('pointerout', () => {
      this.buttonText!.setColor('#ffffff');
      this.game.canvas.style.cursor = 'default';
    });

    this.startButton.on('pointerdown', () => {
      this.startGame();
    });
  }

  private startGame(): void {
    // Transition to ocean scene
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('ocean');
    });
  }

  private createHomeIslandButton(x: number, y: number): void {
    const buttonWidth = 200;
    const buttonHeight = 50;
    const padding = 4;

    // Create button container
    const homeIslandButton = this.add.container(x, y);

    // Button background
    const buttonBg = this.add.graphics();
    buttonBg.fillStyle(0xFF9800, 1);
    buttonBg.fillRect(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight);
    
    buttonBg.fillStyle(0xFFB74D, 1);
    buttonBg.fillRect(
      -buttonWidth / 2 + padding,
      -buttonHeight / 2 + padding,
      buttonWidth - padding * 2,
      buttonHeight - padding * 2
    );

    // Button text
    const buttonText = this.add.text(0, 0, 'HOME ISLAND', {
      fontSize: '24px',
      fontFamily: 'monospace, "Courier New", Courier',
      color: '#ffffff',
      shadow: {
        offsetX: 2,
        offsetY: 2,
        color: '#000000',
        blur: 0,
        fill: true,
      },
    });
    buttonText.setOrigin(0.5);

    homeIslandButton.add([buttonBg, buttonText]);

    // Make button interactive
    const hitArea = new Phaser.Geom.Rectangle(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight);
    homeIslandButton.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);

    homeIslandButton.on('pointerover', () => {
      buttonText.setColor('#FFEB3B');
      this.game.canvas.style.cursor = 'pointer';
    });

    homeIslandButton.on('pointerout', () => {
      buttonText.setColor('#ffffff');
      this.game.canvas.style.cursor = 'default';
    });

    homeIslandButton.on('pointerdown', () => {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('home-island');
      });
    });
  }

  private createMiniGameButton(x: number, y: number): void {
    const buttonWidth = 200;
    const buttonHeight = 50;
    const padding = 4;

    // Create button container
    const miniGameButton = this.add.container(x, y);

    // Button background
    const buttonBg = this.add.graphics();
    buttonBg.fillStyle(0x4CAF50, 1);
    buttonBg.fillRect(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight);
    
    buttonBg.fillStyle(0x66BB6A, 1);
    buttonBg.fillRect(
      -buttonWidth / 2 + padding,
      -buttonHeight / 2 + padding,
      buttonWidth - padding * 2,
      buttonHeight - padding * 2
    );

    // Button text
    const buttonText = this.add.text(0, 0, 'MINI-GAME', {
      fontSize: '24px',
      fontFamily: 'monospace, "Courier New", Courier',
      color: '#ffffff',
      shadow: {
        offsetX: 2,
        offsetY: 2,
        color: '#000000',
        blur: 0,
        fill: true,
      },
    });
    buttonText.setOrigin(0.5);

    miniGameButton.add([buttonBg, buttonText]);

    // Make button interactive
    const hitArea = new Phaser.Geom.Rectangle(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight);
    miniGameButton.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);

    miniGameButton.on('pointerover', () => {
      buttonText.setColor('#FFEB3B');
      this.game.canvas.style.cursor = 'pointer';
    });

    miniGameButton.on('pointerout', () => {
      buttonText.setColor('#ffffff');
      this.game.canvas.style.cursor = 'default';
    });

    miniGameButton.on('pointerdown', () => {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('ocean');
      });
    });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const { width, height } = gameSize;
    
    if (this.titleText) {
      this.titleText.setPosition(width / 2, height * 0.3);
    }
    
    if (this.startButton) {
      this.startButton.setPosition(width / 2, height * 0.65);
    }
  }
}
