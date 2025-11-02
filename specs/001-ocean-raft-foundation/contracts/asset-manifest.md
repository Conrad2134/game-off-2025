# API Contract: Asset Manifest

**Type**: JSON Configuration File  
**Location**: `src/data/assets.json`  
**Purpose**: Centralized definition of all game assets (sprites, audio, etc.)  
**Principle**: Constitution Principle IV - Asset Independence

---

## Schema Definition

### Root Object

```typescript
interface AssetManifest {
  sprites: SpriteAssets;
  audio?: AudioAssets;  // Reserved for future features
}
```

**Required Fields**:
- `sprites`: Object mapping asset keys to sprite definitions

**Optional Fields**:
- `audio`: Object mapping asset keys to audio definitions (P2/P3 feature)

---

### SpriteAssets

```typescript
interface SpriteAssets {
  [key: string]: SpriteDefinition;
}
```

**Purpose**: Maps sprite asset keys to their file paths and metadata

**Key Naming Convention**: 
- kebab-case (e.g., `ocean-tile`, `raft`, `player-ship`)
- Descriptive of visual content
- Unique within sprites category

---

### SpriteDefinition

```typescript
interface SpriteDefinition {
  path: string;           // Required: relative path from public/
  width?: number;         // Optional: frame width for sprite sheets
  height?: number;        // Optional: frame height for sprite sheets
  frames?: number;        // Optional: number of frames in sprite sheet
}
```

**Fields**:

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| `path` | string | Yes | Relative path from `public/` directory | `"assets/sprites/ocean-tile.png"` |
| `width` | number | No | Frame width in pixels (for sprite sheets) | `64` |
| `height` | number | No | Frame height in pixels (for sprite sheets) | `32` |
| `frames` | number | No | Total frames in sprite sheet | `8` |

**Validation Rules**:
- `path` must be non-empty string
- `path` must start with `"assets/"`
- `width`, `height`, `frames` must be positive integers if provided
- If any of `width`, `height`, `frames` provided, all three should be provided

---

### AudioAssets (Future)

```typescript
interface AudioAssets {
  [key: string]: AudioDefinition;
}
```

**Purpose**: Maps audio asset keys to their file paths and playback settings

**Status**: Reserved for P2/P3 features (not used in foundation)

---

### AudioDefinition (Future)

```typescript
interface AudioDefinition {
  path: string;           // Required: relative path from public/
  volume?: number;        // Optional: 0-1, default 1.0
  loop?: boolean;         // Optional: default false
}
```

**Status**: Reserved for P2/P3 features (not used in foundation)

---

## Foundation Feature Manifest

**File**: `/Users/connor/git/game-off-2025/src/data/assets.json`

```json
{
  "sprites": {
    "ocean": {
      "path": "assets/sprites/ocean-tile.png"
    },
    "raft": {
      "path": "assets/sprites/raft.png",
      "width": 64,
      "height": 32
    }
  }
}
```

**Assets Defined**:
- `ocean`: Ocean background tile (seamless repeating texture)
- `raft`: Player raft sprite (64x32 pixels)

**Usage**:
```typescript
import assetManifest from './data/assets.json';

// In OceanScene.preload():
this.load.image('ocean', assetManifest.sprites.ocean.path);
this.load.image('raft', assetManifest.sprites.raft.path);
```

---

## Loading Contract

### Phaser Integration

**Loading Pattern**:
```typescript
preload() {
  // Import manifest
  import assetManifest from '@/data/assets.json';
  
  // Register error handler
  this.load.on('loaderror', (file) => {
    console.warn(`Asset load failed: ${file.key}`);
    this.assetErrors.set(file.key, true);
  });
  
  // Load each sprite
  Object.entries(assetManifest.sprites).forEach(([key, def]) => {
    if (def.frames) {
      // Sprite sheet
      this.load.spritesheet(key, def.path, {
        frameWidth: def.width,
        frameHeight: def.height
      });
    } else {
      // Single image
      this.load.image(key, def.path);
    }
  });
}
```

---

### Error Handling

**Missing File on Disk**:
- Phaser fires `loaderror` event
- Scene tracks error in `assetErrors` Map
- Game continues without crashing

**Fallback in create()**:
```typescript
create() {
  if (this.assetErrors.has('raft')) {
    // Use colored rectangle fallback
    this.raft = this.add.rectangle(x, y, 64, 32, 0x8B4513);
  } else {
    // Use loaded sprite
    this.raft = this.add.sprite(x, y, 'raft');
  }
}
```

**Contract**: Missing assets MUST NOT crash game (Principle IV requirement)

---

## Asset Key Constants

**TypeScript Constants** (recommended pattern):

```typescript
// src/constants/assets.ts
export const ASSET_KEYS = {
  OCEAN: 'ocean',
  RAFT: 'raft',
  // Future assets...
} as const;

// Usage in scene:
this.load.image(ASSET_KEYS.OCEAN, assetManifest.sprites.ocean.path);
this.add.sprite(x, y, ASSET_KEYS.RAFT);
```

**Benefits**:
- Type safety (typos caught at compile time)
- Refactoring safety (rename propagates)
- IDE autocomplete support

---

## File Organization Contract

### Asset Directory Structure

```
public/
└── assets/
    ├── sprites/
    │   ├── ocean-tile.png         # Ocean background (seamless tile)
    │   ├── raft.png                # Raft sprite (64x32)
    │   └── placeholder/
    │       ├── ocean-fallback.png  # Blue rectangle (optional)
    │       └── raft-fallback.png   # Brown rectangle (optional)
    ├── audio/                      # Reserved for P2/P3
    │   ├── sfx/
    │   └── music/
    └── fonts/                      # Reserved for P2/P3
```

**Rules**:
- All assets committed to repository (no external CDN in foundation)
- Assets organized by type (sprites, audio, fonts)
- Placeholder directory for development fallbacks (optional)
- Paths in manifest relative to `public/` directory

---

## Validation Contract

### JSON Schema Validation (Optional)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["sprites"],
  "properties": {
    "sprites": {
      "type": "object",
      "patternProperties": {
        "^[a-z-]+$": {
          "type": "object",
          "required": ["path"],
          "properties": {
            "path": { "type": "string", "pattern": "^assets/" },
            "width": { "type": "integer", "minimum": 1 },
            "height": { "type": "integer", "minimum": 1 },
            "frames": { "type": "integer", "minimum": 1 }
          }
        }
      }
    }
  }
}
```

**Validation Enforcement**: Optional (can be added to build process)

---

## Modification Contract

### Adding New Assets

**Process**:
1. Add asset file to appropriate directory under `public/assets/`
2. Add entry to `assets.json` manifest
3. Add constant to `ASSET_KEYS` (if using constants pattern)
4. Load asset in scene's `preload()` method
5. Use asset in scene's `create()` method

**Example** (adding a star collectible):
```json
{
  "sprites": {
    "ocean": { "path": "assets/sprites/ocean-tile.png" },
    "raft": { "path": "assets/sprites/raft.png" },
    "star": { "path": "assets/sprites/star.png", "width": 32, "height": 32 }
  }
}
```

**Backward Compatibility**: New assets added, existing assets unchanged

---

### Removing Assets

**Process**:
1. Remove asset entry from `assets.json`
2. Remove constant from `ASSET_KEYS`
3. Remove load call from `preload()`
4. Remove usage from `create()` and `update()`
5. Delete asset file from disk (optional, can keep for history)

**Breaking Change Warning**: Removing assets is a breaking change if other code references them

---

### Modifying Asset Paths

**Process**:
1. Move asset file to new location
2. Update `path` in `assets.json`
3. No code changes required (code references manifest)

**Non-Breaking**: Path changes are transparent to consuming code

---

## Performance Contract

### Loading Performance

| Metric | Target | Rationale |
|--------|--------|-----------|
| Total manifest size | <1KB | JSON parsing overhead negligible |
| Total asset size (foundation) | <500KB | Meets <5MB bundle target (SC) |
| Asset load time | <3s on broadband | SC-001 requirement |
| Manifest parse time | <10ms | JSON.parse is fast for small files |

**Optimization Strategies** (P2/P3):
- Use texture atlases to combine sprites
- Compress images (PNG optimization)
- Lazy load non-critical assets
- Use sprite sheets for animations

---

### Runtime Performance

**Lookup Performance**: O(1) hash map access (JavaScript object)

**Memory Impact**:
- Manifest object: ~1KB in memory
- Asset textures: Depends on total size, ~1-5MB for foundation

**No Performance Degradation**: Adding entries to manifest does not impact runtime performance

---

## Testing Contract

### Manual Test Scenarios

1. **Valid Manifest**: Load game, verify assets load correctly
2. **Missing Asset File**: Delete `raft.png`, verify fallback rectangle appears
3. **Invalid Path**: Change path to non-existent file, verify error logged but no crash
4. **New Asset**: Add new sprite entry, load and display successfully
5. **Empty Manifest**: Remove all entries, verify game handles gracefully

### Integration Test

```typescript
// Load manifest and verify structure
import assetManifest from '@/data/assets.json';

assert(assetManifest.sprites !== undefined);
assert(assetManifest.sprites.ocean !== undefined);
assert(assetManifest.sprites.ocean.path.startsWith('assets/'));
```

---

## Dependencies

### External Dependencies

- None (pure JSON data file)

### Internal Dependencies

- Consumed by: `src/scenes/ocean-scene.ts` (and future scenes)
- Referenced by: `src/constants/assets.ts` (optional constants file)

### Build System

- Vite automatically includes JSON files in bundle
- TypeScript can import JSON with `resolveJsonModule: true` in `tsconfig.json`

---

## Version

**Contract Version**: 1.0.0  
**Feature**: 001-ocean-raft-foundation  
**Status**: Stable (foundation feature)  
**Breaking Changes**: None (initial contract)

---

## Future Extensions

### P2 Extensions

**Audio Assets**:
```json
{
  "sprites": { ... },
  "audio": {
    "ocean-ambient": {
      "path": "assets/audio/ocean-waves.mp3",
      "volume": 0.5,
      "loop": true
    }
  }
}
```

**Texture Atlases**:
```json
{
  "sprites": {
    "game-atlas": {
      "path": "assets/sprites/game-atlas.png",
      "atlas": "assets/sprites/game-atlas.json"
    }
  }
}
```

**Multiple Asset Environments** (dev vs prod):
- Separate manifests for different builds
- Low-res assets for testing, high-res for production

**Backward Compatibility**: All extensions additive, foundation contract unchanged
