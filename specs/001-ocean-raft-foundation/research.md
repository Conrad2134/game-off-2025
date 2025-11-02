# Research: Ocean Raft Foundation

**Feature**: 001-ocean-raft-foundation  
**Date**: 2025-11-02  
**Status**: Complete

## Research Questions

### 1. Asset Loading Patterns for Phaser 3

**Task**: Research best practices for asset loading in Phaser 3 with centralized manifest

**Decision**: Use Phaser's built-in preload system with JSON asset manifest

**Rationale**: 
- Phaser 3 has a robust scene-based preload lifecycle (`preload()` method)
- Asset keys can be defined as TypeScript constants referencing manifest entries
- Phaser's loader automatically handles different asset types (images, audio, JSON)
- Built-in loading screen and progress events available
- Supports texture atlases and sprite sheets natively

**Implementation Approach**:
```typescript
// src/data/assets.json
{
  "sprites": {
    "ocean": { "path": "assets/sprites/ocean-tile.png" },
    "raft": { "path": "assets/sprites/raft.png" }
  }
}

// In scene preload():
this.load.image('ocean', assetManifest.sprites.ocean.path);
this.load.image('raft', assetManifest.sprites.raft.path);
```

**Alternatives Considered**:
- Custom AssetLoader class wrapping Phaser: Rejected as unnecessary abstraction - Phaser's loader is already excellent
- Direct path strings in code: Violates constitution Principle IV
- External asset CDN: Out of scope for foundation, adds deployment complexity

**References**:
- Phaser 3 Loader documentation: https://photonstorm.github.io/phaser3-docs/Phaser.Loader.LoaderPlugin.html
- Scene lifecycle: preload → create → update

---

### 2. Graceful Fallback Strategies

**Task**: Research how to handle missing assets without crashing the game

**Decision**: Use colored rectangles as fallback graphics + try/catch on asset loading

**Rationale**:
- Phaser's graphics API can generate colored rectangles programmatically
- If asset fails to load, catch error in preload and set flag
- In create(), check flag and use `this.add.rectangle()` as fallback
- Allows development to continue even if art assets arrive late (game jam context)
- Maintains playability and testability

**Implementation Approach**:
```typescript
preload() {
  this.load.on('loaderror', (file) => {
    console.warn(`Asset failed: ${file.key}`);
    this.assetErrors.set(file.key, true);
  });
  this.load.image('raft', 'assets/sprites/raft.png');
}

create() {
  if (this.assetErrors.has('raft')) {
    // Fallback: brown rectangle
    this.raft = this.add.rectangle(0, 0, 64, 32, 0x8B4513);
  } else {
    this.raft = this.add.sprite(0, 0, 'raft');
  }
}
```

**Alternatives Considered**:
- Crash on missing asset: Rejected - violates constitution Principle IV requirement for graceful degradation
- Default blank/invisible placeholder: Rejected - makes testing harder, less obvious what's missing
- Loading screen that never completes: Rejected - blocks development progress

---

### 3. Ocean Animation Techniques in Phaser 3

**Task**: Research simple ocean wave animation approaches for Phaser 3

**Decision**: Use tileSprite with scrolling for initial implementation

**Rationale**:
- `TileSprite` allows seamless repeating texture that fills viewport
- Built-in `tilePositionX/Y` properties for easy scrolling animation
- Very performant (single draw call for entire ocean)
- Simple to implement (5-10 lines of code)
- Can be enhanced later with shaders or animated sprites

**Implementation Approach**:
```typescript
create() {
  this.ocean = this.add.tileSprite(0, 0, width, height, 'ocean');
  this.ocean.setOrigin(0, 0);
}

update() {
  this.ocean.tilePositionX += 0.5; // Scroll right
  this.ocean.tilePositionY += 0.2; // Scroll down slightly
}
```

**Alternatives Considered**:
- Animated sprite sheet: More complex to create, larger file size, but more visual variety - good for P2/P3 polish
- WebGL shader effects: Most realistic but adds complexity, may not work on all browsers - save for P3
- Multiple parallax layers: Overkill for foundation, adds complexity
- Static background: Fails FR-002 requirement for animated waves

**Performance**: TileSprite is highly optimized in Phaser, easily maintains 60 FPS

---

### 4. Input Handling Best Practices

**Task**: Research Phaser 3 input patterns for responsive 4-directional movement

**Decision**: Use Cursor Keys + WASD with velocity-based movement in update loop

**Rationale**:
- Phaser's `cursors` object handles arrow keys automatically
- Can add WASD with `this.input.keyboard.addKeys()`
- Check key state in `update()` loop for continuous movement
- Velocity-based movement (vs. position-based) gives smooth motion
- Easy to implement simultaneous inputs for diagonal movement (FR-010)

**Implementation Approach**:
```typescript
create() {
  this.cursors = this.input.keyboard.createCursorKeys();
  this.wasd = this.input.keyboard.addKeys({
    up: 'W', down: 'S', left: 'A', right: 'D'
  });
}

update() {
  const speed = 200; // pixels per second
  let velocityX = 0;
  let velocityY = 0;
  
  if (this.cursors.left.isDown || this.wasd.left.isDown) velocityX = -speed;
  if (this.cursors.right.isDown || this.wasd.right.isDown) velocityX = speed;
  if (this.cursors.up.isDown || this.wasd.up.isDown) velocityY = -speed;
  if (this.cursors.down.isDown || this.wasd.down.isDown) velocityY = speed;
  
  // Normalize diagonal movement
  if (velocityX !== 0 && velocityY !== 0) {
    velocityX *= 0.707; // 1/sqrt(2)
    velocityY *= 0.707;
  }
  
  this.raft.x += velocityX * (delta / 1000);
  this.raft.y += velocityY * (delta / 1000);
}
```

**Alternatives Considered**:
- Key press events: Doesn't support holding keys smoothly, fails continuous movement requirement
- Physics body with acceleration: Overkill for foundation, adds physics system dependency
- Touch controls: Out of scope per spec assumptions (keyboard focus)

**Addresses Requirements**: FR-004 through FR-011 (input acceptance, directional movement, simultaneous inputs, consistent speed)

---

### 5. Boundary Collision Detection

**Task**: Research pattern for keeping raft within viewport boundaries

**Decision**: Clamp raft position to viewport dimensions in update loop

**Rationale**:
- Simple Math.max/min clamping prevents raft from moving beyond edges
- No physics engine required (lightweight, performant)
- Immediate stop behavior (FR-015 requirement)
- Easy to understand and maintain

**Implementation Approach**:
```typescript
update() {
  // After applying movement:
  const halfWidth = this.raft.displayWidth / 2;
  const halfHeight = this.raft.displayHeight / 2;
  
  this.raft.x = Phaser.Math.Clamp(
    this.raft.x,
    halfWidth,
    this.cameras.main.width - halfWidth
  );
  
  this.raft.y = Phaser.Math.Clamp(
    this.raft.y,
    halfHeight,
    this.cameras.main.height - halfHeight
  );
}
```

**Alternatives Considered**:
- Arcade Physics body with world bounds: Unnecessary physics system overhead for simple clamping
- Collision detection with invisible boundary sprites: More complex, same result
- Wrap-around screen edges: Violates FR-015 requirement (must stop at edges)

**Addresses Requirements**: FR-014, FR-015 (keep raft visible, stop at boundaries)

---

### 6. Focus Loss and Pause Handling

**Task**: Research Phaser 3 patterns for handling window focus loss and minimization

**Rationale**:
- Phaser 3 has built-in visibility change API
- Scene lifecycle includes pause/resume methods
- Browser Page Visibility API detects tab/window state changes
- Need to clear input state and stop animations when focus lost

**Decision**: Use Phaser's scene pause system + visibility change events

**Implementation Approach**:
```typescript
create() {
  // Handle browser visibility change
  this.game.events.on('blur', () => {
    this.scene.pause();
    this.clearInputState();
  });
  
  this.game.events.on('focus', () => {
    this.scene.resume();
  });
  
  // Also handle visibility API for minimize/tab switch
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      this.scene.pause();
      this.clearInputState();
    }
  });
}

clearInputState() {
  // Reset any input flags or velocity
  this.raftVelocityX = 0;
  this.raftVelocityY = 0;
}
```

**Alternatives Considered**:
- Manual pause button: Doesn't address automatic pause requirement from FR-016, FR-018
- Ignore focus loss: Violates FR-016 (must clear inputs) and FR-018 (must pause on minimize)
- Custom visibility tracking: Reinvents wheel, Phaser's system already handles this

**Addresses Requirements**: FR-016 (clear inputs on focus loss), FR-018 (pause on minimize/blur)

---

### 7. Project Setup and Build Configuration

**Task**: Research Vite + Phaser 3 + TypeScript project setup best practices

**Decision**: Use official Phaser 3 + TypeScript + Vite template as starting point

**Rationale**:
- Official template at: https://github.com/phaserjs/template-vite-ts
- Pre-configured with TypeScript strict mode
- Vite configured for Phaser's asset pipeline
- Hot module replacement works out of box
- Production build optimizations included

**Setup Commands**:
```bash
npm create vite@latest . -- --template vanilla-ts
npm install phaser
# Configure vite.config.ts for public assets
```

**Configuration Highlights**:
- `tsconfig.json`: strict mode, ES2020 target
- `vite.config.ts`: public dir for assets, build optimizations
- `package.json`: scripts for dev server and production build

**Alternatives Considered**:
- Create React App + Phaser: Unnecessary React overhead for game project
- Webpack: Slower build times than Vite, more complex configuration
- Parcel: Less documentation for Phaser integration
- No build tool: Can't use TypeScript, no HMR, poor developer experience

---

### 8. Performance Monitoring Approach

**Task**: Research how to validate 60 FPS target and input response time

**Decision**: Use browser DevTools Performance tab + Phaser's built-in FPS counter

**Rationale**:
- Chrome/Firefox DevTools show frame timing and FPS
- Phaser can display FPS debug info: `this.game.config.fps.target = 60`
- Console.time() can measure input-to-render latency
- Manual observation sufficient for foundation (automated profiling is P3)

**Monitoring Approach**:
```typescript
// Enable FPS display in development
const config = {
  // ...
  fps: {
    target: 60,
    forceSetTimeOut: false
  }
};

// Measure input latency (development only)
handleInput() {
  const start = performance.now();
  // ... process input ...
  const end = performance.now();
  if (end - start > 100) {
    console.warn(`Input lag: ${end - start}ms`);
  }
}
```

**Alternatives Considered**:
- Third-party profiling library: Overkill for manual testing requirement
- Automated performance tests: Out of scope (manual testing per spec)
- No monitoring: Can't validate SC-002 (60 FPS) and SC-003 (100ms response)

**Addresses Success Criteria**: SC-002 (60 FPS), SC-003 (<100ms input response)

---

## Technology Stack Summary

Based on research findings, the final technology stack is:

**Core Framework**: Phaser 3.80+ (latest stable)
**Language**: TypeScript 5.x (strict mode)
**Build Tool**: Vite 5.x
**Package Manager**: npm

**Development Dependencies**:
- `@typescript-eslint/eslint-plugin`
- `@typescript-eslint/parser`
- `eslint`
- `prettier`
- `vite`
- `typescript`

**Production Dependencies**:
- `phaser` (only production dependency)

**Asset Pipeline**:
- Vite's public directory for assets
- JSON asset manifest in `src/data/assets.json`
- Phaser's loader for runtime asset loading

**Testing Approach**:
- Manual browser testing (primary)
- DevTools Performance profiling
- Phaser FPS counter for frame rate validation

---

## Open Questions Resolved

All NEEDS CLARIFICATION items from Technical Context are now resolved:
- ✅ Asset loading patterns: Use Phaser's built-in loader with JSON manifest
- ✅ Graceful fallbacks: Use colored rectangles + error handling
- ✅ Ocean animation: TileSprite with scrolling
- ✅ Input handling: Cursor keys + WASD in update loop
- ✅ Boundary detection: Position clamping
- ✅ Focus/pause handling: Phaser scene pause + visibility API

No unresolved technical blockers. Ready to proceed to Phase 1 design.
