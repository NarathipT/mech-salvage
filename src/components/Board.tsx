import type { Cell, Enemy, Unit } from '../game/types';
import type { UiGameState } from '../game/reducer';
import { sameCell } from '../game/rules';

interface BoardProps {
  state: UiGameState;
  moveTargets: Cell[];
  skillTargets: Cell[];
  onCellClick: (cell: Cell) => void;
  onUnitClick: (unitId: Unit['id']) => void;
}

export function Board({ state, moveTargets, skillTargets, onCellClick, onUnitClick }: BoardProps) {
  const cells: Cell[] = [];
  for (let y = 0; y < state.boardSize; y += 1) {
    for (let x = 0; x < state.boardSize; x += 1) cells.push({ x, y });
  }

  return (
    <div className="board-wrap">
      <div className="board-topline">
        <span>Salvage sector 07</span>
        <strong>{state.status === 'playing' ? 'Tactical phase' : state.status}</strong>
      </div>
      <div className="board" role="grid" aria-label="Mech Salvage tactical board">
        {cells.map((cell) => {
          const unit = Object.values(state.units).find((item) => item.hp > 0 && sameCell(item.position, cell));
          const enemy = Object.values(state.enemies).find((item) => item.hp > 0 && sameCell(item.position, cell));
          const mine = state.mines.find((item) => sameCell(item.position, cell));
          const isMoveTarget = moveTargets.some((item) => sameCell(item, cell));
          const isSkillTarget = skillTargets.some((item) => sameCell(item, cell));
          const selected = unit?.id === state.selectedUnitId;

          return (
            <button
              className={['cell', isMoveTarget ? 'move-target' : '', isSkillTarget ? 'skill-target' : '', selected ? 'selected' : '', enemy ? 'has-enemy' : ''].join(' ')}
              key={`${cell.x}-${cell.y}`}
              type="button"
              role="gridcell"
              onClick={() => (unit ? onUnitClick(unit.id) : onCellClick(cell))}
              aria-label={`Cell ${cell.x + 1}, ${cell.y + 1}`}
            >
              {unit ? <UnitBadge unit={unit} /> : null}
              {enemy ? <EnemyBadge enemy={enemy} /> : null}
              {mine ? <span className="mine">MN</span> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function UnitBadge({ unit }: { unit: Unit }) {
  return (
    <span className={`badge unit ${unit.id}`}>
      {unit.name.slice(0, 2).toUpperCase()}
      <small>{unit.hp}</small>
    </span>
  );
}

function EnemyBadge({ enemy }: { enemy: Enemy }) {
  return (
    <span className={`badge enemy ${enemy.kind}`}>
      {enemy.kind.slice(0, 2).toUpperCase()}
      <small>{enemy.hp}</small>
    </span>
  );
}
