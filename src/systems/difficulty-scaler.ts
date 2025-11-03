/**
 * Calculates difficulty parameters based on session progress
 */

export interface DifficultyConfig {
  spawnRate: {
    start: number;
    end: number;
    exponent: number;
  };
  hazardRatio: {
    start: number;
    end: number;
    exponent: number;
  };
  speedMultiplier: {
    start: number;
    end: number;
    exponent: number;
  };
  milestones: Array<{
    progress: number;
    unlocks: string[];
  }>;
}

export interface DifficultyParams {
  progress: number;
  distanceTraveled: number;
  spawnRate: number;
  hazardRatio: number;
  scrollSpeedMultiplier: number;
  availableHazards: ('rock' | 'wave' | 'storm')[];
  availableCollectibles: ('seashell' | 'wood')[];
}

export class DifficultyScaler {
  private config: DifficultyConfig;
  private targetDuration: number;

  constructor(config: DifficultyConfig, targetDuration: number, _scrollSpeed: number) {
    this.config = config;
    this.targetDuration = targetDuration;
  }

  /**
   * Calculate difficulty parameters based on elapsed time or distance
   */
  calculate(elapsedTime: number, distanceTraveled: number): DifficultyParams {
    // Progress from 0.0 to 1.0 based on target duration
    const progress = Math.min(elapsedTime / this.targetDuration, 1.0);

    // Spawn rate with exponential curve
    const spawnRate = this.config.spawnRate.start + 
      (this.config.spawnRate.end - this.config.spawnRate.start) * 
      Math.pow(progress, this.config.spawnRate.exponent);

    // Hazard ratio with linear or exponential curve
    const hazardRatio = this.config.hazardRatio.start + 
      (this.config.hazardRatio.end - this.config.hazardRatio.start) * 
      Math.pow(progress, this.config.hazardRatio.exponent);

    // Speed multiplier with linear or exponential curve
    const scrollSpeedMultiplier = this.config.speedMultiplier.start + 
      (this.config.speedMultiplier.end - this.config.speedMultiplier.start) * 
      Math.pow(progress, this.config.speedMultiplier.exponent);

    // Determine available types based on milestones
    const { availableHazards, availableCollectibles } = this.getAvailableTypes(progress);

    return {
      progress,
      distanceTraveled,
      spawnRate,
      hazardRatio,
      scrollSpeedMultiplier,
      availableHazards,
      availableCollectibles
    };
  }

  /**
   * Determine which hazard and collectible types are unlocked at current progress
   */
  private getAvailableTypes(progress: number): {
    availableHazards: ('rock' | 'wave' | 'storm')[];
    availableCollectibles: ('seashell' | 'wood')[];
  } {
    const hazards: ('rock' | 'wave' | 'storm')[] = [];
    const collectibles: ('seashell' | 'wood')[] = [];

    // Check all milestones up to current progress
    for (const milestone of this.config.milestones) {
      if (progress >= milestone.progress) {
        for (const unlock of milestone.unlocks) {
          if (unlock === 'rock' || unlock === 'wave' || unlock === 'storm') {
            if (!hazards.includes(unlock)) {
              hazards.push(unlock);
            }
          } else if (unlock === 'seashell' || unlock === 'wood') {
            if (!collectibles.includes(unlock)) {
              collectibles.push(unlock);
            }
          }
        }
      }
    }

    return {
      availableHazards: hazards,
      availableCollectibles: collectibles
    };
  }

  /**
   * Get statistics about current difficulty
   */
  getStats(params: DifficultyParams): string {
    return `Progress: ${(params.progress * 100).toFixed(0)}% | ` +
           `Spawn: ${params.spawnRate.toFixed(1)}/s | ` +
           `Hazard: ${(params.hazardRatio * 100).toFixed(0)}% | ` +
           `Speed: ${params.scrollSpeedMultiplier.toFixed(2)}x`;
  }
}
