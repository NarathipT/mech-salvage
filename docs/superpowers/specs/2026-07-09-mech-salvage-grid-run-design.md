# Mech Salvage: Grid Run Design

## Purpose

Build a small browser tactics game that opens directly into playable combat. The player controls three salvage mechs on a compact grid, clears short waves, collects scrap, and chooses upgrades between waves. The first release should feel like a complete tiny tactics run, not a landing page or prototype menu.

## Target Experience

A full run should take about 5-10 minutes. The player should make clear positioning decisions every turn: which mech to activate, where to move, whether to shoot, push an enemy, or place a mine. The game should be readable without a tutorial wall: board highlights, simple buttons, health bars, and a short combat log should make the next action obvious.

## Core Rules

- Board size is 7x7.
- The player controls three mechs: Striker, Bulwark, and Tinker.
- A run has three waves.
- Each player turn activates one ready mech.
- An activated mech may move first, then use one skill.
- After the player action resolves, enemies take their turn.
- A wave ends when all enemies are defeated.
- The run is won after clearing wave 3.
- The run is lost when all mechs are destroyed.
- Scrap is earned from defeated enemies and wave rewards.
- Between waves, scrap buys one upgrade from a small set.

## Player Units

### Striker

A reliable ranged attacker. Striker is the easiest mech to understand and gives the player a stable damage option.

- Medium health.
- Move range 3.
- Skill: Rail Shot, a straight-line ranged attack.
- Upgrade ideas: +1 range, +1 damage, or cooldown-free first shot each wave.

### Bulwark

A positional control mech. Bulwark pushes enemies and rewards good use of walls, obstacles, mines, and board edges.

- High health.
- Move range 2.
- Skill: Ram, pushes a nearby enemy 1 tile and deals bonus damage if the enemy collides with an obstacle, wall, mech, or another enemy.
- Upgrade ideas: push 2 tiles, gain armor after ramming, or deal splash damage on collision.

### Tinker

A trap setup mech. Tinker creates delayed damage and lets the player shape enemy movement.

- Low to medium health.
- Move range 3.
- Skill: Deploy Mine, places a mine on an empty adjacent tile.
- Mines explode when an enemy enters the tile.
- Upgrade ideas: larger blast, cheaper bonus mine after wave clear, or mine slow effect.

## Enemies

### Scrapper

Basic melee enemy. Moves toward the nearest mech and attacks adjacent targets.

### Shooter

Fragile ranged enemy. Keeps distance when possible and fires at mechs in range.

### Brute

Slow heavy enemy. Has high health, moves less, and deals strong melee damage.

## Wave Shape

Wave 1 introduces Scrappers and lets the player learn movement and attacks.
Wave 2 adds Shooters and encourages target priority.
Wave 3 adds a Brute plus mixed support enemies and asks the player to combine push, mines, and ranged attacks.

Enemy counts should stay small enough that the board is readable. A good first pass is 3 enemies in wave 1, 4 in wave 2, and 5 in wave 3.

## Board And Interaction

The first screen is the game itself. There is no marketing landing page.

The main layout has:

- A 7x7 board as the primary focus.
- A side panel with wave, scrap, selected mech, action state, and run status.
- Unit cards showing mech HP and readiness.
- Skill buttons with concise labels.
- A compact combat log.

Interaction model:

1. Click a mech to select it.
2. Valid movement cells highlight.
3. Click a valid cell to move, or stay in place.
4. Select a skill button.
5. Valid targets or cells highlight.
6. Click target to resolve the skill.
7. Enemy phase resolves automatically.

Keyboard shortcuts are excluded from the MVP. Mouse-first play is the supported control path for the first release.

## Architecture

Use a small React and Vite app unless an existing scaffold is discovered before implementation. Keep game rules in pure TypeScript modules so the logic can be tested independently from rendering.

Suggested structure:

- `src/game/types.ts`: state and entity types.
- `src/game/constants.ts`: board, units, enemies, waves, upgrades.
- `src/game/rules.ts`: movement, targeting, damage, push, mines, win/loss checks.
- `src/game/enemyAi.ts`: deterministic enemy decisions.
- `src/game/reducer.ts`: action resolution and turn flow.
- `src/components/Board.tsx`: grid rendering and click routing.
- `src/components/SidePanel.tsx`: status, unit cards, skills, upgrades, log.
- `src/App.tsx`: app shell and state ownership.

State should be deterministic and serializable. Avoid real-time animation in the MVP except small CSS transitions; tactical clarity matters more than spectacle.

## Visual Direction

The game should feel like compact salvage sci-fi: metal panels, hazard yellow, cyan targeting highlights, red enemy warnings, and readable grid tiles. Avoid a one-note dark blue or purple-only palette. Use simple CSS shapes, icons, and small unit badges for the first version; custom image assets can come later.

## Error Handling And Edge Cases

Invalid clicks should not break state. They should either do nothing or update the log with a short message. The rules layer should reject invalid movement, blocked paths, invalid targets, friendly fire where not intended, and out-of-bounds push destinations.

If a mine, push, or enemy movement creates a chain reaction, resolve it in a predictable order and append concise log entries.

## Testing

Add focused unit tests for the rules layer:

- Movement range and blocked cells.
- Rail Shot target validation and damage.
- Ram push collision damage.
- Mine placement and explosion.
- Enemy AI chooses expected movement or attack.
- Wave clear, run win, and run loss.

Add a build check and a browser smoke test after implementation to confirm the board renders and a basic turn can be played.

## MVP Boundaries

Include:

- One complete three-wave run.
- Three player mechs.
- Three enemy types.
- A small upgrade choice after waves 1 and 2.
- Clear win/loss states.
- Desktop-first responsive layout.

Exclude for the first release:

- Saved games.
- Procedural campaign map.
- Inventory management.
- Online features.
- Large animation systems.
- Mobile-specific touch redesign.

