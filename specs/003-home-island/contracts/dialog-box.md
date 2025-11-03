# Contract: DialogBox Component

**Feature**: 003-home-island  
**Date**: November 3, 2025  
**Type**: UI Component Contract

## Overview

The `DialogBox` is a reusable UI component that displays NPC dialog and messages as an overlay. It handles text rendering, background display, input for dismissal, and animation (optional). The component blocks player movement while active.

---

## Class Definition

```typescript
export class DialogBox extends Phaser.GameObjects.Container {
  constructor(
    scene: Phaser.Scene,
    config?: DialogBoxConfig
  );
  
  show(message: string, speakerName?: string): void;
  hide(): void;
  isVisible(): boolean;
  update(delta: number): void;
  destroy(): void;
}
```

---

## Configuration

### DialogBoxConfig

```typescript
interface DialogBoxConfig {
  // Position
  x?: number; // Default: 50
  y?: number; // Default: scene.height - 200
  
  // Dimensions
  width?: number; // Default: scene.width - 100
  height?: number; // Default: 150
  
  // Appearance
  backgroundColor?: number; // Default: 0x000000
  backgroundAlpha?: number; // Default: 0.8
  borderRadius?: number; // Default: 10
  borderColor?: number; // Default: 0xffffff
  borderWidth?: number; // Default: 3
  
  // Text styling
  fontSize?: string; // Default: '20px'
  fontColor?: string; // Default: '#ffffff'
  fontFamily?: string; // Default: 'Arial'
  textPadding?: number; // Default: 20
  wordWrapWidth?: number; // Default: width - (textPadding * 2)
  
  // Speaker name
  showSpeakerName?: boolean; // Default: true
  speakerFontSize?: string; // Default: '18px'
  speakerColor?: string; // Default: '#ffdd00'
  
  // Animation
  enableFadeIn?: boolean; // Default: false (immediate for P1)
  fadeInDuration?: number; // Default: 200ms
  enableFadeOut?: boolean; // Default: false
  fadeOutDuration?: number; // Default: 200ms
  
  // Behavior
  dismissOnEnter?: boolean; // Default: true
  autoHideDelay?: number; // Default: null (manual dismiss only)
}
```

**Default Configuration:**
```typescript
{
  x: 50,
  y: 400, // Assumes 600px height, adjust dynamically
  width: 700,
  height: 150,
  backgroundColor: 0x000000,
  backgroundAlpha: 0.8,
  borderRadius: 10,
  borderColor: 0xffffff,
  borderWidth: 3,
  fontSize: '20px',
  fontColor: '#ffffff',
  fontFamily: 'Arial',
  textPadding: 20,
  showSpeakerName: true,
  speakerFontSize: '18px',
  speakerColor: '#ffdd00',
  enableFadeIn: false,
  enableFadeOut: false,
  dismissOnEnter: true,
  autoHideDelay: null
}
```

---

## Public API

### Constructor

#### `constructor(scene, config?)`

Creates a dialog box instance.

**Parameters:**
- `scene` (Phaser.Scene): Parent scene
- `config` (DialogBoxConfig, optional): Configuration options

**Behavior:**
- Create container to hold all UI elements
- Create background graphics
- Create speaker name text (if enabled)
- Create message text
- Set depth to 1000 (above all game objects)
- Initially hidden

**Example:**
```typescript
create(): void {
  this.dialogBox = new DialogBox(this, {
    y: this.cameras.main.height - 200,
    width: this.cameras.main.width - 100
  });
}
```

---

### Show Dialog

#### `show(message, speakerName?): void`

Displays the dialog box with specified message.

**Parameters:**
- `message` (string): Dialog text to display
- `speakerName` (string, optional): Name of speaker for display

**Behavior:**
1. Set message text with word wrap
2. Set speaker name (if provided and enabled)
3. Make container visible
4. Set `isVisible` state to true
5. Emit 'dialog-opened' event on scene
6. Apply fade-in animation (if enabled)

**Example:**
```typescript
handleNPCInteraction(npc: StationaryNPC): void {
  this.dialogBox.show(
    npc.dialogContent.greeting,
    npc.name || 'Villager'
  );
}
```

---

### Hide Dialog

#### `hide(): void`

Hides the dialog box and resumes gameplay.

**Behavior:**
1. Make container invisible (or trigger fade-out)
2. Set `isVisible` state to false
3. Clear message text
4. Clear speaker name
5. Emit 'dialog-closed' event on scene

**Example:**
```typescript
update(): void {
  if (this.dialogBox.isVisible() && Phaser.Input.Keyboard.JustDown(this.enterKey)) {
    this.dialogBox.hide();
  }
}
```

---

### Check Visibility

#### `isVisible(): boolean`

Returns whether the dialog box is currently visible.

**Returns:** `boolean` - True if visible

**Use Case:** Check before allowing player movement

**Example:**
```typescript
update(): void {
  // Skip player movement if dialog is open
  if (this.dialogBox.isVisible()) {
    return;
  }
  
  this.player.update(this.cursors, this.wasd);
}
```

---

### Update

#### `update(delta): void`

Called each frame for animations or auto-hide logic.

**Parameters:**
- `delta` (number): Time since last frame in milliseconds

**Behavior:**
- Update fade animations (if enabled)
- Decrement auto-hide timer (if configured)
- Trigger hide() if auto-hide timer expires

**Example:**
```typescript
// In scene update loop
update(time: number, delta: number): void {
  this.dialogBox.update(delta);
}
```

---

### Cleanup

#### `destroy(): void`

Destroys the dialog box and all child elements.

**Behavior:**
- Destroy all child game objects (graphics, text)
- Remove from scene
- Call parent Container.destroy()

---

## Layout Structure

### Visual Hierarchy

```
DialogBox Container (depth: 1000)
├── Background Graphics
│   └── Rounded rectangle with border
├── Speaker Name Text (optional)
│   └── Positioned at top-left with padding
└── Message Text
    └── Positioned below speaker name with word wrap
```

### Coordinate System

```
┌─────────────────────────────────────────┐
│  [Speaker Name]                         │ ← y + textPadding
│                                         │
│  Dialog message text goes here with    │ ← y + textPadding + speakerHeight + 10
│  automatic word wrapping enabled to    │
│  fit within the dialog box width.      │
│                                         │
└─────────────────────────────────────────┘
```

---

## Implementation Details

### Background Rendering

```typescript
private createBackground(): void {
  this.background = this.scene.add.graphics();
  
  // Fill
  this.background.fillStyle(this.config.backgroundColor, this.config.backgroundAlpha);
  this.background.fillRoundedRect(
    0, 0,
    this.config.width,
    this.config.height,
    this.config.borderRadius
  );
  
  // Border
  if (this.config.borderWidth > 0) {
    this.background.lineStyle(
      this.config.borderWidth,
      this.config.borderColor,
      1.0
    );
    this.background.strokeRoundedRect(
      0, 0,
      this.config.width,
      this.config.height,
      this.config.borderRadius
    );
  }
  
  this.add(this.background);
}
```

---

### Text Rendering

```typescript
private createText(): void {
  const padding = this.config.textPadding;
  
  // Speaker name (optional)
  if (this.config.showSpeakerName) {
    this.speakerText = this.scene.add.text(
      padding,
      padding,
      '',
      {
        fontSize: this.config.speakerFontSize,
        color: this.config.speakerColor,
        fontFamily: this.config.fontFamily,
        fontStyle: 'bold'
      }
    );
    this.add(this.speakerText);
  }
  
  // Message text
  const messageY = this.config.showSpeakerName 
    ? padding + 30  // Below speaker name
    : padding;
  
  this.messageText = this.scene.add.text(
    padding,
    messageY,
    '',
    {
      fontSize: this.config.fontSize,
      color: this.config.fontColor,
      fontFamily: this.config.fontFamily,
      wordWrap: {
        width: this.config.wordWrapWidth || (this.config.width - padding * 2)
      }
    }
  );
  this.add(this.messageText);
}
```

---

### Show Implementation

```typescript
show(message: string, speakerName?: string): void {
  // Set text content
  this.messageText.setText(message);
  
  if (this.speakerText && speakerName) {
    this.speakerText.setText(speakerName);
  }
  
  // Make visible
  this.setVisible(true);
  this.visible = true;
  
  // Emit event
  this.scene.events.emit('dialog-opened', {
    message,
    speakerName: speakerName || 'Unknown'
  });
  
  // Animation (if enabled)
  if (this.config.enableFadeIn) {
    this.setAlpha(0);
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration: this.config.fadeInDuration,
      ease: 'Power2'
    });
  }
}
```

---

### Hide Implementation

```typescript
hide(): void {
  if (this.config.enableFadeOut) {
    // Fade out then hide
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: this.config.fadeOutDuration,
      ease: 'Power2',
      onComplete: () => {
        this.setVisible(false);
        this.visible = false;
        this.clearContent();
        this.scene.events.emit('dialog-closed');
      }
    });
  } else {
    // Immediate hide
    this.setVisible(false);
    this.visible = false;
    this.clearContent();
    this.scene.events.emit('dialog-closed');
  }
}

private clearContent(): void {
  this.messageText.setText('');
  if (this.speakerText) {
    this.speakerText.setText('');
  }
}
```

---

## Input Handling

### Enter Key Dismiss

Dialog dismissal is typically handled by the parent scene:

```typescript
// In HomeIslandScene.update()
update(time: number, delta: number): void {
  if (this.dialogBox.isVisible()) {
    // Block normal gameplay
    this.player.body.setVelocity(0, 0);
    
    // Handle dismiss
    if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
      this.dialogBox.hide();
    }
    
    return; // Skip rest of update
  }
  
  // Normal gameplay updates...
}
```

---

## Events

### Emitted Events

The dialog box emits events through the parent scene's event emitter:

#### `dialog-opened`

**Payload:**
```typescript
{
  message: string;
  speakerName: string;
}
```

#### `dialog-closed`

**Payload:** None

---

## Responsive Design

### Adapting to Screen Size

```typescript
// Adjust position based on scene dimensions
create(): void {
  const sceneWidth = this.cameras.main.width;
  const sceneHeight = this.cameras.main.height;
  
  this.dialogBox = new DialogBox(this, {
    x: 50,
    y: sceneHeight - 200,
    width: sceneWidth - 100,
    height: Math.min(150, sceneHeight * 0.25) // Max 25% of screen height
  });
}
```

---

## Accessibility

### Text Readability

- **Contrast Ratio**: Background (black, 0.8 alpha) vs. white text provides high contrast
- **Font Size**: 20px default is readable on most screens
- **Word Wrap**: Ensures text fits without horizontal scrolling
- **Speaker Name**: Yellow color distinguishes from message text

### Future Enhancements (P3)

- Font size scaling based on screen resolution
- High-contrast mode option
- Screen reader support (announce text via aria-live)

---

## Performance

### Targets

- **Render Time**: <1ms per frame
- **Memory**: <50KB per instance
- **Text Rendering**: Uses Phaser's built-in text renderer (hardware-accelerated when possible)

### Optimization Notes

- Container depth set to 1000 ensures single render layer
- Graphics object reused (not recreated on each show)
- Text objects reused (setText() instead of destroy/recreate)

---

## Testing

### Manual Test Scenarios

1. **Basic Display**
   - Show dialog → Verify background, text, speaker name appear
   - Hide dialog → Verify all elements disappear

2. **Long Text**
   - Show message exceeding box width → Verify word wrap
   - Show message exceeding box height → Verify clipping or scrolling

3. **Rapid Open/Close**
   - Spam Enter key → Verify no flickering or state errors

4. **Multiple Dialogs**
   - Open dialog, hide, open different dialog → Verify previous content cleared

---

## Error Handling

### Empty Message

```typescript
show(message: string, speakerName?: string): void {
  if (!message || message.trim() === '') {
    console.warn('DialogBox.show(): Empty message provided');
    message = '...'; // Default placeholder
  }
  
  // Continue with display
}
```

### Null Scene Reference

```typescript
constructor(scene: Phaser.Scene, config?: DialogBoxConfig) {
  if (!scene) {
    throw new Error('DialogBox requires a valid Phaser.Scene');
  }
  
  super(scene, config?.x || 0, config?.y || 0);
  // ...
}
```

---

## Future Enhancements (P2/P3)

### Dialog Options

Support for multiple-choice dialogs:

```typescript
interface DialogOption {
  text: string;
  callback: () => void;
}

showWithOptions(message: string, options: DialogOption[]): void;
```

### Character Portraits

Display NPC sprite/portrait next to text:

```typescript
interface DialogBoxConfig {
  showPortrait?: boolean;
  portraitSize?: { width: number; height: number };
  portraitPosition?: 'left' | 'right';
}
```

### Typewriter Effect

Animate text appearing character-by-character:

```typescript
interface DialogBoxConfig {
  enableTypewriter?: boolean;
  typewriterSpeed?: number; // characters per second
}
```

---

## Dependencies

### Internal
- None (self-contained component)

### External
- `Phaser.GameObjects.Container` - Base class
- `Phaser.GameObjects.Graphics` - Background rendering
- `Phaser.GameObjects.Text` - Text rendering
- `Phaser.Tweens` - Fade animations (optional)

---

## Example Usage

### Complete Integration

```typescript
// In HomeIslandScene

create(): void {
  // Create dialog box
  this.dialogBox = new DialogBox(this, {
    x: 50,
    y: this.cameras.main.height - 200,
    width: this.cameras.main.width - 100,
    height: 150,
    showSpeakerName: true,
    enableFadeIn: false, // P1: No animations
    dismissOnEnter: true
  });
  
  // Listen for events
  this.events.on('dialog-opened', () => {
    console.log('Dialog opened - blocking gameplay');
  });
  
  this.events.on('dialog-closed', () => {
    console.log('Dialog closed - resuming gameplay');
  });
}

update(time: number, delta: number): void {
  // Update dialog animations
  this.dialogBox.update(delta);
  
  // Handle dialog state
  if (this.dialogBox.isVisible()) {
    // Block player movement
    this.player.body.setVelocity(0, 0);
    
    // Handle dismiss
    if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
      this.dialogBox.hide();
    }
    
    return; // Skip normal updates
  }
  
  // Normal gameplay...
}

// NPC interaction
handleNPCInteraction(npc: StationaryNPC): void {
  const dialogData = this.cache.json.get('dialogues')[npc.npcType];
  
  this.dialogBox.show(
    dialogData.greeting,
    dialogData.name
  );
}
```

---

## Version History

- **v1.0.0** (2025-11-03): Initial contract
  - Basic show/hide functionality
  - Text rendering with word wrap
  - Speaker name display
  - Container-based architecture
  - Event system
  - No animations (P1)

---

## See Also

- [home-island-scene.md](./home-island-scene.md) - Scene contract
- [interaction-system.md](./interaction-system.md) - Interaction system
- [data-model.md](../data-model.md) - Dialog data structures
