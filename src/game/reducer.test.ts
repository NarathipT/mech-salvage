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
