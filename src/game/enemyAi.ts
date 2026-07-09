import type { Cell, Enemy, GameState, UnitId } from './types';
import { getReachableCells, manhattan, moveEntity } from './rules';

export function runEnemyPhase(state: GameState): GameState {
  let next: GameState = { ...state, log: ['Enemy phase resolves.', ...state.log].slice(0, 6) };
  for (const enemy of Object.values(next.enemies)) {
    if (enemy.hp <= 0 || next.status !== 'playing') continue;
    next = actEnemy(next, enemy.id);
  }
  if (Object.values(next.units).every((unit) => unit.hp <= 0)) {
    next = { ...next, status: 'lost', log: ['All mechs are offline.', ...next.log].slice(0, 6) };
  }
  return next;
}

function actEnemy(state: GameState, enemyId: Enemy['id']): GameState {
  const enemy = state.enemies[enemyId];
  const target = nearestLivingUnit(state, enemy.position);
  if (!target) return { ...state, status: 'lost' };

  if (manhattan(enemy.position, state.units[target].position) <= enemy.range) {
    const next = structuredClone(state) as GameState;
    next.units[target].hp = Math.max(0, next.units[target].hp - enemy.damage);
    next.log = [`${enemy.kind} ${enemy.id} hits ${next.units[target].name}.`, ...next.log].slice(0, 6);
    return next;
  }

  const destination = bestMoveToward(state, enemy.id, state.units[target].position);
  return destination ? moveEntity(state, enemy.id, destination) : state;
}

function nearestLivingUnit(state: GameState, from: Cell): UnitId | undefined {
  return Object.values(state.units)
    .filter((unit) => unit.hp > 0)
    .sort((a, b) => manhattan(from, a.position) - manhattan(from, b.position))[0]?.id;
}

function bestMoveToward(state: GameState, enemyId: Enemy['id'], target: Cell): Cell | undefined {
  return getReachableCells(state, enemyId)
    .sort((a, b) => manhattan(a, target) - manhattan(b, target))[0];
}
