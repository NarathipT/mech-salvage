export type UnitId = 'striker' | 'bulwark' | 'tinker';
export type EnemyId = `e${number}`;
export type EntityId = UnitId | EnemyId;
export type SkillId = 'railShot' | 'ram' | 'deployMine';

export interface Cell {
  x: number;
  y: number;
}

export interface Unit {
  id: UnitId;
  name: string;
  hp: number;
  maxHp: number;
  move: number;
  position: Cell;
  skill: SkillId;
}

export interface Enemy {
  id: EnemyId;
  kind: 'scrapper' | 'shooter' | 'brute';
  hp: number;
  maxHp: number;
  move: number;
  damage: number;
  range: number;
  scrap: number;
  position: Cell;
}

export interface Mine {
  id: string;
  position: Cell;
  damage: number;
}

export interface GameState {
  boardSize: number;
  wave: number;
  scrap: number;
  units: Record<UnitId, Unit>;
  enemies: Record<EnemyId, Enemy>;
  mines: Mine[];
  log: string[];
  status: 'playing' | 'upgrade' | 'won' | 'lost';
}

export interface InitialOverrides {
  unitPositions?: Partial<Record<UnitId, Cell>>;
  enemyPositions?: Partial<Record<EnemyId, Cell>>;
  enemyHp?: Partial<Record<EnemyId, number>>;
}
