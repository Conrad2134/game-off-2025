# Ocean Raft Foundation

Submission for GitHub Game Off 2025

## Description

A browser-based game built with Phaser 3, TypeScript, and Vite. Navigate your raft across an animated ocean using keyboard controls.

## Features

- 🌊 Animated ocean scene with scrolling waves
- 🚣 Player-controlled raft with smooth 4-directional movement
- ⌨️ Keyboard controls (Arrow keys or WASD)
- 📱 Responsive viewport scaling
- 🎮 60 FPS gameplay with <100ms input response

## Prerequisites

- Node.js 18.x or higher
- npm 9.x or higher

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd game-off-2025

# Install dependencies
npm install
```

## Development

```bash
# Start development server
npm run dev

# Open http://localhost:5173 in your browser
```

## Building for Production

```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

## Controls

- **Arrow Keys** or **WASD**: Move raft in four directions
- Press two keys simultaneously for diagonal movement
- Release keys to stop movement

## Project Structure

```
game-off-2025/
├── src/
│   ├── scenes/         # Phaser game scenes
│   ├── entities/       # Game entities (Raft, etc.)
│   ├── data/           # Asset manifests and data
│   ├── types/          # TypeScript type definitions
│   └── main.ts         # Game entry point
├── public/
│   └── assets/         # Game assets (sprites, audio)
├── specs/              # Feature specifications
└── design/             # Design documents
```

## Technical Stack

- **Engine**: Phaser 3.80+
- **Language**: TypeScript 5.x (strict mode)
- **Build Tool**: Vite 5.x
- **Package Manager**: npm

## Development Scripts

```bash
npm run dev           # Start dev server with HMR
npm run build         # Build for production
npm run preview       # Preview production build
npm run type-check    # Check TypeScript types
npm run lint          # Run ESLint
npm run lint:fix      # Fix ESLint issues
npm run format        # Format code with Prettier
```

## License

See [LICENSE](LICENSE) file for details.
