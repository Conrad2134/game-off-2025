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
