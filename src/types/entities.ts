/**
 * Home Island entity type definitions
 */

export interface Position {
  x: number;
  y: number;
}

export interface Bounds {
  width: number;
  height: number;
}

export interface CollisionBounds extends Bounds {}

export interface WanderBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface WalkableBounds extends WanderBounds {}

export interface SpawnPoint extends Position {
  name?: string;
}

export interface TerrainConfig {
  width: number;
  height: number;
  tileSize: number;
}

export interface BaseNPC {
  id: string;
  npcType: string;
  x: number;
  y: number;
  spriteKey: string;
  interactionRange: number;
  collisionBounds: CollisionBounds;
  isInteractable: boolean;
}

export interface StationaryNPC extends BaseNPC {
  facingDirection: 'up' | 'down' | 'left' | 'right';
}

export interface WanderingNPC extends BaseNPC {
  speed: number;
  wanderInterval: number;
  wanderBounds: WanderBounds;
}

export interface Stall {
  id: string;
  stallType: string;
  x: number;
  y: number;
  spriteKey: string;
  interactionRange: number;
  interactionMessage: string;
  collisionBounds: CollisionBounds;
  isActive: boolean;
  functionalityType: 'scene-transition' | 'minigame' | null;
  targetScene?: string;
}

export interface HomeIslandData {
  terrain: TerrainConfig;
  walkableBounds: WalkableBounds;
  spawnPoints: {
    default: Position;
    dock: Position;
    [key: string]: Position;
  };
  stationaryNPCs: StationaryNPC[];
  wanderingNPCs: WanderingNPC[];
  stalls: Stall[];
}

export interface EntitiesData {
  homeIsland: HomeIslandData;
}
