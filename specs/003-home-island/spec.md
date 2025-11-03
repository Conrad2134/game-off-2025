# Feature Specification: Home Island Scene

**Feature Branch**: `003-home-island`  
**Created**: November 3, 2025  
**Status**: Draft  
**Input**: User description: "Add a scene for the home island where the user character will walk around on the beach / just in land and be able to talk to other characters / stalls where things can happen. Include a scene designed like the ocean scene with a sand beach and adjacent ocean. Include characters at various locations that you can't move through. When you are next to them and hit enter then you begin a dialog with them. At first, this is just a Hello message from them. 2d movement for the character. Include some NPCs that just walk around. This scene is what will be loaded after you hit start on the main screen."

## Clarifications

### Session 2025-11-03

- Q: The spec mentions "interaction range" for NPCs and stalls but doesn't define the exact distance. This affects both collision detection implementation and player experience. → A: Within 1.5 tiles radius
- Q: The edge cases ask about handling simultaneous interactions with multiple NPCs/stalls and prioritization, but there's no resolution strategy defined. This is critical for implementation. → A: Nearest entity by distance calculation
- Q: Dialog dismissal mechanism is mentioned but not clearly defined. The spec says "Enter or designated key" which leaves ambiguity about the actual implementation. → A: Same key (Enter) opens and closes dialog
- Q: Wandering NPC behavior needs clarification. The spec mentions "paths or random patterns" but doesn't specify which approach to implement, which significantly affects pathfinding complexity. → A: Simple random wandering (direction changes)
- Q: The spec mentions visual indication when adjacent to interactables (FR-019) but marks it as optional. This affects UX discoverability significantly. → A: Include visual indicator (e.g., icon/highlight)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Explore Home Island (Priority: P1)

As a player, I want to freely walk around the home island beach and inland areas using 2D movement, so that I can explore the environment and discover interactive elements.

**Why this priority**: This is the foundational mechanic that enables all other island interactions. Without free movement, the player cannot engage with NPCs, stalls, or other features.

**Independent Test**: Can be fully tested by loading the home island scene after clicking "Start", using directional controls to move the character in all directions, and verifying smooth 2D movement with proper boundaries. Delivers a complete exploration experience even without NPCs or dialog.

**Acceptance Scenarios**:

1. **Given** the player clicks "Start" on the main menu, **When** the game loads, **Then** the home island scene is displayed with the player character visible on the beach
2. **Given** the player is on the home island, **When** the player uses directional controls (WASD or arrow keys), **Then** the character moves in all four directions (up, down, left, right) with smooth animation
3. **Given** the player is exploring, **When** the player reaches the edge of the walkable area, **Then** the character stops moving and cannot pass through boundaries
4. **Given** the player is on the home island, **When** viewing the scene, **Then** a sand beach area and adjacent ocean are visible in the background
5. **Given** the player is moving around, **When** the player encounters terrain obstacles (rocks, trees, water), **Then** the character cannot walk through them and collision detection works correctly

---

### User Story 2 - Interact with Stationary NPCs (Priority: P2)

As a player, I want to approach stationary NPCs and initiate dialog by pressing Enter, so that I can receive information, quests, or engage in conversations.

**Why this priority**: This adds the primary interaction mechanic for the island hub. Without dialog interactions, the island is just empty space. This is core to the social/narrative aspect of the game.

**Independent Test**: Can be tested by placing NPCs at various locations, walking the character adjacent to them, pressing Enter, and verifying a dialog message appears. Delivers a complete interaction experience with initial "Hello" messages.

**Acceptance Scenarios**:

1. **Given** the player is on the home island, **When** viewing the scene, **Then** multiple stationary NPCs are visible at various locations around the beach and inland areas
2. **Given** the player approaches a stationary NPC, **When** the character is adjacent to the NPC, **Then** the player cannot walk through the NPC (collision detection active)
3. **Given** the player is adjacent to a stationary NPC, **When** the player presses Enter, **Then** a dialog box appears with a message from that NPC
4. **Given** a dialog box is open, **When** the dialog shows an initial greeting (e.g., "Hello!"), **Then** the message is clearly readable with appropriate formatting
5. **Given** a dialog is active, **When** the player presses Enter, **Then** the dialog box closes and the player can resume movement
6. **Given** the player interacts with different NPCs, **When** pressing Enter near each one, **Then** each NPC can display a unique "Hello" message

---

### User Story 3 - Interact with Stalls (Priority: P2)

As a player, I want to approach stalls and interact with them using Enter, so that I can access services, shops, or other gameplay features in the future.

**Why this priority**: Stalls provide points of interest and future functionality hooks (shops, upgrades, quests). This establishes the infrastructure for future economic/progression systems while maintaining similar interaction patterns to NPCs.

**Independent Test**: Can be tested by placing stall objects at designated locations, walking adjacent to them, pressing Enter, and verifying interaction feedback occurs. Initially shows simple messages similar to NPC interactions.

**Acceptance Scenarios**:

1. **Given** the player is on the home island, **When** viewing the scene, **Then** multiple stalls are visible at designated locations (e.g., market area, dock)
2. **Given** the player approaches a stall, **When** the character is adjacent to the stall, **Then** the player cannot walk through the stall structure
3. **Given** the player is adjacent to a stall, **When** the player presses Enter, **Then** an interaction occurs (initially showing a message like "Merchant's Stall - Coming Soon!")
4. **Given** different stall types exist, **When** interacting with each, **Then** each stall can display unique initial messages or placeholder content

---

### User Story 4 - Observe Wandering NPCs (Priority: P3)

As a player, I want to see NPCs walking around the island following their own paths, so that the island feels alive and inhabited rather than static.

**Why this priority**: This enhances immersion and makes the island feel more dynamic, but isn't essential for core gameplay. The island functions fully with only stationary NPCs.

**Independent Test**: Can be tested by observing NPCs moving autonomously through the island following predefined or random paths, and verifying collision detection prevents them from walking through the player, objects, or boundaries.

**Acceptance Scenarios**:

1. **Given** the player is on the home island, **When** observing the scene, **Then** some NPCs are seen walking around using random wandering behavior with periodic direction changes
2. **Given** a wandering NPC is moving, **When** the NPC encounters an obstacle or boundary, **Then** the NPC changes direction appropriately
3. **Given** a wandering NPC approaches the player, **When** they collide, **Then** the NPC treats the player as an obstacle and navigates around or stops
4. **Given** wandering NPCs are present, **When** the player approaches one, **Then** the NPC continues its movement pattern (does not become interactable unless adjacent and player presses Enter)

---

### User Story 5 - Navigate Between Scenes (Priority: P2)

As a player, I want to transition from the home island to ocean navigation mini-games and back, so that I can engage with different gameplay phases seamlessly.

**Why this priority**: This connects the home island hub to the rest of the game flow. Without scene transitions, the island is isolated and cannot serve its purpose as a central hub.

**Independent Test**: Can be tested by triggering a scene transition from the home island to the ocean scene (via designated trigger area or NPC interaction), completing or exiting the ocean scene, and returning to the home island with state preserved.

**Acceptance Scenarios**:

1. **Given** the player is on the home island, **When** the player reaches a designated departure point (e.g., dock, boat), **Then** a prompt or interaction allows the player to begin ocean navigation
2. **Given** the player initiates ocean navigation, **When** the transition occurs, **Then** the ocean scene loads smoothly with appropriate fade or transition effect
3. **Given** the player completes or exits the ocean navigation mini-game, **When** returning to the home island, **Then** the home island scene loads with the player character in an appropriate location (e.g., returning to the dock)
4. **Given** the player has collected shells in ocean navigation, **When** returning to the home island, **Then** the shell count persists and is available for use

---

### Edge Cases

- What happens when the player tries to interact with an NPC while not adjacent (from a distance)? → No interaction occurs; player must be within 1.5 tiles
- How does the system handle simultaneous interactions if the player is adjacent to multiple NPCs/stalls? → System prioritizes the nearest entity by distance calculation
- What happens if a wandering NPC walks between the player and a stationary NPC during interaction? → Dialog continues uninterrupted; wandering NPC treats dialog participants as obstacles
- How does dialog display respond to different screen sizes and resolutions?
- What happens when wandering NPCs get stuck in corners or trapped by other NPCs?
- How does the game handle rapid Enter key presses (interaction spam)?
- What happens if the player moves away from an NPC while a dialog is still open?
- How does the system prioritize which NPC/stall to interact with if the player is adjacent to multiple interactive elements?
- What happens if the player exits the game while on the home island?
- How does the scene handle the transition back from ocean navigation if the player failed the mini-game?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST load the home island scene immediately after the player clicks "Start" on the main menu
- **FR-002**: System MUST allow player character to move in all four directions (up, down, left, right) using keyboard controls (WASD and/or arrow keys)
- **FR-003**: System MUST render a 2D environment with distinct beach (sand) area and adjacent ocean visible in the scene
- **FR-004**: System MUST implement collision detection that prevents the player character from walking through boundaries, terrain obstacles, NPCs, and stalls
- **FR-005**: System MUST place multiple stationary NPCs at various locations around the beach and inland areas
- **FR-006**: System MUST detect when the player character is within interaction range (1.5 tiles radius) of an NPC or stall
- **FR-007**: System MUST allow the player to initiate interaction with NPCs or stalls within range by pressing the Enter key
- **FR-007a**: System MUST prioritize interaction with the nearest entity (by distance calculation) when multiple NPCs/stalls are within range
- **FR-008**: System MUST display a dialog box with a message when interaction is initiated with an NPC
- **FR-009**: System MUST support unique initial greeting messages (e.g., "Hello!") for each NPC
- **FR-010**: System MUST allow the player to dismiss/close dialog boxes by pressing Enter key
- **FR-011**: System MUST prevent player character movement while a dialog box is open
- **FR-012**: System MUST place multiple stalls at designated locations on the island
- **FR-013**: System MUST treat stalls as solid objects that the player cannot walk through
- **FR-014**: System MUST support interaction with stalls similar to NPCs, initially displaying placeholder messages
- **FR-015**: System MUST spawn wandering NPCs that move autonomously using simple random wandering with periodic direction changes
- **FR-016**: System MUST implement collision detection for wandering NPCs preventing them from walking through boundaries, obstacles, other NPCs, and the player
- **FR-017**: System MUST make wandering NPCs navigate around obstacles or change direction when encountering them
- **FR-018**: System MUST provide visual distinction between stationary NPCs, wandering NPCs, stalls, and the player character
- **FR-019**: System MUST provide visual indication (icon or highlight) when the player is within interaction range (1.5 tiles) of an interactable NPC or stall
- **FR-020**: System MUST support scene transition from home island to ocean navigation mini-game via designated trigger area or interaction
- **FR-021**: System MUST return the player to the home island scene after ocean navigation mini-game completes (success or failure)
- **FR-022**: System MUST persist player state (shell count, progress) when transitioning between home island and other scenes
- **FR-023**: System MUST position the player character at an appropriate spawn point when loading the home island scene (initial spawn or return from ocean)

### Key Entities

- **Player Character**: Represents the player's avatar with position, movement direction, movement speed, and interaction state (can interact, in dialog, moving)
- **Stationary NPC**: Represents non-player characters fixed at specific locations, including position, collision bounds, interaction range (1.5 tiles), dialog content (initially simple greetings), and visual appearance/sprite
- **Wandering NPC**: Represents mobile non-player characters with position, random wandering behavior (periodic direction changes), movement speed, collision bounds, and interaction capability (may or may not be interactable)
- **Stall**: Represents interactive structures/objects at fixed locations, including position, collision bounds, interaction range (1.5 tiles), stall type (e.g., merchant, quest-giver), and placeholder content
- **Dialog System**: Represents conversation state including current speaker (NPC reference), message content, display state (open/closed), and dismissal mechanism
- **Home Island Scene**: Represents the overall environment including terrain layout (beach, inland, ocean), boundary definitions, spawn points (initial, return from ocean), and collection of NPCs/stalls
- **Scene State**: Represents the current gameplay context including active scene (home island, ocean, etc.), player inventory (shells), and transition triggers

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Home island scene loads within 2 seconds after clicking "Start" on the main menu
- **SC-002**: Player character responds to directional input within 50 milliseconds for smooth movement feel
- **SC-003**: Collision detection prevents 100% of attempts to walk through NPCs, stalls, and boundaries
- **SC-004**: Players successfully locate and interact with at least 3 different NPCs within their first 2 minutes on the island
- **SC-005**: Dialog boxes appear within 100 milliseconds of pressing Enter when adjacent to an NPC
- **SC-006**: 90% of players understand the interaction mechanic (approaching and pressing Enter) without external instruction
- **SC-007**: Wandering NPCs move smoothly at a consistent speed without getting stuck or exhibiting unnatural behavior
- **SC-008**: Scene transition from home island to ocean navigation completes within 1 second with no visual glitches
- **SC-009**: Player state (shell count) persists correctly across 100% of scene transitions with no data loss
- **SC-010**: The home island feels inhabited and lively with at least 5 total NPCs (combination of stationary and wandering)
- **SC-011**: Players can distinguish between interactable NPCs/stalls and non-interactable environment elements 95% of the time via visual indicators
- **SC-012**: Visual interaction indicators appear within 100 milliseconds when the player enters interaction range
- **SC-013**: The beach and ocean visuals create a cohesive island atmosphere that players find visually appealing (target: 70% positive feedback)
