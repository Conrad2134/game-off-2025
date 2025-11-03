/**
 * Utility functions for distance calculations
 */

import type { Position } from '../types/entities';

/**
 * Calculate Euclidean distance between two points
 * @param pos1 First position
 * @param pos2 Second position
 * @returns Distance between the two points
 */
export function calculateDistance(pos1: Position, pos2: Position): number {
  const dx = pos2.x - pos1.x;
  const dy = pos2.y - pos1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Check if two positions are within a certain range
 * @param pos1 First position
 * @param pos2 Second position
 * @param range Maximum distance
 * @returns True if positions are within range
 */
export function isWithinRange(pos1: Position, pos2: Position, range: number): boolean {
  return calculateDistance(pos1, pos2) <= range;
}

/**
 * Calculate Manhattan distance (grid-based distance) between two points
 * @param pos1 First position
 * @param pos2 Second position
 * @returns Manhattan distance
 */
export function calculateManhattanDistance(pos1: Position, pos2: Position): number {
  return Math.abs(pos2.x - pos1.x) + Math.abs(pos2.y - pos1.y);
}

/**
 * Get the direction vector from one position to another
 * @param from Starting position
 * @param to Target position
 * @returns Normalized direction vector
 */
export function getDirection(from: Position, to: Position): Position {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  if (distance === 0) {
    return { x: 0, y: 0 };
  }
  
  return {
    x: dx / distance,
    y: dy / distance
  };
}

/**
 * Clamp a value between min and max
 * @param value Value to clamp
 * @param min Minimum value
 * @param max Maximum value
 * @returns Clamped value
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
