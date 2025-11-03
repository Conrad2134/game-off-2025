import Phaser from 'phaser';
import { Rock } from '../entities/rock';
import { Wave } from '../entities/wave';
import { Storm } from '../entities/storm';
import { Seashell } from '../entities/seashell';
import { Wood } from '../entities/wood';
import type { DifficultyParams } from './difficulty-scaler';

interface SpawnConfig {
  chunkWidth: number;
  minSpacing: number;
  maxActiveObjects: number;
  cellSize: number;
  cooldowns: Record<string, number>;
  objects: Record<string, any>;
}

export class ProceduralSpawner {
  private scene: Phaser.Scene;
  private config: SpawnConfig;
  
  // Physics groups
  private rocks: Phaser.Physics.Arcade.Group;
  private waves: Phaser.Physics.Arcade.Group;
  private storms: Phaser.Physics.Arcade.Group;
  private seashells: Phaser.Physics.Arcade.Group;
  private wood: Phaser.Physics.Arcade.Group;
  
  // Spawning state
  private nextChunkX: number = 0;
  private lastSpawnTimes: Map<string, number> = new Map();
  private spatialGrid: Map<string, Phaser.GameObjects.GameObject[]> = new Map();
  
  constructor(scene: Phaser.Scene, config: SpawnConfig) {
    this.scene = scene;
    this.config = config;
    
    // Initialize physics groups
    this.rocks = scene.physics.add.group({
      classType: Rock,
      maxSize: 15,
      runChildUpdate: true
    });
    
    this.waves = scene.physics.add.group({
      classType: Wave,
      maxSize: 10,
      runChildUpdate: true
    });
    
    this.storms = scene.physics.add.group({
      classType: Storm,
      maxSize: 5,
      runChildUpdate: true
    });
    
    this.seashells = scene.physics.add.group({
      classType: Seashell,
      maxSize: 20,
      runChildUpdate: true
    });
    
    this.wood = scene.physics.add.group({
      classType: Wood,
      maxSize: 10,
      runChildUpdate: true
    });
    
    // Initialize first chunk position at 0
    // Objects will spawn starting from the right edge of the screen
    this.nextChunkX = 0;
  }

  update(scrollX: number, _delta: number, difficulty: DifficultyParams): void {
    // scrollX represents the distance traveled, which we use to position chunks
    // The viewport effectively starts at x=0 and objects scroll left toward negative x
    
    // Check if we need to spawn next chunk
    // When scrollX reaches nextChunkX, spawn the chunk ahead of the visible area
    if (scrollX >= this.nextChunkX - this.scene.cameras.main.width) {
      const spawnX = this.nextChunkX + this.scene.cameras.main.width;
      this.spawnChunk(spawnX, difficulty);
      this.nextChunkX += this.config.chunkWidth;
    }
    
    // Despawn off-screen objects (objects that have scrolled past the left edge)
    this.despawnOffscreen();
  }

  spawnChunk(chunkX: number, difficulty: DifficultyParams): void {
    const objectCount = 2 + Math.floor(difficulty.spawnRate * 3);
    const viewportHeight = this.scene.cameras.main.height;
    
    // Define lanes for safety
    const lanes = [
      { minY: 100, maxY: viewportHeight * 0.4 },
      { minY: viewportHeight * 0.4, maxY: viewportHeight * 0.7 },
      { minY: viewportHeight * 0.7, maxY: viewportHeight - 100 }
    ];
    
    for (let i = 0; i < objectCount; i++) {
      const isHazard = Math.random() < difficulty.hazardRatio;
      
      // Select type
      let type: string;
      if (isHazard) {
        const types = difficulty.availableHazards;
        type = types[Math.floor(Math.random() * types.length)];
      } else {
        const types = difficulty.availableCollectibles;
        type = types[Math.floor(Math.random() * types.length)];
      }
      
      // Try to find valid position (max 10 attempts)
      for (let attempt = 0; attempt < 10; attempt++) {
        const x = chunkX + Math.random() * this.config.chunkWidth;
        const lane = lanes[Math.floor(Math.random() * lanes.length)];
        const y = lane.minY + Math.random() * (lane.maxY - lane.minY);
        
        if (this.canSpawnAt(x, y, type)) {
          this.spawnObject(type, x, y, difficulty);
          break;
        }
      }
    }
  }

  canSpawnAt(x: number, y: number, type: string): boolean {
    // Check cooldown
    const lastSpawn = this.lastSpawnTimes.get(type) || 0;
    const cooldown = this.config.cooldowns?.[type] || 1000;
    if (Date.now() - lastSpawn < cooldown) {
      return false;
    }
    
    // Check spacing using spatial grid
    const cellX = Math.floor(x / this.config.cellSize);
    const cellY = Math.floor(y / this.config.cellSize);
    
    // Check 3x3 surrounding cells
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const key = `${cellX + dx},${cellY + dy}`;
        const objectsInCell = this.spatialGrid.get(key) || [];
        
        for (const obj of objectsInCell) {
          const objPos = (obj as any);
          if (objPos.x && objPos.y) {
            const dist = Phaser.Math.Distance.Between(x, y, objPos.x, objPos.y);
            if (dist < this.config.minSpacing) {
              return false;
            }
          }
        }
      }
    }
    
    // Check bounds
    const margin = 100;
    if (y < margin || y > this.scene.cameras.main.height - margin) {
      return false;
    }
    
    return true;
  }

  spawnObject(type: string, x: number, y: number, difficulty: DifficultyParams): void {
    const scrollSpeed = 100 * difficulty.scrollSpeedMultiplier;
    let obj: any = null;
    
    switch (type) {
      case 'rock':
        obj = this.rocks.get(x, y, 'rock') as Rock;
        if (obj) {
          obj.spawn(x, y, scrollSpeed);
          // Ensure only horizontal movement
          if (obj.body) {
            (obj.body as Phaser.Physics.Arcade.Body).setVelocity(-scrollSpeed, 0);
          }
        }
        break;
        
      case 'wave':
        obj = this.waves.get(x, y, 'wave') as Wave;
        if (obj) {
          obj.spawn(x, y, scrollSpeed);
          // Ensure only horizontal movement
          if (obj.body) {
            (obj.body as Phaser.Physics.Arcade.Body).setVelocity(-scrollSpeed, 0);
          }
        }
        break;
        
      case 'storm':
        obj = this.storms.get(x, y, 'storm') as Storm;
        if (obj) {
          obj.spawn(x, y, scrollSpeed);
          // Ensure only horizontal movement
          if (obj.body) {
            (obj.body as Phaser.Physics.Arcade.Body).setVelocity(-scrollSpeed, 0);
          }
        }
        break;
        
      case 'seashell':
        obj = this.seashells.get(x, y, 'seashell') as Seashell;
        if (obj) {
          obj.spawn(x, y, scrollSpeed);
          // Ensure only horizontal movement
          if (obj.body) {
            (obj.body as Phaser.Physics.Arcade.Body).setVelocity(-scrollSpeed, 0);
          }
        }
        break;
        
      case 'wood':
        obj = this.wood.get(x, y, 'wood') as Wood;
        if (obj) {
          obj.spawn(x, y, scrollSpeed);
          // Ensure only horizontal movement
          if (obj.body) {
            (obj.body as Phaser.Physics.Arcade.Body).setVelocity(-scrollSpeed, 0);
          }
        }
        break;
    }
    
    if (obj) {
      // Add to spatial grid
      const cellX = Math.floor(x / this.config.cellSize);
      const cellY = Math.floor(y / this.config.cellSize);
      const key = `${cellX},${cellY}`;
      
      if (!this.spatialGrid.has(key)) {
        this.spatialGrid.set(key, []);
      }
      this.spatialGrid.get(key)!.push(obj);
      
      // Update cooldown
      this.lastSpawnTimes.set(type, Date.now());
    }
  }

  despawnOffscreen(): void {
    // Objects scroll left with negative velocity, so check if they've gone off the left edge
    const leftEdge = -100;
    
    // Check all groups
    [this.rocks, this.waves, this.storms, this.seashells, this.wood].forEach(group => {
      group.children.entries.forEach((obj: any) => {
        if (obj.active && obj.x < leftEdge) {
          // Remove from spatial grid
          const cellX = Math.floor(obj.x / this.config.cellSize);
          const cellY = Math.floor(obj.y / this.config.cellSize);
          const key = `${cellX},${cellY}`;
          const cell = this.spatialGrid.get(key);
          if (cell) {
            const index = cell.indexOf(obj);
            if (index > -1) {
              cell.splice(index, 1);
            }
          }
          
          // Despawn object
          if (obj.despawn) {
            obj.despawn();
          }
        }
      });
    });
  }

  getGroups() {
    return {
      rocks: this.rocks,
      waves: this.waves,
      storms: this.storms,
      seashells: this.seashells,
      wood: this.wood
    };
  }

  reset(): void {
    // Clear all groups
    this.rocks.clear(true, true);
    this.waves.clear(true, true);
    this.storms.clear(true, true);
    this.seashells.clear(true, true);
    this.wood.clear(true, true);
    
    // Reset state
    this.nextChunkX = 0;
    this.lastSpawnTimes.clear();
    this.spatialGrid.clear();
  }
}
