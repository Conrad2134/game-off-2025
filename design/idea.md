# Spirit of the Wayfinder 🌊
*A GitHub Game Off 2025 entry inspired by Moana’s oceanic adventure and the theme “WAVES.”*

---

## 🎯 Overview

**Spirit of the Wayfinder** is a 2D pixel-art adventure game built with **Phaser + TypeScript**, designed to be accessible for both toddlers and adults.  
You play as a young wayfinder whose island is slowly dying — the seas darken, crops fade, and coral reefs lose their color.  
To save your home, you must sail beyond the reef, rediscover lost traditions, and restore balance to the ocean.

Each voyage expands your world: new islands, new crew, new challenges.  
You return home stronger each time — with better boats, deeper bonds, and pieces of the ocean’s heart.

---

## 🧭 Core Loop

1. **Island Hub (Home Scene)**  
   - Explore the island, talk to villagers, gather resources, and receive quests.  
   - Manage upgrades to your raft and view story progression.  

2. **Sailing Scene (Overworld)**  
   - Steer your boat across an endless ocean, collecting driftwood, shells, and stars.  
   - Random events (storms, spirits, creatures) appear, triggering mini-games.  

3. **Mini-Game Scenes (Challenges)**  
   - Each island or encounter has a short, focused challenge representing a lost art or trial.  
   - Success earns resources, crew members, or narrative progress.  

4. **Return Home (Upgrade & Story Progression)**  
   - Bring your findings back to the island.  
   - Heal the land, unlock new sails or crew, and prepare for your next voyage.

---

## 🪶 Story Outline

### Act 1 – The Call  
- Life on the island is peaceful until a blight spreads across the reefs.  
- The village elder urges you to venture beyond the reef to restore the *Heartstone*.  
- You learn to patch your raft and set sail for the first time.

### Act 2 – The Trials  
- Visit distant islands, each teaching an element of wayfinding:  
  - **Wind Totem** – Learn to read currents.  
  - **Star Totem** – Trace constellations.  
  - **Sea Totem** – Sing with the waves.  
- Recruit crew members who offer unique bonuses.  
- Face storms, collect sacred relics, and grow your ship.

### Act 3 – The Return  
- A final voyage through the darkest waters restores the ocean’s spirit.  
- You return home with the Heartstone and watch the island bloom again.

---

## ⚓ Core Gameplay Components

### 🏝️ Island Hub
- Point-and-click/tap exploration.  
- Simple “zones” (Dock, Village, Hut) with interactive NPCs.  
- Dialogue is JSON-driven; each NPC has a name, portrait, and short dialogue tree.  
- Upgrades managed via dock interface:  
  - **Hull Strength** – withstand storms  
  - **Sails** – faster travel  
  - **Crew Slots** – additional helpers  
  - **Decorations** – cosmetic upgrades

### 🛶 Sailing Scene
- Top-down or slight isometric ocean view.  
- Smooth parallax background for waves and clouds.  
- Controls:  
  - Hold/tap left / right to steer  
  - Hold forward to accelerate  
- Collectibles float across the surface (driftwood, shells, glowing orbs).  
- Random encounters open mini-games.

### 🎮 Mini-Games
Each mini-game lasts 30–60 seconds and is visually distinct but mechanically simple.

| Name | Type | Description | Reward |
|------|------|--------------|---------|
| **Star Map** | Puzzle | Connect stars in correct order before time runs out. | Star Fragments |
| **Song of the Sea** | Rhythm | Tap or press in time with the melody to calm storms. | Spirit Energy |
| **Currents** | Physics | Drag rocks to redirect water flow and reach the exit. | Coral Shards |
| **Spirit Catch** | Reflex | Catch glowing spirits drifting on waves. | Crew Upgrade |

Each island or encounter features one mini-game. Success improves your resources or narrative progression.

---

## 🧩 Progression & Systems

### Resources
- **Wood** – used to upgrade hull  
- **Shells** – currency for trading  
- **Spirit Energy** – unlocks abilities  
- **Star Fragments** – story progression items  

### Upgrades
Each boat tier improves stats and visuals:
1. **Raft** – basic, slow, fragile  
2. **Canoe** – moderate speed, first crew slot  
3. **Twin Canoe** – faster travel, small hold  
4. **Great Wayfinder** – large, fully crewed ship  

### Crew
Each crew member adds a passive buff (e.g., faster collection, bonus energy gain).  
Crew data stored as:
```ts
{
  name: string;
  bonusType: 'speed' | 'collection' | 'defense' | 'charm';
  bonusValue: number;
  dialogue: string[];
}
