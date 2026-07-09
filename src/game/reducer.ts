import { createInitialState, makeWaveEnemies } from './constants';
import { runEnemyPhase } from './enemyAi';
import { applySkill, getReachableCells, inBounds, isWaveCleared, livingEnemyAt, sameCell } from './rules';
import type { Cell, GameState, SkillId, UnitId } from './types';

export type UpgradeId = 'strikerDamage' | 'bulwarkArmor' | 'tinkerMine';

export interface UiGameState extends GameState {
  selectedUnitId?: UnitId;
  movedThisAction: boolean;
  upgrades: Record<UpgradeId, number>;
}

export type GameAction =
  | { type: 'selectUnit'; unitId: UnitId }
  | { type: 'moveSelected'; to: Cell }
  | { type: 'useSkill'; skill: SkillId; target: Cell }
  | { type: 'endPlayerAction' }
  | { type: 'chooseUpgrade'; upgradeId: UpgradeId }
  | { type: 'restart' };

export function initGame(): UiGameState {
  return {
    ...createInitialState(),
    selectedUnitId: 'striker',
    movedThisAction: false,
    upgrades: { strikerDamage: 0, bulwarkArmor: 0, tinkerMine: 0 }
  };
}

export function gameReducer(state: UiGameState, action: GameAction): UiGameState {
  if (action.type === 'restart') return initGame();

  if (action.type === 'selectUnit') {
    if (state.units[action.unitId].hp <= 0) return addLog(state, 'That mech is offline.');
    return { ...state, selectedUnitId: action.unitId, movedThisAction: false };
  }

  if (action.type === 'moveSelected') {
    if (state.status !== 'playing' || !state.selectedUnitId || state.movedThisAction) return state;
    const valid = getReachableCells(state, state.selectedUnitId).some((cell) => sameCell(cell, action.to));
    if (!valid) return addLog(state, 'Invalid move.');
    const next = structuredClone(state) as UiGameState;
    next.units[state.selectedUnitId].position = action.to;
    next.movedThisAction = true;
    return next;
  }

  if (action.type === 'useSkill') {
    if (state.status !== 'playing' || !state.selectedUnitId) return state;
    const skilled = applySkill(state, state.selectedUnitId, action.skill, action.target) as UiGameState;
    return resolveAfterPlayerAction({ ...skilled, selectedUnitId: state.selectedUnitId, movedThisAction: false, upgrades: state.upgrades });
  }

  if (action.type === 'endPlayerAction') return resolveAfterPlayerAction(state);

  if (action.type === 'chooseUpgrade') {
    if (state.status !== 'upgrade') return state;
    const nextWave = state.wave + 1;
    if (nextWave > 3) return { ...state, status: 'won' };
    return {
      ...state,
      wave: nextWave,
      enemies: makeWaveEnemies(nextWave),
      mines: [],
      status: 'playing',
      selectedUnitId: 'striker',
      movedThisAction: false,
      upgrades: { ...state.upgrades, [action.upgradeId]: state.upgrades[action.upgradeId] + 1 },
      log: [`Wave ${nextWave} begins.`, ...state.log].slice(0, 6)
    };
  }

  return state;
}

export function getSkillTargets(state: UiGameState, unitId: UnitId): Cell[] {
  const unit = state.units[unitId];
  const targets: Cell[] = [];
  for (let y = 0; y < state.boardSize; y += 1) {
    for (let x = 0; x < state.boardSize; x += 1) {
      const cell = { x, y };
      const distance = Math.abs(unit.position.x - x) + Math.abs(unit.position.y - y);
      if (unit.skill === 'railShot' && livingEnemyAt(state, cell) && (unit.position.x === x || unit.position.y === y)) targets.push(cell);
      if (unit.skill === 'ram' && livingEnemyAt(state, cell) && distance === 1) targets.push(cell);
      if (unit.skill === 'deployMine' && distance === 1 && inBounds(state, cell)) targets.push(cell);
    }
  }
  return targets;
}

function resolveAfterPlayerAction(state: UiGameState): UiGameState {
  if (Object.values(state.units).every((unit) => unit.hp <= 0)) return { ...state, status: 'lost' };
  if (isWaveCleared(state)) {
    const scrapEarned = Object.values(state.enemies).reduce((sum, enemy) => sum + enemy.scrap, 0);
    if (state.wave === 3) {
      return { ...state, scrap: state.scrap + scrapEarned, status: 'won', log: ['Run complete. Salvage secured.', ...state.log].slice(0, 6) };
    }
    return { ...state, scrap: state.scrap + scrapEarned, status: 'upgrade', log: [`Wave ${state.wave} cleared. Choose an upgrade.`, ...state.log].slice(0, 6) };
  }
  const enemyDone = runEnemyPhase(state) as UiGameState;
  return { ...enemyDone, upgrades: state.upgrades, selectedUnitId: state.selectedUnitId, movedThisAction: false };
}

function addLog(state: UiGameState, message: string): UiGameState {
  return { ...state, log: [message, ...state.log].slice(0, 6) };
}
