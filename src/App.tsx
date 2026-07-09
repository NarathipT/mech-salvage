import { useMemo, useReducer, useState } from 'react';
import { Board } from './components/Board';
import { SidePanel } from './components/SidePanel';
import { gameReducer, getSkillTargets, initGame } from './game/reducer';
import { getReachableCells, sameCell } from './game/rules';
import type { Cell, SkillId, UnitId } from './game/types';

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, initGame);
  const [selectedSkill, setSelectedSkill] = useState<SkillId | undefined>();

  const moveTargets = useMemo(() => {
    if (state.status !== 'playing' || !state.selectedUnitId || state.movedThisAction || selectedSkill) return [];
    return getReachableCells(state, state.selectedUnitId);
  }, [selectedSkill, state]);

  const skillTargets = useMemo(() => {
    if (state.status !== 'playing' || !state.selectedUnitId || !selectedSkill) return [];
    return getSkillTargets(state, state.selectedUnitId);
  }, [selectedSkill, state]);

  function selectUnit(unitId: UnitId) {
    dispatch({ type: 'selectUnit', unitId });
    setSelectedSkill(undefined);
  }

  function handleCellClick(cell: Cell) {
    if (selectedSkill && skillTargets.some((target) => sameCell(target, cell))) {
      dispatch({ type: 'useSkill', skill: selectedSkill, target: cell });
      setSelectedSkill(undefined);
      return;
    }
    if (moveTargets.some((target) => sameCell(target, cell))) {
      dispatch({ type: 'moveSelected', to: cell });
    }
  }

  function restart() {
    setSelectedSkill(undefined);
    dispatch({ type: 'restart' });
  }

  return (
    <main className="app-shell">
      <section className="game-layout" aria-label="Mech Salvage game">
        <Board state={state} moveTargets={moveTargets} skillTargets={skillTargets} onCellClick={handleCellClick} onUnitClick={selectUnit} />
        <SidePanel
          state={state}
          selectedSkill={selectedSkill}
          onSelectUnit={selectUnit}
          onSelectSkill={setSelectedSkill}
          onUpgrade={(upgradeId) => dispatch({ type: 'chooseUpgrade', upgradeId })}
          onRestart={restart}
        />
      </section>
    </main>
  );
}
