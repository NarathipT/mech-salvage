import type { Enemy, GameState, InitialOverrides, Unit } from './types';

export const BOARD_SIZE = 7;

export function createInitialState(overrides: InitialOverrides = {}): GameState {
  const units: GameState['units'] = {
    striker: makeUnit('striker', 'Striker', 4, 3, { x: 0, y: 0 }, 'railShot'),
    bulwark: makeUnit('bulwark', 'Bulwark', 6, 2, { x: 0, y: 2 }, 'ram'),
    tinker: makeUnit('tinker', 'Tinker', 4, 3, { x: 0, y: 4 }, 'deployMine')
  };
  const enemies = makeWaveEnemies(1);

  for (const [id, position] of Object.entries(overrides.unitPositions ?? {})) {
    if (position) units[id as keyof typeof units].position = position;
  }
  for (const [id, position] of Object.entries(overrides.enemyPositions ?? {})) {
    if (position) enemies[id as keyof typeof enemies].position = position;
  }
  for (const [id, hp] of Object.entries(overrides.enemyHp ?? {})) {
    if (hp !== undefined) enemies[id as keyof typeof enemies].hp = hp;
  }

  return {
    boardSize: BOARD_SIZE,
    wave: 1,
    scrap: 0,
    units,
    enemies,
    mines: [],
    log: ['Wave 1 begins.'],
    status: 'playing'
  };
}

export function makeWaveEnemies(wave: number): GameState['enemies'] {
  if (wave === 1) {
    return {
      e1: makeEnemy('e1', 'scrapper', 3, 2, 1, 1, 1, { x: 4, y: 0 }),
      e2: makeEnemy('e2', 'scrapper', 3, 2, 1, 1, 1, { x: 5, y: 2 }),
      e3: makeEnemy('e3', 'scrapper', 3, 2, 1, 1, 1, { x: 4, y: 4 })
    };
  }
  if (wave === 2) {
    return {
      e1: makeEnemy('e1', 'scrapper', 3, 2, 1, 1, 1, { x: 4, y: 0 }),
      e2: makeEnemy('e2', 'scrapper', 3, 2, 1, 1, 1, { x: 5, y: 2 }),
      e3: makeEnemy('e3', 'shooter', 2, 2, 1, 3, 2, { x: 6, y: 4 }),
      e4: makeEnemy('e4', 'shooter', 2, 2, 1, 3, 2, { x: 5, y: 6 })
    };
  }
  return {
    e1: makeEnemy('e1', 'brute', 6, 1, 2, 1, 3, { x: 6, y: 3 }),
    e2: makeEnemy('e2', 'scrapper', 3, 2, 1, 1, 1, { x: 5, y: 1 }),
    e3: makeEnemy('e3', 'scrapper', 3, 2, 1, 1, 1, { x: 5, y: 5 }),
    e4: makeEnemy('e4', 'shooter', 2, 2, 1, 3, 2, { x: 6, y: 0 }),
    e5: makeEnemy('e5', 'shooter', 2, 2, 1, 3, 2, { x: 6, y: 6 })
  };
}

function makeUnit(id: Unit['id'], name: string, hp: number, move: number, position: Unit['position'], skill: Unit['skill']): Unit {
  return { id, name, hp, maxHp: hp, move, position, skill };
}

function makeEnemy(id: Enemy['id'], kind: Enemy['kind'], hp: number, move: number, damage: number, range: number, scrap: number, position: Enemy['position']): Enemy {
  return { id, kind, hp, maxHp: hp, move, damage, range, scrap, position };
}



