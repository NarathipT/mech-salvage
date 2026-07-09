# Mech Salvage: Grid Run Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete small browser tactics game where the player controls three salvage mechs through a three-wave 7x7 grid run.

**Architecture:** Use a Vite React TypeScript app with pure TypeScript game modules under `src/game`. React components render the board, status panels, upgrade choices, and route clicks into reducer actions. The game state is deterministic and serializable so rules can be tested without rendering.

**Tech Stack:** Vite, React, TypeScript, Vitest, Playwright.

## Global Constraints

- Project root is `D:\ai\mech-salvage`.
- The first screen is the game itself; no marketing landing page.
- Board size is 7x7.
- Player team has Striker, Bulwark, and Tinker.
- A run has three waves.
- Mouse-first play is the supported control path for the first release.
- Keyboard shortcuts are excluded from the MVP.
- State should be deterministic and serializable.
- Avoid real-time animation in the MVP except small CSS transitions.
- Add a build check and a browser smoke test after implementation.

---

## File Structure

- Create `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`: app and test tooling.
- Create `src/main.tsx`, `src/App.tsx`, `src/styles.css`: React entry, app state owner, visual system.
- Create `src/game/types.ts`: `Cell`, `Unit`, `Enemy`, `Mine`, `GameState`, action-safe ids.
- Create `src/game/constants.ts`: board size, unit setup, wave enemy factories.
- Create `src/game/rules.ts`: movement, target validation, damage, push, mines, wave checks.
- Create `src/game/enemyAi.ts`: deterministic enemy phase.
- Create `src/game/reducer.ts`: game initialization, player actions, wave transition, upgrades, restart.
- Create `src/game/*.test.ts`: unit tests for rules and reducer.
- Create `src/components/Board.tsx`, `src/components/SidePanel.tsx`: grid and control/status UI.
- Create `playwright.config.ts`, `tests/mech-salvage.spec.ts`: browser smoke test.
- Create `README.md`: run, verify, and play instructions.

---

### Task 1: Scaffold React App And Test Harness

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`
- Create: `README.md`

**Interfaces:**
- Consumes: design spec only.
- Produces: scripts `dev`, `build`, `test`, and `smoke`; a minimal app that renders.

- [ ] **Step 1: Create tooling files**

Create `package.json`:

```json
{
  "name": "mech-salvage",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "build": "tsc -b && vite build",
    "test": "vitest run",
    "smoke": "playwright test"
  },
  "dependencies": {
    "@vitejs/plugin-react": "latest",
    "vite": "latest",
    "typescript": "latest",
    "react": "latest",
    "react-dom": "latest",
    "lucide-react": "latest"
  },
  "devDependencies": {
    "@playwright/test": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "vitest": "latest"
  }
}
```

Create `vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true
  }
});
```

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2020"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src", "tests"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Create `tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts", "playwright.config.ts"]
}
```

Create `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mech Salvage: Grid Run</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 2: Create minimal app**

Create `src/main.tsx`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

Create `src/App.tsx`:

```tsx
export default function App() {
  return (
    <main className="app-shell">
      <section className="game-layout" aria-label="Mech Salvage game">
        <h1>Mech Salvage: Grid Run</h1>
      </section>
    </main>
  );
}
```

Create `src/styles.css`:

```css
:root {
  color: #f2f5f3;
  background: #121512;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
}

button {
  font: inherit;
}

.app-shell {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #121512;
}

.game-layout {
  width: min(1180px, 100%);
}
```

Create `README.md`:

```md
# Mech Salvage: Grid Run

A tiny browser tactics game about three salvage mechs clearing a 7x7 grid run.

## Run

```powershell
npm.cmd install
npm.cmd run dev
```

## Verify

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run smoke
```
```

- [ ] **Step 3: Install dependencies**

Run: `npm.cmd install`

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 4: Verify scaffold**

Run: `npm.cmd run build`

Expected: PASS and `dist/` is generated.

- [ ] **Step 5: Commit scaffold**

```powershell
git add package.json package-lock.json index.html vite.config.ts tsconfig.json tsconfig.node.json src/main.tsx src/App.tsx src/styles.css README.md
git commit -m "Scaffold Mech Salvage web app"
```

---

### Task 2: Implement Core Game Rules With Tests

**Files:**
- Create: `src/game/types.ts`
- Create: `src/game/constants.ts`
- Create: `src/game/rules.ts`
- Create: `src/game/rules.test.ts`

**Interfaces:**
- Consumes: no UI code.
- Produces: `createInitialState(overrides?)`, `getReachableCells(state, entityId)`, `moveEntity(state, entityId, to)`, `applySkill(state, actorId, skill, target)`, `isWaveCleared(state)`, `cloneState(state)`, `sameCell(a, b)`.

- [ ] **Step 1: Write failing tests**

Create `src/game/rules.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { createInitialState } from './constants';
import { applySkill, getReachableCells, isWaveCleared, moveEntity } from './rules';

describe('core rules', () => {
  it('finds reachable cells without occupied cells', () => {
    const state = createInitialState();
    expect(getReachableCells(state, 'striker')).toContainEqual({ x: 1, y: 0 });
    expect(getReachableCells(state, 'striker')).not.toContainEqual({ x: 6, y: 6 });
  });

  it('moves an entity to a valid empty cell', () => {
    const next = moveEntity(createInitialState(), 'striker', { x: 1, y: 0 });
    expect(next.units.striker.position).toEqual({ x: 1, y: 0 });
  });

  it('damages a straight-line rail shot target', () => {
    const next = applySkill(createInitialState(), 'striker', 'railShot', { x: 4, y: 0 });
    expect(next.enemies.e1.hp).toBe(1);
  });

  it('pushes with ram and applies collision damage at the edge', () => {
    const state = createInitialState({
      unitPositions: { bulwark: { x: 5, y: 6 } },
      enemyPositions: { e1: { x: 6, y: 6 } }
    });
    const next = applySkill(state, 'bulwark', 'ram', { x: 6, y: 6 });
    expect(next.enemies.e1.hp).toBe(1);
  });

  it('places and triggers a mine', () => {
    const mined = applySkill(createInitialState(), 'tinker', 'deployMine', { x: 1, y: 4 });
    const triggered = moveEntity(mined, 'e1', { x: 1, y: 4 });
    expect(triggered.enemies.e1.hp).toBe(0);
    expect(triggered.mines).toHaveLength(0);
  });

  it('detects wave clear', () => {
    const state = createInitialState({ enemyHp: { e1: 0, e2: 0, e3: 0 } });
    expect(isWaveCleared(state)).toBe(true);
  });
});
```

- [ ] **Step 2: Run failure**

Run: `npm.cmd test -- src/game/rules.test.ts`

Expected: FAIL because game modules do not exist.

- [ ] **Step 3: Implement game types**

Create `src/game/types.ts` with exact exported types:

```ts
export type UnitId = 'striker' | 'bulwark' | 'tinker';
export type EnemyId = `e${number}`;
export type EntityId = UnitId | EnemyId;
export type SkillId = 'railShot' | 'ram' | 'deployMine';

export interface Cell { x: number; y: number; }
export interface Unit { id: UnitId; name: string; hp: number; maxHp: number; move: number; position: Cell; skill: SkillId; }
export interface Enemy { id: EnemyId; kind: 'scrapper' | 'shooter' | 'brute'; hp: number; maxHp: number; move: number; damage: number; range: number; scrap: number; position: Cell; }
export interface Mine { id: string; position: Cell; damage: number; }
export interface GameState { boardSize: number; wave: number; scrap: number; units: Record<UnitId, Unit>; enemies: Record<EnemyId, Enemy>; mines: Mine[]; log: string[]; status: 'playing' | 'upgrade' | 'won' | 'lost'; }
export interface InitialOverrides { unitPositions?: Partial<Record<UnitId, Cell>>; enemyPositions?: Partial<Record<EnemyId, Cell>>; enemyHp?: Partial<Record<EnemyId, number>>; }
```

- [ ] **Step 4: Implement constants and rules**

Create `src/game/constants.ts` and `src/game/rules.ts` implementing all functions named in the interface. Use Manhattan range, reject occupied/out-of-bounds movement, make Rail Shot deal 2 damage in a straight line, make Ram deal 1 damage or 2 on collision, and make mines deal 3 damage when an enemy enters their cell.

- [ ] **Step 5: Run unit tests**

Run: `npm.cmd test -- src/game/rules.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit rules**

```powershell
git add src/game/types.ts src/game/constants.ts src/game/rules.ts src/game/rules.test.ts
git commit -m "Add Mech Salvage core rules"
```

---

### Task 3: Add Reducer, Waves, Enemy AI, And Upgrade Flow

**Files:**
- Create: `src/game/enemyAi.ts`
- Create: `src/game/reducer.ts`
- Create: `src/game/reducer.test.ts`
- Modify: `src/game/constants.ts`

**Interfaces:**
- Consumes: Task 2 rules.
- Produces: `initGame()`, `gameReducer(state, action)`, `getSkillTargets(state, unitId)`, `makeWaveEnemies(wave)`.

- [ ] **Step 1: Write reducer tests**

Create `src/game/reducer.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { gameReducer, getSkillTargets, initGame } from './reducer';

describe('game reducer', () => {
  it('moves, uses a skill, and runs enemy phase', () => {
    const selected = gameReducer(initGame(), { type: 'selectUnit', unitId: 'striker' });
    const moved = gameReducer(selected, { type: 'moveSelected', to: { x: 1, y: 0 } });
    const next = gameReducer(moved, { type: 'useSkill', skill: 'railShot', target: { x: 4, y: 0 } });
    expect(next.units.striker.position).toEqual({ x: 1, y: 0 });
    expect(next.enemies.e1.hp).toBeLessThan(3);
    expect(next.log.join(' ')).toContain('Enemy phase');
  });

  it('enters upgrade state after wave clear', () => {
    const state = initGame();
    const cleared = { ...state, enemies: Object.fromEntries(Object.entries(state.enemies).map(([id, enemy]) => [id, { ...enemy, hp: 0 }])) as typeof state.enemies };
    expect(gameReducer(cleared, { type: 'endPlayerAction' }).status).toBe('upgrade');
  });

  it('starts wave 2 after choosing an upgrade', () => {
    const next = gameReducer({ ...initGame(), status: 'upgrade', scrap: 3 }, { type: 'chooseUpgrade', upgradeId: 'strikerDamage' });
    expect(next.wave).toBe(2);
    expect(Object.keys(next.enemies)).toHaveLength(4);
  });

  it('detects loss when all mechs are destroyed', () => {
    const state = initGame();
    const defeated = { ...state, units: Object.fromEntries(Object.entries(state.units).map(([id, unit]) => [id, { ...unit, hp: 0 }])) as typeof state.units };
    expect(gameReducer(defeated, { type: 'endPlayerAction' }).status).toBe('lost');
  });

  it('returns skill target cells', () => {
    expect(getSkillTargets(initGame(), 'striker')).toContainEqual({ x: 4, y: 0 });
  });
});
```

- [ ] **Step 2: Run failure**

Run: `npm.cmd test -- src/game/reducer.test.ts`

Expected: FAIL because reducer and enemy AI modules do not exist.

- [ ] **Step 3: Implement wave factory**

Modify `src/game/constants.ts` to export `makeWaveEnemies(wave: number)` with 3 enemies in wave 1, 4 in wave 2, and 5 in wave 3. Use Scrapper, Shooter, and Brute stats from the design spec.

- [ ] **Step 4: Implement enemy AI**

Create `src/game/enemyAi.ts` with `runEnemyPhase(state: GameState): GameState`. Each living enemy attacks the nearest living mech if in range; otherwise it moves to the reachable cell with the lowest Manhattan distance to that mech.

- [ ] **Step 5: Implement reducer**

Create `src/game/reducer.ts` with action types `selectUnit`, `moveSelected`, `useSkill`, `endPlayerAction`, `chooseUpgrade`, and `restart`. After a player skill, check wave clear, win/loss, otherwise run enemy phase. Upgrade choices advance to the next wave and reset mines.

- [ ] **Step 6: Run full unit tests**

Run: `npm.cmd test`

Expected: PASS.

- [ ] **Step 7: Commit reducer**

```powershell
git add src/game/constants.ts src/game/enemyAi.ts src/game/reducer.ts src/game/reducer.test.ts
git commit -m "Add turn reducer and enemy AI"
```

---

### Task 4: Build Playable Board UI

**Files:**
- Create: `src/components/Board.tsx`
- Create: `src/components/SidePanel.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: `initGame()`, `gameReducer()`, `getReachableCells()`, `getSkillTargets()`.
- Produces: a clickable game screen with board, mech panel, skill buttons, upgrade choices, restart, and log.

- [ ] **Step 1: Create board component**

Create `src/components/Board.tsx` rendering 49 fixed-size button cells. Each cell shows a mech badge, enemy badge, mine marker, move highlight, or skill highlight. Expose props `state`, `moveTargets`, `skillTargets`, `onCellClick`, and `onUnitClick`.

- [ ] **Step 2: Create side panel**

Create `src/components/SidePanel.tsx` showing wave, scrap, status, mech HP cards, selected skill button, upgrade choices when `status === 'upgrade'`, win/loss restart button, and latest combat log entries.

- [ ] **Step 3: Wire app state**

Modify `src/App.tsx` to use `useReducer(gameReducer, undefined, initGame)`, track `selectedSkill`, compute movement and skill targets, route board clicks to movement first or skill resolution when a highlighted skill target is clicked.

- [ ] **Step 4: Implement final CSS**

Modify `src/styles.css` to create a two-column desktop layout, stable square 7x7 grid, responsive one-column mobile layout, readable unit/enemy badges, clear cyan move highlights, yellow skill highlights, red enemy styling, and non-overlapping side-panel controls.

- [ ] **Step 5: Build**

Run: `npm.cmd run build`

Expected: PASS.

- [ ] **Step 6: Commit UI**

```powershell
git add src/App.tsx src/components/Board.tsx src/components/SidePanel.tsx src/styles.css
git commit -m "Build playable Mech Salvage board UI"
```

---

### Task 5: Add Browser Smoke Test And Final Verification

**Files:**
- Create: `playwright.config.ts`
- Create: `tests/mech-salvage.spec.ts`
- Modify: `README.md`
- Modify: implementation files only for verification fixes.

**Interfaces:**
- Consumes: playable app.
- Produces: browser smoke coverage and final run instructions.

- [ ] **Step 1: Create Playwright config**

Create `playwright.config.ts`:

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  webServer: {
    command: 'npm.cmd run dev -- --port 4174',
    url: 'http://127.0.0.1:4174',
    reuseExistingServer: true,
    timeout: 120_000
  },
  use: {
    baseURL: 'http://127.0.0.1:4174'
  }
});
```

- [ ] **Step 2: Create smoke test**

Create `tests/mech-salvage.spec.ts`:

```ts
import { expect, test } from '@playwright/test';

test('renders the board and plays one action', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('grid', { name: 'Mech Salvage tactical board' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Rail Shot/i })).toBeVisible();
  await page.getByLabel('Cell 2, 1').click();
  await page.getByRole('button', { name: /Rail Shot/i }).click();
  await page.getByLabel('Cell 5, 1').click();
  await expect(page.getByText(/Enemy phase|Striker hits/)).toBeVisible();
});
```

- [ ] **Step 3: Update README play instructions**

Add:

```md
## How to Play

Select a mech, click a highlighted cell to move, choose the mech skill, then click a highlighted target. Clear three waves to win. Scrap upgrades appear between waves.
```

- [ ] **Step 4: Run final verification**

Run: `npm.cmd test`

Expected: PASS.

Run: `npm.cmd run build`

Expected: PASS.

Run: `npm.cmd run smoke`

Expected: PASS. If Playwright browsers are missing, run `npx.cmd playwright install`, then rerun `npm.cmd run smoke`.

- [ ] **Step 5: Commit final verification**

```powershell
git add playwright.config.ts tests/mech-salvage.spec.ts README.md src
git commit -m "Add Mech Salvage smoke test and polish"
```
