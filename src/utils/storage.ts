/**
 * LocalStorage wrapper for persisting shell collection data
 */

const STORAGE_KEY = 'spirit-of-the-wayfinder:shellCollection';

export interface ShellCollection {
  totalShells: number;
  lastUpdated: number;
  sessionsCompleted: number;
  history?: Array<{
    sessionId: string;
    shellsEarned: number;
    completedAt: number;
  }>;
}

export class StorageUtil {
  /**
   * Load shell collection data from LocalStorage
   */
  static loadShells(): ShellCollection {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.warn('Failed to load shell collection from LocalStorage:', error);
    }

    // Return default if not found or error
    return {
      totalShells: 0,
      lastUpdated: Date.now(),
      sessionsCompleted: 0,
      history: []
    };
  }

  /**
   * Save shell collection data to LocalStorage
   */
  static saveShells(sessionShells: number, sessionId?: string): void {
    try {
      const collection = this.loadShells();
      
      collection.totalShells += sessionShells;
      collection.sessionsCompleted += 1;
      collection.lastUpdated = Date.now();

      // Optional: Add to history
      if (sessionId) {
        if (!collection.history) {
          collection.history = [];
        }
        collection.history.push({
          sessionId,
          shellsEarned: sessionShells,
          completedAt: Date.now()
        });
        
        // Keep only last 20 sessions
        if (collection.history.length > 20) {
          collection.history = collection.history.slice(-20);
        }
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(collection));
    } catch (error) {
      console.error('Failed to save shell collection to LocalStorage:', error);
      throw error; // Re-throw so caller can show warning to user
    }
  }

  /**
   * Get total shells collected across all sessions
   */
  static getTotalShells(): number {
    const collection = this.loadShells();
    return collection.totalShells;
  }

  /**
   * Check if LocalStorage is available
   */
  static isAvailable(): boolean {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Clear all shell collection data (for testing/reset)
   */
  static clearShells(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear shell collection:', error);
    }
  }
}
