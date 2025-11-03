import Phaser from 'phaser';
import { Raft } from '../entities/raft';
import { Rock } from '../entities/rock';
import { Wave } from '../entities/wave';
import { Storm } from '../entities/storm';
import { Seashell } from '../entities/seashell';
import { Wood } from '../entities/wood';

interface HazardGroups {
  rocks: Phaser.Physics.Arcade.Group;
  waves: Phaser.Physics.Arcade.Group;
  storms: Phaser.Physics.Arcade.Group;
}

interface CollectibleGroups {
  seashells: Phaser.Physics.Arcade.Group;
  wood: Phaser.Physics.Arcade.Group;
}

export class CollisionDetector {
  private scene: Phaser.Scene;
  private raft: Raft;
  private hazardGroups: HazardGroups;
  private collectibleGroups: CollectibleGroups;
  
  // Callbacks
  private onDamage?: (damage: number, source: string) => void;
  private onCollect?: (type: string, value: number) => void;
  private onHeal?: (amount: number) => void;

  constructor(
    scene: Phaser.Scene,
    raft: Raft,
    hazardGroups: HazardGroups,
    collectibleGroups: CollectibleGroups
  ) {
    this.scene = scene;
    this.raft = raft;
    this.hazardGroups = hazardGroups;
    this.collectibleGroups = collectibleGroups;
  }

  initialize(): void {
    const raftSprite = this.raft.getSprite();
    
    // Setup collision with hazards
    this.scene.physics.add.overlap(
      raftSprite,
      this.hazardGroups.rocks,
      this.handleRockCollision as any,
      undefined,
      this
    );
    
    this.scene.physics.add.overlap(
      raftSprite,
      this.hazardGroups.waves,
      this.handleWaveCollision as any,
      undefined,
      this
    );
    
    this.scene.physics.add.overlap(
      raftSprite,
      this.hazardGroups.storms,
      this.handleStormCollision as any,
      undefined,
      this
    );
    
    // Setup collection
    this.scene.physics.add.overlap(
      raftSprite,
      this.collectibleGroups.seashells,
      this.handleSeashellCollection as any,
      undefined,
      this
    );
    
    this.scene.physics.add.overlap(
      raftSprite,
      this.collectibleGroups.wood,
      this.handleWoodCollection as any,
      undefined,
      this
    );
  }

  setCallbacks(
    onDamage?: (damage: number, source: string) => void,
    onCollect?: (type: string, value: number) => void,
    onHeal?: (amount: number) => void
  ): void {
    this.onDamage = onDamage;
    this.onCollect = onCollect;
    this.onHeal = onHeal;
  }

  private handleRockCollision(_raftSprite: any, rock: Rock): void {
    if (this.raft.isInvulnerable || rock.hasCollided) {
      return;
    }
    
    // Apply damage
    this.raft.takeDamage(rock.damage);
    rock.onCollide();
    
    // Feedback
    this.playDamageEffects('rock');
    
    // Play sound
    if (this.scene.sound.get('collision-rock')) {
      this.scene.sound.play('collision-rock');
    }
    
    // Notify scene
    if (this.onDamage) {
      this.onDamage(rock.damage, 'rock');
    }
  }

  private handleWaveCollision(_raftSprite: any, wave: Wave): void {
    if (this.raft.isInvulnerable || wave.hasCollided) {
      return;
    }
    
    // Apply damage
    this.raft.takeDamage(wave.damage);
    wave.onCollide();
    
    // Apply push force
    const raftSprite = this.raft.getSprite();
    if (raftSprite.body) {
      const pushDirection = Math.random() < 0.5 ? 1 : -1;
      const body = raftSprite.body as Phaser.Physics.Arcade.Body;
      body.setVelocityY(body.velocity.y + (wave.pushForce * pushDirection));
    }
    
    // Feedback
    this.playDamageEffects('wave');
    
    // Play sound
    if (this.scene.sound.get('collision-wave')) {
      this.scene.sound.play('collision-wave');
    }
    
    // Notify scene
    if (this.onDamage) {
      this.onDamage(wave.damage, 'wave');
    }
  }

  private handleStormCollision(_raftSprite: any, storm: Storm): void {
    if (this.raft.isInvulnerable || storm.hasCollided) {
      return;
    }
    
    // Apply damage
    this.raft.takeDamage(storm.damage);
    storm.onCollide();
    
    // Feedback
    this.playDamageEffects('storm');
    
    // Play sound
    if (this.scene.sound.get('collision-storm')) {
      this.scene.sound.play('collision-storm');
    }
    
    // Notify scene
    if (this.onDamage) {
      this.onDamage(storm.damage, 'storm');
    }
  }

  private handleSeashellCollection(_raftSprite: any, seashell: Seashell): void {
    if (seashell.isCollected) {
      return;
    }
    
    seashell.onCollect();
    
    // Play animation (tween to UI)
    this.scene.tweens.add({
      targets: seashell,
      x: 70,
      y: 80,
      scale: 0.5,
      duration: 300,
      ease: 'Power2',
      onComplete: () => {
        seashell.despawn();
      }
    });
    
    // Play sound
    if (this.scene.sound.get('collect-shell')) {
      this.scene.sound.play('collect-shell');
    }
    
    // Notify scene
    if (this.onCollect) {
      this.onCollect('seashell', seashell.value);
    }
  }

  private handleWoodCollection(_raftSprite: any, wood: Wood): void {
    if (wood.isCollected) {
      return;
    }
    
    // Check if at max health
    if (this.raft.health >= this.raft.maxHealth) {
      return; // Can't collect
    }
    
    wood.onCollect();
    
    // Heal raft
    const oldHealth = this.raft.health;
    this.raft.heal(wood.healAmount);
    const actualHeal = this.raft.health - oldHealth;
    
    // Feedback
    this.playHealEffects();
    
    // Play sound
    if (this.scene.sound.get('collect-wood')) {
      this.scene.sound.play('collect-wood');
    }
    
    // Notify scene
    if (this.onHeal) {
      this.onHeal(actualHeal);
    }
    
    // Despawn wood
    wood.despawn();
  }

  private playDamageEffects(_source: string): void {
    // Screen shake
    this.scene.cameras.main.shake(200, 0.005);
    
    // Flash screen red
    this.scene.cameras.main.flash(100, 255, 0, 0, false);
  }

  private playHealEffects(): void {
    // Flash screen green
    this.scene.cameras.main.flash(100, 0, 255, 0, false);
  }

  update(delta: number): void {
    // Update invulnerability timer (handled by raft now)
    this.raft.updateInvulnerability(delta);
  }

  destroy(): void {
    // Clean up (physics overlaps are automatically cleaned when scene ends)
  }
}
