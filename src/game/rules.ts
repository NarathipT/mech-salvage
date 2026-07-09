import type { Cell, EnemyId, EntityId, GameState, SkillId, UnitId } from './types';

export function getReachableCells(state: GameState, entityId: EntityId): Cell[] {
  const entity = getEntity(state, entityId);
  if (!entity || entity.hp <= 0) return [];

  const cells: Cell[] = [];
  for (let y = 0; y < state.boardSize; y += 1) {
    for (let x = 0; x < state.boardSize; x += 1) {
      const cell = { x, y };
      if (manhattan(entity.position, cell) > 0 && manhattan(entity.position, cell) <= entity.move && !isOccupied(state, cell)) {
        cells.push(cell);
      }
    }
  }
  return cells;
}

export function moveEntity(state: GameState, entityId: EntityId, to: Cell): GameState {
  if (!inBounds(state, to)) return withLog(state, 'Invalid move: out of bounds.');
  if (isOccupied(state, to, entityId)) return withLog(state, 'Invalid move: cell occupied.');

  const next = cloneState(state);
  const entity = getEntity(next, entityId);
  if (!entity || entity.hp <= 0) return withLog(state, 'Invalid move: unit unavailable.');

  entity.position = to;
  resolveMineAt(next, entityId, to);
  return next;
}

export function applySkill(state: GameState, actorId: UnitId, skill: SkillId, target: Cell): GameState {
  const actor = state.units[actorId];
  if (!actor || actor.hp <= 0) return withLog(state, 'Invalid skill: mech unavailable.');
  if (actor.skill !== skill) return withLog(state, 'Invalid skill: mech cannot use that skill.');
  if (skill === 'railShot') return railShot(state, actorId, target);
  if (skill === 'ram') return ram(state, actorId, target);
  return deployMine(state, actorId, target);
}

export function isWaveCleared(state: GameState): boolean {
  return Object.values(state.enemies).every((enemy) => enemy.hp <= 0);
}

export function inBounds(state: GameState, cell: Cell): boolean {
  return cell.x >= 0 && cell.y >= 0 && cell.x < state.boardSize && cell.y < state.boardSize;
}

export function manhattan(a: Cell, b: Cell): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function sameCell(a: Cell, b: Cell): boolean {
  return a.x === b.x && a.y === b.y;
}

export function livingEnemyAt(state: GameState, cell: Cell): EnemyId | undefined {
  return Object.values(state.enemies).find((enemy) => enemy.hp > 0 && sameCell(enemy.position, cell))?.id;
}

export function livingUnitAt(state: GameState, cell: Cell): UnitId | undefined {
  return Object.values(state.units).find((unit) => unit.hp > 0 && sameCell(unit.position, cell))?.id;
}

export function cloneState<T extends GameState>(state: T): T {
  return structuredClone(state) as T;
}

function railShot(state: GameState, actorId: UnitId, target: Cell): GameState {
  const actor = state.units[actorId];
  const enemyId = livingEnemyAt(state, target);
  if (!enemyId) return withLog(state, 'Rail Shot needs an enemy target.');
  if (actor.position.x !== target.x && actor.position.y !== target.y) return withLog(state, 'Rail Shot fires in a straight line.');

  const next = cloneState(state);
  next.enemies[enemyId].hp = Math.max(0, next.enemies[enemyId].hp - 2);
  next.log = [`Striker hits ${enemyId} with Rail Shot.`, ...next.log].slice(0, 6);
  return next;
}

function ram(state: GameState, actorId: UnitId, target: Cell): GameState {
  const actor = state.units[actorId];
  const enemyId = livingEnemyAt(state, target);
  if (!enemyId) return withLog(state, 'Ram needs an adjacent enemy.');
  if (manhattan(actor.position, target) !== 1) return withLog(state, 'Ram target must be adjacent.');

  const next = cloneState(state);
  const enemy = next.enemies[enemyId];
  const direction = { x: Math.sign(target.x - actor.position.x), y: Math.sign(target.y - actor.position.y) };
  const pushedTo = { x: target.x + direction.x, y: target.y + direction.y };
  const blocked = !inBounds(next, pushedTo) || isOccupied(next, pushedTo, enemyId);

  enemy.hp = Math.max(0, enemy.hp - (blocked ? 2 : 1));
  if (!blocked) enemy.position = pushedTo;
  next.log = [`Bulwark rams ${enemyId}${blocked ? ' into scrap.' : '.'}`, ...next.log].slice(0, 6);
  resolveMineAt(next, enemyId, enemy.position);
  return next;
}

function deployMine(state: GameState, actorId: UnitId, target: Cell): GameState {
  const actor = state.units[actorId];
  if (manhattan(actor.position, target) !== 1) return withLog(state, 'Mine must be placed adjacent to Tinker.');
  if (!inBounds(state, target) || isOccupied(state, target)) return withLog(state, 'Mine needs an empty cell.');

  const next = cloneState(state);
  next.mines.push({ id: `mine-${next.mines.length + 1}`, position: target, damage: 3 });
  next.log = ['Tinker deploys a mine.', ...next.log].slice(0, 6);
  return next;
}

function resolveMineAt(state: GameState, entityId: EntityId, cell: Cell): void {
  const mineIndex = state.mines.findIndex((mine) => sameCell(mine.position, cell));
  if (mineIndex === -1) return;

  const [mine] = state.mines.splice(mineIndex, 1);
  const enemy = state.enemies[entityId as EnemyId];
  if (enemy) enemy.hp = Math.max(0, enemy.hp - mine.damage);
  state.log = [`${entityId} triggers a mine.`, ...state.log].slice(0, 6);
}

function isOccupied(state: GameState, cell: Cell, ignoreId?: EntityId): boolean {
  return Object.values(state.units).some((unit) => unit.id !== ignoreId && unit.hp > 0 && sameCell(unit.position, cell)) ||
    Object.values(state.enemies).some((enemy) => enemy.id !== ignoreId && enemy.hp > 0 && sameCell(enemy.position, cell));
}

function getEntity(state: GameState, entityId: EntityId) {
  return state.units[entityId as UnitId] ?? state.enemies[entityId as EnemyId];
}

function withLog<T extends GameState>(state: T, message: string): T {
  return { ...state, log: [message, ...state.log].slice(0, 6) };
}
