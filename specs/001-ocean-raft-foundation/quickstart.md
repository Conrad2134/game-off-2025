# Quickstart Guide: Ocean Raft Foundation

**Feature**: 001-ocean-raft-foundation  
**Date**: 2025-11-02  
**Status**: Development Ready

This guide walks through setting up and running the Ocean Raft Foundation feature from scratch.

---

## Prerequisites

### Required Software

- **Node.js**: Version 18.x or higher ([Download](https://nodejs.org/))
- **npm**: Version 9.x or higher (comes with Node.js)
- **Git**: For version control
- **Modern Web Browser**: Chrome, Firefox, or Safari (latest versions)

### Verify Installation

```bash
node --version    # Should show v18.x or higher
npm --version     # Should show 9.x or higher
git --version     # Any recent version
```

---

## Initial Setup

### 1. Clone Repository (if needed)

```bash
git clone <repository-url>
cd game-off-2025
```

### 2. Checkout Feature Branch

```bash
git checkout 001-ocean-raft-foundation
```

### 3. Install Dependencies

```bash
npm install
```

**Expected Dependencies** (from package.json):
- `phaser`: ^3.80.0
- `typescript`: ^5.x
- `vite`: ^5.x
- `@typescript-eslint/eslint-plugin`: Latest
- `@typescript-eslint/parser`: Latest
- `eslint`: Latest
- `prettier`: Latest

**Installation Time**: ~30 seconds on broadband connection

---

## Project Structure

After setup, your project should look like:

```
game-off-2025/
├── public/
│   └── assets/
│       └── sprites/
│           ├── ocean-tile.png
│           └── raft.png
├── src/
│   ├── scenes/
│   │   └── ocean-scene.ts
│   ├── entities/
│   │   └── raft.ts
│   ├── data/
│   │   └── assets.json
│   ├── types/
│   │   └── game.d.ts
│   ├── utils/
│   └── main.ts
├── specs/
│   └── 001-ocean-raft-foundation/
│       ├── spec.md
│       ├── plan.md
│       ├── research.md
│       ├── data-model.md
│       ├── quickstart.md (this file)
│       └── contracts/
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## Development Workflow

### Start Development Server

```bash
npm run dev
```

**Expected Output**:
```
VITE v5.x.x  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

**What This Does**:
- Starts Vite development server with HMR (Hot Module Replacement)
- Serves game at `http://localhost:5173/`
- Watches for file changes and auto-reloads
- TypeScript compilation happens automatically

### Open Game in Browser

1. Open browser to `http://localhost:5173/`
2. Game should load within 3 seconds (SC-001)
3. You should see:
   - Blue ocean background with animated waves
   - Brown/white raft sprite in center
   - Responsive to arrow keys or WASD

### Test Gameplay

**Movement Controls**:
- **Arrow Keys**: Up, Down, Left, Right
- **WASD**: W (up), S (down), A (left), D (right)
- **Diagonal**: Press two keys simultaneously

**Expected Behavior**:
- Raft moves smoothly in pressed direction
- Movement stops when key released
- Raft cannot move beyond screen edges
- Movement feels responsive (<100ms delay)

**Test Scenarios**:
1. Move raft to all four corners
2. Try diagonal movement (two keys at once)
3. Blur window while moving (raft should stop)
4. Minimize window (game should pause)
5. Resize browser (ocean should scale)

---

## Build for Production

### Create Production Build

```bash
npm run build
```

**Expected Output**:
```
vite v5.x.x building for production...
✓ XXX modules transformed.
dist/index.html                  X.XX kB
dist/assets/index-XXXXX.js       XXX.XX kB │ gzip: XX.XX kB
✓ built in XXXms
```

**Output Location**: `dist/` directory

**Bundle Size Targets**:
- Total bundle: <5MB (SC target)
- JavaScript: ~500KB (Phaser + game code)
- Assets: ~500KB (sprites)

### Preview Production Build

```bash
npm run preview
```

Opens production build at `http://localhost:4173/`

### Deploy Production Build

The `dist/` directory contains static files ready for deployment to:
- GitHub Pages
- Netlify
- Vercel
- Any static hosting service

**Example (GitHub Pages)**:
```bash
# From repository root:
git subtree push --prefix dist origin gh-pages
```

---

## Development Tips

### Hot Module Replacement (HMR)

- Save any TypeScript file → Browser reloads automatically
- Save asset file → Browser reloads scene
- No manual refresh needed during development

### TypeScript Compilation

**Check for Type Errors**:
```bash
npm run type-check
# or
npx tsc --noEmit
```

**Expected Output**: No errors (strict mode enabled)

### Linting

**Run ESLint**:
```bash
npm run lint
```

**Auto-Fix Issues**:
```bash
npm run lint:fix
```

**Expected Output**: No warnings or errors

### Code Formatting

**Format All Files**:
```bash
npm run format
```

Uses Prettier with project configuration.

---

## Troubleshooting

### Issue: Assets Not Loading

**Symptoms**: Colored rectangles instead of sprites

**Solutions**:
1. Verify asset files exist in `public/assets/sprites/`
2. Check `src/data/assets.json` paths are correct
3. Check browser console for `loaderror` warnings
4. Restart dev server (`Ctrl+C`, then `npm run dev`)

**Expected Behavior**: Game continues with fallback rectangles, no crash

---

### Issue: TypeScript Errors

**Symptoms**: Red underlines in IDE, compilation fails

**Solutions**:
1. Run `npm install` to ensure dependencies installed
2. Restart TypeScript server in IDE (VSCode: `Cmd+Shift+P` → "Restart TS Server")
3. Check `tsconfig.json` has `strict: true`
4. Verify all type definitions in `src/types/game.d.ts`

---

### Issue: Port Already in Use

**Symptoms**: `Error: listen EADDRINUSE: address already in use :::5173`

**Solutions**:
1. Kill process using port: `lsof -ti:5173 | xargs kill -9`
2. Or use different port: `npm run dev -- --port 3000`

---

### Issue: Low Frame Rate

**Symptoms**: Stuttering movement, <60 FPS

**Solutions**:
1. Open browser DevTools → Performance tab
2. Record gameplay for 5 seconds
3. Check frame rate in timeline
4. Common causes:
   - Too many browser extensions
   - Other heavy tabs open
   - Hardware acceleration disabled

**Expected Performance**: Consistent 60 FPS (SC-002)

---

### Issue: Input Lag

**Symptoms**: Raft responds slowly to key presses (>100ms)

**Solutions**:
1. Add timing logs in `OceanScene.update()`:
   ```typescript
   const start = performance.now();
   // ... input processing ...
   const end = performance.now();
   if (end - start > 100) console.warn(`Lag: ${end - start}ms`);
   ```
2. Check for blocking operations in update loop
3. Profile with browser DevTools

**Expected Response**: <100ms input-to-position change (SC-003)

---

## Verification Checklist

Use this checklist to verify the feature is working correctly:

### Visual
- [ ] Ocean background visible and fills viewport
- [ ] Ocean waves animate continuously (scrolling)
- [ ] Raft sprite/rectangle visible on ocean
- [ ] Game window can be resized without breaking

### Movement
- [ ] Left arrow/A key moves raft left
- [ ] Right arrow/D key moves raft right
- [ ] Up arrow/W key moves raft up
- [ ] Down arrow/S key moves raft down
- [ ] Releasing key stops movement in that direction
- [ ] Two keys pressed = smooth diagonal movement

### Boundaries
- [ ] Raft stops at left edge (cannot go off screen)
- [ ] Raft stops at right edge
- [ ] Raft stops at top edge
- [ ] Raft stops at bottom edge

### Focus/Pause
- [ ] Blur window while moving → raft stops
- [ ] Refocus window → raft can move again
- [ ] Minimize window → game pauses
- [ ] Restore window → game resumes

### Performance
- [ ] Game loads in <3 seconds
- [ ] Consistent 60 FPS (check DevTools)
- [ ] Input response <100ms (feels immediate)
- [ ] Can navigate to any position in <5 seconds

### Error Handling
- [ ] Missing asset → colored rectangle fallback (no crash)
- [ ] Rapid key presses → smooth response (no lag)

**All Checks Passing?** → Feature implementation complete! ✅

---

## Next Steps

After verifying the foundation feature works:

1. **Create Tasks**: Run `/speckit.tasks` command to generate implementation tasks
2. **Implement**: Follow tasks to build out the feature
3. **Manual Test**: Use this quickstart guide to verify each task
4. **Commit**: Commit working code to feature branch
5. **Review**: Request code review before merging to main

---

## Configuration Files

### package.json Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "type-check": "tsc --noEmit",
    "lint": "eslint src --ext ts,tsx",
    "lint:fix": "eslint src --ext ts,tsx --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,json}\""
  }
}
```

### tsconfig.json Key Settings

```json
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "esModuleInterop": true
  }
}
```

### vite.config.ts Key Settings

```typescript
import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: 'public',
  build: {
    target: 'es2020',
    outDir: 'dist'
  },
  server: {
    port: 5173,
    open: true
  }
});
```

---

## Resources

### Documentation
- **Phaser 3 API**: https://photonstorm.github.io/phaser3-docs/
- **Phaser 3 Examples**: https://phaser.io/examples
- **TypeScript Handbook**: https://www.typescriptlang.org/docs/
- **Vite Guide**: https://vitejs.dev/guide/

### Project Files
- **Feature Spec**: `specs/001-ocean-raft-foundation/spec.md`
- **Implementation Plan**: `specs/001-ocean-raft-foundation/plan.md`
- **Data Model**: `specs/001-ocean-raft-foundation/data-model.md`
- **API Contracts**: `specs/001-ocean-raft-foundation/contracts/`
- **Constitution**: `.specify/memory/constitution.md`

### Support
- **GitHub Issues**: Report bugs or ask questions
- **Phaser Discord**: https://discord.gg/phaser
- **Project README**: `README.md` in repository root

---

## Success Metrics

After following this quickstart, you should achieve:

| Metric | Target | How to Verify |
|--------|--------|---------------|
| Load Time | <3s | Network tab in DevTools |
| Frame Rate | 60 FPS | Performance tab in DevTools |
| Input Response | <100ms | Add timing logs, feels instant |
| Bundle Size | <5MB | `ls -lh dist/` after build |
| Setup Time | <5 min | Time from clone to first run |

**All Targets Met?** → Quickstart guide validated! ✅

---

**Version**: 1.0.0 | **Feature**: 001-ocean-raft-foundation | **Date**: 2025-11-02
