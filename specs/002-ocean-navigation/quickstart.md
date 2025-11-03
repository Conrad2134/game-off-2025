# Quickstart: Ocean Navigation Mini-Game

**Feature**: 002-ocean-navigation  
**Date**: November 3, 2025  
**Status**: Phase 1 Complete

## Overview

This guide explains how to run, test, and develop the ocean navigation mini-game feature. The mini-game is an auto-scrolling ocean navigation experience where players steer a raft vertically to avoid hazards and collect items.

## Prerequisites

Ensure you have completed the foundation feature (001-ocean-raft-foundation):
- ✅ Ocean scene rendering
- ✅ Raft entity with movement controls
- ✅ Basic Phaser project structure

## Running the Feature

### Development Server

```bash
# From repository root
npm run dev
```

**Expected Result:**
- Vite dev server starts on http://localhost:5173
- Browser opens automatically (or navigate manually)
- Game loads with start scene

### Launching the Mini-Game

The ocean navigation mini-game can be launched from:
1. **Direct Scene Start** (for testing):
   ```typescript
   // In src/main.ts, temporarily set as first scene
   scene: [OceanNavigationScene, StartScene, OceanScene]
   ```

2. **From Hub/Previous Scene** (production path):
   ```typescript
   // When player selects "Set Sail" or similar
   this.scene.start('OceanNavigationScene', {
     fromScene: 'IslandHubScene',
     difficulty: 1.0
   });
   ```

### Development Testing Flow

For rapid iteration during development:

```typescript
// Modify src/main.ts to skip to ocean navigation
const config: Phaser.Types.Core.GameConfig = {
  // ... existing config ...
  scene: [OceanNavigationScene], // Only load navigation scene
};
```

Then run:
```bash
npm run dev
```

**Shortcut Key** (add to scene for testing):
```typescript
// In any scene's create() method
this.input.keyboard.on('keydown-O', () => {
  this.scene.start('OceanNavigationScene', {
    fromScene: this.scene.key
  });
});
```

## Testing the Feature

### Manual Testing Checklist

#### Basic Functionality
1. **Scene Loads**
   - [ ] Ocean background renders
   - [ ] Raft appears on screen
   - [ ] Health indicator shows 3/3
   - [ ] Shell counter shows 0
   - [ ] Progress indicator visible

2. **Controls**
   - [ ] Up arrow / W key moves raft up
   - [ ] Down arrow / S key moves raft down
   - [ ] Raft stays within viewport bounds
   - [ ] Input response within 50ms (feels immediate)

3. **Auto-Scrolling**
   - [ ] Objects scroll right-to-left smoothly
   - [ ] Scroll speed consistent at 60 FPS
   - [ ] No jitter or stuttering
   - [ ] Speed increases slightly over session (~1.3x by end)

#### Hazard System
4. **Rock Collisions**
   - [ ] Collision reduces health by 1
   - [ ] Raft flashes/blinks for 500ms (invulnerability)
   - [ ] Collision sound plays
   - [ ] Screen shakes briefly
   - [ ] Damage counter increments

5. **Wave Collisions**
   - [ ] Collision reduces health by 1
   - [ ] Raft pushed vertically (random direction)
   - [ ] Invulnerability activates
   - [ ] Wave-specific sound plays

6. **Storm Collisions** (appears at ~60% progress)
   - [ ] Collision reduces health by 1
   - [ ] Screen overlay effect (reduced visibility)
   - [ ] Storm audio plays
   - [ ] Large collision area (can hit from distance)

7. **Hazard Spawning**
   - [ ] Rocks appear from start
   - [ ] Waves appear after ~30% progress
   - [ ] Storms appear after ~60% progress
   - [ ] No unfair clustering (min 80px spacing)
   - [ ] Always navigable path exists

#### Collectible System
8. **Seashell Collection**
   - [ ] Touching seashell collects it
   - [ ] Shell counter increments
   - [ ] Collection sound plays
   - [ ] Shell animates to UI counter
   - [ ] Seashells appear throughout session

9. **Wood Collection** (appears at ~30% progress)
   - [ ] Touching wood collects it if health < 3
   - [ ] Health restored by 1 point
   - [ ] Heal sound plays
   - [ ] Green flash/particles on raft
   - [ ] Wood collection fails gracefully at max health
   - [ ] Wood appears less frequently than shells

#### Difficulty Progression
10. **Difficulty Scaling**
    - [ ] Spawn rate increases over time
    - [ ] Hazard density increases (50% → 70%)
    - [ ] Scroll speed increases (1.0x → 1.3x)
    - [ ] Type unlocking occurs at milestones
    - [ ] Challenge feels balanced throughout

#### Session Completion
11. **Success Condition**
    - [ ] Session ends after ~90 seconds
    - [ ] "Destination Reached" message displays
    - [ ] Collected shells shown in summary
    - [ ] Shells saved to LocalStorage
    - [ ] Victory sound/music plays
    - [ ] Option to return to hub or replay

12. **Failure Condition**
    - [ ] Session ends when health reaches 0
    - [ ] "Raft Destroyed" message displays
    - [ ] Collected shells shown (not saved)
    - [ ] Failure sound plays
    - [ ] Option to retry or return to hub
    - [ ] Retry restores full health

#### Persistence
13. **Shell Persistence**
    - [ ] Shells saved on successful completion
    - [ ] Shells NOT saved on failure
    - [ ] Total shell count persists across sessions
    - [ ] LocalStorage failure handled gracefully (warning shown)
    - [ ] Shell count visible in hub after completion

### Performance Testing

**Target Metrics:**
- 60 FPS throughout session
- <100ms input response
- <3ms collision detection per frame
- <5MB memory usage

**Testing Procedure:**
1. Open browser DevTools (F12)
2. Go to Performance tab
3. Start recording
4. Play through entire mini-game session
5. Stop recording
6. Analyze:
   - **Frame Rate**: Should stay at 60 FPS
   - **Long Tasks**: Should be <5ms per frame
   - **Memory**: Should remain stable (no leaks)

**Common Performance Issues:**
- Frame drops during spawning → Reduce spawn count or increase pool size
- Stuttering scrolling → Check for GC pauses (object pooling issue)
- High memory usage → Check for unpooled objects or unreleased tweens

### Browser Compatibility Testing

Test on these browsers (as minimum):
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (if on Mac)

**Known Issues:**
- Safari may have audio delay (WebAudio API limitation)
- Older browsers (<2 years) may have performance issues

## Development Workflow

### Adding New Hazard Type

1. **Define in data model**:
   ```typescript
   // src/types/game.d.ts
   type HazardType = 'rock' | 'wave' | 'storm' | 'NEW_TYPE';
   ```

2. **Add configuration**:
   ```json
   // src/data/minigames.json
   {
     "oceanNavigation": {
       "hazards": {
         "NEW_TYPE": {
           "damage": 1,
           "spawnWeight": 0.3,
           "cooldown": 1000,
           "collisionRadius": 40,
           "spriteKey": "new-hazard"
         }
       }
     }
   }
   ```

3. **Create entity class**:
   ```typescript
   // src/entities/new-hazard.ts
   export class NewHazard extends OceanHazard {
     constructor(scene: Phaser.Scene, x: number, y: number) {
       super(scene, x, y, 'new-hazard');
       this.type = 'NEW_TYPE';
       // ... custom behavior
     }
   }
   ```

4. **Register in spawner**:
   ```typescript
   // src/systems/procedural-spawner.ts
   private spawnHazard(type: HazardType, x: number, y: number) {
     switch (type) {
       case 'NEW_TYPE':
         return new NewHazard(this.scene, x, y);
       // ... existing cases
     }
   }
   ```

5. **Add collision handler**:
   ```typescript
   // src/systems/collision-detector.ts
   initialize() {
     this.scene.physics.add.overlap(
       this.raft,
       this.hazardGroups.newType,
       this.handleNewTypeCollision,
       null,
       this
     );
   }
   ```

6. **Test**:
   - Run `npm run dev`
   - Verify new hazard spawns
   - Test collision behavior
   - Check performance impact

### Tuning Difficulty

Difficulty parameters are in `src/data/minigames.json`:

```json
{
  "oceanNavigation": {
    "difficulty": {
      "spawnRate": {
        "start": 0.5,  // Objects per second at start
        "end": 2.0,    // Objects per second at end
        "exponent": 1.5 // Curve steepness (higher = faster ramp)
      },
      "hazardRatio": {
        "start": 0.5,  // 50% hazards at start
        "end": 0.7     // 70% hazards at end
      },
      "speedMultiplier": {
        "start": 1.0,  // Normal speed
        "end": 1.3     // 30% faster at end
      }
    }
  }
}
```

**Tuning Tips:**
- Increase `spawnRate.end` to make late-game harder
- Increase `hazardRatio.end` to add more danger
- Increase `speedMultiplier.end` for faster scrolling challenge
- Increase `exponent` for steeper difficulty curve

**Testing Changes:**
1. Modify `minigames.json`
2. Refresh browser (Vite hot-reloads data files)
3. Play through session
4. Iterate until balanced

### Debugging Common Issues

#### Objects Not Spawning
```typescript
// Add debug logs to ProceduralSpawner.update()
console.log('Spawn check:', {
  scrollX,
  nextChunkX: this.nextChunkX,
  shouldSpawn: scrollX >= this.nextChunkX - 200
});
```

#### Collisions Not Detecting
```typescript
// Visualize collision bounds
this.raft.body.debugShowBody = true;
this.hazardGroups.rocks.children.iterate((rock) => {
  rock.body.debugShowBody = true;
});
```

#### Performance Issues
```typescript
// Add FPS counter to scene
this.add.text(10, 10, 'FPS: 0', { color: '#fff' })
  .setScrollFactor(0)
  .setDepth(1000);

this.time.addEvent({
  delay: 100,
  loop: true,
  callback: () => {
    this.fpsText.setText(`FPS: ${Math.round(this.game.loop.actualFps)}`);
  }
});
```

## File Structure Reference

```text
specs/002-ocean-navigation/
├── plan.md                        # This implementation plan
├── research.md                    # Technical research findings
├── data-model.md                  # Entity definitions
├── quickstart.md                  # This guide
└── contracts/
    ├── ocean-navigation-scene.md  # Scene contract
    ├── procedural-spawner.md      # Spawner system contract
    └── collision-system.md        # Collision system contract

src/
├── scenes/
│   └── ocean-navigation-scene.ts  # Main mini-game scene (NEW)
├── entities/
│   ├── raft.ts                    # Enhanced with health system
│   ├── hazard.ts                  # Base hazard class (NEW)
│   ├── rock.ts                    # Rock hazard (NEW)
│   ├── wave.ts                    # Wave hazard (NEW)
│   ├── storm.ts                   # Storm hazard (NEW)
│   └── collectible.ts             # Seashells and wood (NEW)
├── systems/
│   ├── procedural-spawner.ts      # Spawning algorithm (NEW)
│   ├── collision-detector.ts      # Collision handling (NEW)
│   └── difficulty-scaler.ts       # Difficulty calculation (NEW)
├── components/
│   └── navigation-hud.ts          # UI overlay (NEW)
├── data/
│   ├── assets.json                # Enhanced with new assets
│   └── minigames.json             # Ocean navigation config (NEW)
├── utils/
│   ├── storage.ts                 # LocalStorage wrapper (NEW)
│   └── object-pool.ts             # Pooling utility (NEW)
└── types/
    └── game.d.ts                  # Enhanced with new types
```

## Next Steps

After completing Phase 1 (planning):
1. **Phase 2**: Generate task breakdown (`/speckit.tasks` command)
2. **Implementation**: Begin coding based on contracts
3. **Testing**: Follow manual testing checklist above
4. **Iteration**: Tune difficulty and polish based on playtesting

## Support Resources

### Phaser Documentation
- [Arcade Physics](https://photonstorm.github.io/phaser3-docs/Phaser.Physics.Arcade.html)
- [Scenes](https://photonstorm.github.io/phaser3-docs/Phaser.Scene.html)
- [Groups](https://photonstorm.github.io/phaser3-docs/Phaser.Physics.Arcade.Group.html)
- [Tweens](https://photonstorm.github.io/phaser3-docs/Phaser.Tweens.Tween.html)

### Project Documentation
- Constitution: `.specify/memory/constitution.md`
- 001 Foundation Spec: `specs/001-ocean-raft-foundation/spec.md`

### Debugging Tools
- Phaser DevTools: [Chrome Extension](https://chrome.google.com/webstore/detail/phaser-devtools)
- Browser DevTools: F12 → Performance/Console tabs
- Vite HMR: Auto-refreshes on file changes

## FAQ

**Q: How do I skip to the mini-game for testing?**  
A: Modify `src/main.ts` to set `OceanNavigationScene` as the first scene temporarily.

**Q: The game feels too easy/hard. How do I adjust?**  
A: Edit difficulty curves in `src/data/minigames.json` and refresh the browser.

**Q: Collisions aren't working. What's wrong?**  
A: Enable debug bodies with `body.debugShowBody = true` to visualize collision bounds.

**Q: How do I test shell persistence?**  
A: Complete a session successfully, open DevTools → Application → LocalStorage → check for `spirit-of-the-wayfinder:shellCollection`.

**Q: Performance is poor. What can I do?**  
A: Check object pool sizes (increase if exhausted), reduce spawn rates, or profile with DevTools Performance tab.

**Q: Can I test on mobile?**  
A: Yes! Run `npm run dev`, then on your mobile device (same network) navigate to `http://<your-computer-ip>:5173`.

## Version History

- **1.0**: Initial quickstart guide (Phase 1 - November 3, 2025)
