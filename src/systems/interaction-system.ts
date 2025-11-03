/**
 * InteractionSystem
 * Manages player interactions with NPCs and interactive objects
 */

import Phaser from 'phaser';
import { StationaryNPC } from '../entities/stationary-npc';
import { Stall } from '../entities/stall';
import { DialogBox } from '../components/dialog-box';
import { calculateDistance } from '../utils/distance';
import type { DialoguesData } from '../types/dialogues';
import dialoguesData from '../data/dialogues.json';

type InteractableEntity = StationaryNPC | Stall;

export interface InteractionSystemConfig {
  scene: Phaser.Scene;
  player: Phaser.GameObjects.Container;
}

export class InteractionSystem {
  private scene: Phaser.Scene;
  private player: Phaser.GameObjects.Container;
  private npcs: StationaryNPC[] = [];
  private stalls: Stall[] = [];
  private dialogBox: DialogBox;
  private dialogues: DialoguesData;
  private nearbyNPC: StationaryNPC | null = null;
  private nearbyStall: Stall | null = null;
  private interactionKey?: Phaser.Input.Keyboard.Key;
  private enterKey?: Phaser.Input.Keyboard.Key;

  constructor(config: InteractionSystemConfig) {
    this.scene = config.scene;
    this.player = config.player;
    this.dialogues = dialoguesData as DialoguesData;
    
    // Create dialog box
    this.dialogBox = new DialogBox({
      scene: this.scene,
      x: this.scene.cameras.main.width / 2,
      y: this.scene.cameras.main.height - 100,
      width: 600,
      height: 150
    });
    this.dialogBox.setScrollFactor(0); // Keep dialog box fixed to camera
    
    // Setup interaction keys (E key and Enter key)
    if (this.scene.input.keyboard) {
      this.interactionKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.enterKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      
      this.interactionKey.on('down', () => {
        this.handleInteraction();
      });
      
      this.enterKey.on('down', () => {
        this.handleInteraction();
      });
    }
  }

  public registerNPC(npc: StationaryNPC): void {
    this.npcs.push(npc);
  }

  public registerStall(stall: Stall): void {
    this.stalls.push(stall);
  }

  public update(): void {
    // Don't check for interactions if dialog is showing
    if (this.dialogBox.isShowing()) {
      return;
    }
    
    const playerPos = { x: this.player.x, y: this.player.y };
    
    // Find nearby interactive NPC
    let closestNPC: StationaryNPC | null = null;
    let closestNPCDistance = Infinity;
    
    for (const npc of this.npcs) {
      if (!npc.isInteractable()) {
        continue;
      }
      
      const npcPos = { x: npc.x, y: npc.y };
      const distance = calculateDistance(playerPos, npcPos);
      
      if (distance <= npc.interactionRange && distance < closestNPCDistance) {
        closestNPC = npc;
        closestNPCDistance = distance;
      }
    }
    
    // Find nearby stall
    let closestStall: Stall | null = null;
    let closestStallDistance = Infinity;
    
    for (const stall of this.stalls) {
      if (!stall.isActive()) {
        continue;
      }
      
      const stallPos = { x: stall.x, y: stall.y };
      const distance = calculateDistance(playerPos, stallPos);
      
      if (distance <= stall.interactionRange && distance < closestStallDistance) {
        closestStall = stall;
        closestStallDistance = distance;
      }
    }
    
    // Prioritize the closest interactable (NPC or stall)
    const closestEntity: InteractableEntity | null = 
      closestNPCDistance < closestStallDistance ? closestNPC : closestStall;
    
    // Update interaction indicators
    if (closestEntity !== this.nearbyNPC && closestEntity !== this.nearbyStall) {
      // Hide icon from previous entities
      if (this.nearbyNPC) {
        this.nearbyNPC.hideInteractionIcon();
      }
      if (this.nearbyStall) {
        this.nearbyStall.hideInteractionIcon();
      }
      
      // Show icon on new entity
      if (closestEntity) {
        closestEntity.showInteractionIcon();
      }
      
      // Update tracked entities
      if (closestEntity instanceof StationaryNPC) {
        this.nearbyNPC = closestEntity;
        this.nearbyStall = null;
      } else if (closestEntity instanceof Stall) {
        this.nearbyStall = closestEntity;
        this.nearbyNPC = null;
      } else {
        this.nearbyNPC = null;
        this.nearbyStall = null;
      }
    }
  }

  private handleInteraction(): void {
    // If dialog is showing, advance it
    if (this.dialogBox.isShowing()) {
      this.dialogBox.advance();
      return;
    }
    
    // Handle NPC interaction
    if (this.nearbyNPC) {
      const npcType = this.nearbyNPC.npcType;
      const dialogueData = this.dialogues[npcType];
      
      if (dialogueData) {
        this.showDialogue(dialogueData.name, dialogueData.greeting);
      }
      return;
    }
    
    // Handle stall interaction
    if (this.nearbyStall) {
      const stall = this.nearbyStall;
      
      if (stall.functionalityType === 'scene-transition' && stall.targetScene) {
        // Trigger scene transition
        this.transitionToScene(stall.targetScene);
      } else {
        // Show stall message
        this.showDialogue('Stall', stall.getInteractionMessage());
      }
    }
  }

  private transitionToScene(targetScene: string): void {
    this.scene.cameras.main.fadeOut(500, 0, 0, 0);
    this.scene.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.scene.start(targetScene);
    });
  }

  public showDialogue(speakerName: string, message: string | string[]): void {
    // Update dialog box position to follow camera
    const cameraX = this.scene.cameras.main.scrollX + this.scene.cameras.main.width / 2;
    const cameraY = this.scene.cameras.main.scrollY + this.scene.cameras.main.height - 100;
    
    this.dialogBox.setPosition(cameraX, cameraY);
    this.dialogBox.showDialogue(speakerName, message);
  }

  public isDialogShowing(): boolean {
    return this.dialogBox.isShowing();
  }

  public getNearbyNPC(): StationaryNPC | null {
    return this.nearbyNPC;
  }

  public getNearbyStall(): Stall | null {
    return this.nearbyStall;
  }

  public getNearbyEntity(): InteractableEntity | null {
    return this.nearbyNPC || this.nearbyStall;
  }
}
