// Type definitions for game entities and configuration

export interface SpriteDefinition {
  path: string;
  width?: number;
  height?: number;
  frames?: number;
}

export interface SpriteAssets {
  [key: string]: SpriteDefinition;
}

export interface AudioDefinition {
  path: string;
  volume?: number;
  loop?: boolean;
}

export interface AudioAssets {
  [key: string]: AudioDefinition;
}

export interface AssetManifest {
  sprites: SpriteAssets;
  audio?: AudioAssets;
}

export interface GameBounds {
  width: number;
  height: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
}

// Ocean Navigation Mini-Game Types
declare namespace OceanNavigation {
  interface Session {
    startTime: number;
    elapsedTime: number;
    targetDuration: number;
    distanceTraveled: number;
    scrollSpeed: number;
    shellsCollected: number;
    damagesTaken: number;
    woodCollected: number;
    status: 'in-progress' | 'success' | 'failure';
    completionReason?: 'destination-reached' | 'raft-destroyed' | 'abandoned';
  }

  interface RaftState {
    x: number;
    y: number;
    velocityY: number;
    health: number;
    maxHealth: number;
    isInvulnerable: boolean;
    invulnerabilityTimer: number;
    collisionBounds: {
      width: number;
      height: number;
      offsetX: number;
      offsetY: number;
    };
    isVisible: boolean;
    isDamaged: boolean;
  }

  type HazardType = 'rock' | 'wave' | 'storm';
  type CollectibleType = 'seashell' | 'wood';

  interface Hazard {
    id: string;
    type: HazardType;
    x: number;
    y: number;
    velocityX: number;
    collisionShape: 'circle' | 'rectangle';
    collisionRadius?: number;
    collisionBounds?: { width: number; height: number };
    damage: number;
    isActive: boolean;
    hasCollided: boolean;
    spriteKey: string;
    scale: number;
  }

  interface Collectible {
    id: string;
    type: CollectibleType;
    x: number;
    y: number;
    velocityX: number;
    collectionRadius: number;
    isCollected: boolean;
    isActive: boolean;
    spriteKey: string;
    scale: number;
    bobSpeed: number;
    bobAmplitude: number;
  }

  interface DifficultyParams {
    progress: number;
    distanceTraveled: number;
    spawnRate: number;
    hazardRatio: number;
    scrollSpeedMultiplier: number;
    availableHazards: HazardType[];
    availableCollectibles: CollectibleType[];
  }

  interface ShellCollection {
    totalShells: number;
    lastUpdated: number;
    sessionsCompleted: number;
    history?: Array<{
      sessionId: string;
      shellsEarned: number;
      completedAt: number;
    }>;
  }
}
