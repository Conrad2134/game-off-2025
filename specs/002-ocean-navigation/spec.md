# Feature Specification: Ocean Navigation Mini-Game

**Feature Branch**: `002-ocean-navigation`  
**Created**: November 3, 2025  
**Status**: Draft  
**Input**: User description: "Enhance the ocean scene gameplay so that the user needs to move to avoid bad things like rocks and big waves and storms, and collect good things like seashells. This mini-game will be used after leaving the home island (not in scope) and before arriving at the destination island / quest (not in scope). The number of shells collected will be saved and can be used later."

## Clarifications

### Session 2025-11-03

- Q: What damage model should the raft use? → A: Damage accumulates with 3 hits causing failure and return to home island. Players can collect floating wood to restore 1 health point per wood piece.
- Q: How should hazards and collectibles be distributed in the ocean? → A: Procedurally generated with difficulty scaling (random but balanced based on distance/progress).
- Q: How does the ocean viewport move during navigation? → A: Auto-scrolling rightward at constant speed with objects moving right-to-left across screen. Player can only steer vertically (up/down) and drift backward naturally. Timed completion after 1-2 minutes.
- Q: What happens when the player fails the mini-game? → A: Return to home island, must retry from beginning with full health restored.
- Q: Do collected seashells persist if the player fails? → A: Shells are lost on failure (only saved on successful completion).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Navigate Ocean Waters (Priority: P1)

As a player, I want to steer my raft through ocean waters to reach the destination island safely, so that I can progress through the game.

**Why this priority**: This is the core mechanic that enables the player to move between islands. Without basic navigation, the mini-game cannot function.

**Independent Test**: Can be fully tested by launching the mini-game after leaving an island, using controls to steer the raft, and reaching the destination island. Delivers a complete traversal experience even without obstacles or collectibles.

**Acceptance Scenarios**:

1. **Given** the player has left the home island, **When** the ocean navigation mini-game begins, **Then** the player sees their raft in the ocean with visible controls to steer
2. **Given** the player is navigating the ocean, **When** the player uses vertical controls (up/down), **Then** the raft steers vertically with responsive feedback while auto-scrolling rightward
3. **Given** the player is navigating toward the destination, **When** the player reaches the destination island, **Then** the mini-game ends and the player proceeds to the next game phase

---

### User Story 2 - Avoid Ocean Hazards (Priority: P2)

As a player, I want to avoid dangerous obstacles like rocks, big waves, and storms while navigating, so that I can keep my raft intact and avoid failure.

**Why this priority**: This adds the primary challenge element to the mini-game. Without obstacles, there's no skill requirement or engagement beyond basic steering.

**Independent Test**: Can be tested by spawning hazards in the ocean and observing collision detection and consequences when the player hits or successfully avoids them.

**Acceptance Scenarios**:

1. **Given** the player is navigating the ocean, **When** rocks appear in the path, **Then** the player can see them clearly and steer to avoid them
2. **Given** the player's raft collides with a rock, **When** the collision occurs, **Then** the player receives visual/audio feedback indicating damage or penalty
3. **Given** the player encounters big waves, **When** the waves approach, **Then** the raft experiences movement effects that the player must compensate for
4. **Given** the player enters a storm area, **When** in the storm, **Then** visibility reduces and navigation becomes more challenging with increased hazard intensity
5. **Given** the player has taken too much damage from hazards, **When** the raft health reaches zero (3 hits taken), **Then** the mini-game ends in failure, the player is returned to home island with full health restored, and can retry from the beginning

---

### User Story 3 - Collect Seashells (Priority: P2)

As a player, I want to collect seashells during ocean navigation, so that I can accumulate resources for later use in the game.

**Why this priority**: This adds a positive incentive and reward system to the mini-game, balancing the avoidance mechanics with collection mechanics.

**Independent Test**: Can be tested by spawning seashells in the ocean, collecting them by steering near them, and verifying the count increases and persists after the mini-game ends.

**Acceptance Scenarios**:

1. **Given** the player is navigating the ocean, **When** seashells appear floating in the water, **Then** they are clearly visible and distinguishable from hazards
2. **Given** a seashell is in the player's path, **When** the raft touches or comes near the seashell, **Then** the seashell is collected with visual/audio feedback
3. **Given** the player collects seashells, **When** a collection occurs, **Then** the current shell count increases and is displayed to the player
4. **Given** the player completes the mini-game successfully, **When** returning to the main game, **Then** the total collected shells from that session are saved and added to the player's total for future use

---

### User Story 4 - Collect Wood for Repairs (Priority: P2)

As a player, I want to collect floating wood pieces during navigation to repair damage to my raft, so that I can recover from collisions and complete the journey.

**Why this priority**: This adds a recovery mechanic that balances the hazard system, giving players strategic choices between risk/reward and creating more dynamic gameplay.

**Independent Test**: Can be tested by damaging the raft through hazard collisions, then collecting wood pieces and verifying health restoration occurs correctly.

**Acceptance Scenarios**:

1. **Given** the player's raft has taken damage, **When** wood pieces appear floating in the water, **Then** they are clearly visible and distinguishable from other collectibles and hazards
2. **Given** a wood piece is in the player's path, **When** the raft touches or comes near the wood, **Then** the wood is collected and 1 health point is restored
3. **Given** the player collects wood, **When** collection occurs, **Then** visual/audio feedback indicates the repair and current health status updates
4. **Given** the player's raft is at full health (3 hit points), **When** collecting wood, **Then** the wood cannot be collected or provides no additional benefit beyond maximum health

---

### User Story 5 - View Progress During Navigation (Priority: P3)

As a player, I want to see my current progress including distance traveled, shells collected, and raft condition, so that I can make informed navigation decisions.

**Why this priority**: This enhances the player experience with feedback but isn't essential for basic gameplay. The mini-game is functional without detailed progress tracking.

**Independent Test**: Can be tested by playing through the mini-game and verifying that progress indicators update correctly and provide useful information to the player.

**Acceptance Scenarios**:

1. **Given** the player is in the mini-game, **When** navigating, **Then** a display shows the approximate time or progress remaining to reach the destination
2. **Given** the player has collected shells, **When** viewing the game interface, **Then** the current session's shell count is visible
3. **Given** the player has taken damage from hazards, **When** viewing the game interface, **Then** raft health is shown (e.g., 2/3 hit points remaining)

---

### Edge Cases

- What happens when the player doesn't move at all? (Does the game time out, or do hazards eventually force interaction?)
- How does the system handle rapid successive collisions with multiple hazards?
- What happens if the player drifts too far left (backward) or moves off-screen vertically?
- How does procedural generation ensure consistent difficulty across different random seeds?
- What spawn density parameters prevent clustering that creates unfair situations?
- What happens when the player is in a storm and collides with a hazard? (Do penalties stack or is there damage immunity during certain effects?)
- How does the game prevent unwinnable scenarios where hazards completely block the path?
- What happens if the mini-game is interrupted (browser closed, connection lost)?
- Are shells collected during a failed attempt shown to the player before being discarded?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow players to steer raft vertically (up/down) while the viewport auto-scrolls rightward at constant speed, with objects moving right-to-left across the screen
- **FR-002**: System MUST spawn ocean hazards (rocks, big waves, storms) procedurally with difficulty scaling based on distance traveled or progress through the session
- **FR-003**: System MUST detect collisions between the raft and hazards, applying appropriate consequences
- **FR-004**: System MUST spawn collectible seashells procedurally throughout the ocean navigation area with balanced distribution
- **FR-004a**: System MUST spawn collectible wood pieces procedurally to provide repair opportunities without trivializing hazard avoidance
- **FR-005**: System MUST detect when the raft touches or comes near seashells and add them to the player's collection
- **FR-005a**: System MUST detect when the raft touches or comes near wood pieces and restore 1 health point
- **FR-006**: System MUST maintain a count of seashells collected during the current mini-game session
- **FR-007**: System MUST save the total shell count only after the mini-game completes successfully (shells are lost on failure)
- **FR-008**: System MUST persist shell count data from successful completions so it's available for later game phases
- **FR-009**: System MUST provide visual distinction between different hazard types (rocks, waves, storms)
- **FR-010**: System MUST provide visual distinction between hazards and collectibles (seashells and wood)
- **FR-011**: System MUST provide feedback (visual and/or audio) when the player collides with a hazard
- **FR-012**: System MUST provide feedback (visual and/or audio) when the player collects a seashell
- **FR-012a**: System MUST provide feedback (visual and/or audio) when the player collects wood and health is restored
- **FR-013**: System MUST track raft health with a maximum of 3 hit points
- **FR-014**: System MUST end the mini-game in failure state when raft health reaches zero, returning player to home island with full health restored
- **FR-015**: System MUST end the mini-game in success state after 1-2 minutes of navigation time (player arrival at destination)
- **FR-016**: System MUST allow player to retry the mini-game after failure, starting from the beginning with full health and a new procedurally generated layout
- **FR-017**: System MUST display the destination island or a progress indicator showing proximity to destination
- **FR-018**: Big waves MUST create movement effects on the raft that challenge player control
- **FR-019**: Storm areas MUST reduce visibility or increase difficulty through enhanced hazard density
- **FR-020**: System MUST ensure a navigable path exists to the destination (no completely blocked routes)

### Key Entities

- **Shell Collection**: Represents the accumulated seashells collected by the player, including current session count (temporary until success) and total saved count (only incremented on successful completion), persisted across game sessions
- **Raft State**: Represents the player's vessel condition including position, movement direction, health level (0-3 hit points), and collision state
- **Ocean Hazard**: Represents dangerous obstacles including type (rock, big wave, storm), position, collision bounds, and damage dealt (typically 1 hit point)
- **Seashell**: Represents collectible items including position, collection radius, and collection state (available or collected)
- **Wood Piece**: Represents repair collectibles including position, collection radius, collection state, and health restoration amount (1 hit point)
- **Navigation Session**: Represents a single playthrough of the mini-game including start time, elapsed time, auto-scroll progress, shells collected this session, damage taken, and completion status (in-progress, success, failure)

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The ocean navigation mini-game completes in 1-2 minutes of auto-scrolling gameplay
- **SC-002**: Players successfully avoid at least 70% of hazards on their first attempt with basic familiarity of controls
- **SC-003**: Players collect an average of 5-15 seashells per successful navigation session
- **SC-004**: 80% of players complete the mini-game successfully within 3 attempts
- **SC-005**: Collision detection responds within 100 milliseconds of contact between raft and hazard/collectible
- **SC-006**: Shell collection count persists correctly across 100% of completed sessions (no data loss)
- **SC-007**: The mini-game provides clear visual feedback that allows 90% of players to distinguish between hazards and collectibles without instruction
- **SC-008**: Players report feeling engaged with the mini-game (target: 70% positive feedback on engagement)
- **SC-009**: Navigation controls respond to player input within 50 milliseconds for smooth steering experience
