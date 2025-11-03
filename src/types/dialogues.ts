/**
 * Dialogue system type definitions
 */

export interface DialogueData {
  id: string;
  name: string;
  greeting: string;
}

export interface DialoguesData {
  [npcType: string]: DialogueData;
}
