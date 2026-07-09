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
