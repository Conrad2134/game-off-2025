import Phaser from 'phaser';
import { StartScene } from './scenes/start-scene';
import { OceanScene } from './scenes/ocean-scene';
import { HomeIslandScene } from './scenes/home-island-scene';

// Game configuration constants
const GAME_WIDTH = 1024;
const GAME_HEIGHT = 768;
const TARGET_FPS = 60;

// Phaser game configuration
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'game-container',
  backgroundColor: '#000000',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  fps: {
    target: TARGET_FPS,
    forceSetTimeOut: false,
  },
  scene: [StartScene, OceanScene, HomeIslandScene],
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  render: {
    antialias: false,
    pixelArt: true,
  },
};

// Initialize game
const game = new Phaser.Game(config);

// Export for debugging
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(window as any).game = game;
