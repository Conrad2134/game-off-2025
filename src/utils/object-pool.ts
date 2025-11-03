import Phaser from 'phaser';

/**
 * Generic object pooling utility for performance optimization
 * Note: Phaser Groups already provide pooling, but this can be used for custom objects
 */

export class ObjectPool<T> {
  private pool: T[] = [];
  private createFn: () => T;
  private resetFn: (obj: T) => void;
  private maxSize: number;

  constructor(
    createFn: () => T,
    resetFn: (obj: T) => void,
    initialSize: number = 10,
    maxSize: number = 50
  ) {
    this.createFn = createFn;
    this.resetFn = resetFn;
    this.maxSize = maxSize;

    // Pre-populate pool
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.createFn());
    }
  }

  /**
   * Get an object from the pool, creating new if pool is empty
   */
  get(): T | null {
    if (this.pool.length > 0) {
      const obj = this.pool.pop()!;
      return obj;
    }

    // Pool exhausted - create new if under max size
    if (this.getActiveCount() < this.maxSize) {
      console.warn(`Object pool exhausted, creating new object`);
      return this.createFn();
    }

    console.error(`Object pool max size (${this.maxSize}) reached`);
    return null;
  }

  /**
   * Return an object to the pool
   */
  release(obj: T): void {
    if (this.pool.length < this.maxSize) {
      this.resetFn(obj);
      this.pool.push(obj);
    }
  }

  /**
   * Get number of objects available in pool
   */
  getAvailableCount(): number {
    return this.pool.length;
  }

  /**
   * Get number of active objects (not in pool)
   */
  getActiveCount(): number {
    return this.maxSize - this.pool.length;
  }

  /**
   * Clear all objects from pool
   */
  clear(): void {
    this.pool = [];
  }

  /**
   * Get pool statistics
   */
  getStats() {
    return {
      available: this.getAvailableCount(),
      active: this.getActiveCount(),
      maxSize: this.maxSize,
      utilization: (this.getActiveCount() / this.maxSize) * 100
    };
  }
}

/**
 * Helper to create object pools for Phaser Game Objects
 * Note: For most use cases, use Phaser.Physics.Arcade.Group which has built-in pooling
 */
export function createGameObjectPool<T extends Phaser.GameObjects.GameObject>(
  _scene: Phaser.Scene,
  createFn: () => T,
  initialSize: number = 10,
  maxSize: number = 50
): ObjectPool<T> {
  return new ObjectPool<T>(
    createFn,
    (obj) => {
      // Reset game object
      if ('setActive' in obj) {
        (obj as any).setActive(false);
      }
      if ('setVisible' in obj) {
        (obj as any).setVisible(false);
      }
      // Disable physics if present
      if ('body' in obj && obj.body) {
        (obj.body as Phaser.Physics.Arcade.Body).enable = false;
      }
    },
    initialSize,
    maxSize
  );
}
