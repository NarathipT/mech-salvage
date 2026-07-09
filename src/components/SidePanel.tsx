import { Crosshair, RotateCcw, Shield, Wrench, Zap } from 'lucide-react';
import type { SkillId, UnitId } from '../game/types';
import type { UiGameState, UpgradeId } from '../game/reducer';

const skillLabels: Record<SkillId, string> = {
  railShot: 'Rail Shot',
  ram: 'Ram',
  deployMine: 'Deploy Mine'
};

const upgradeLabels: Record<UpgradeId, string> = {
  strikerDamage: 'Striker: tuned rails',
  bulwarkArmor: 'Bulwark: plated frame',
  tinkerMine: 'Tinker: hotter mines'
};

interface SidePanelProps {
  state: UiGameState;
  selectedSkill?: SkillId;
  onSelectUnit: (unitId: UnitId) => void;
  onSelectSkill: (skill: SkillId) => void;
  onUpgrade: (upgrade: UpgradeId) => void;
  onRestart: () => void;
}

export function SidePanel({ state, selectedSkill, onSelectUnit, onSelectSkill, onUpgrade, onRestart }: SidePanelProps) {
  const selected = state.selectedUnitId ? state.units[state.selectedUnitId] : undefined;

  return (
    <aside className="side-panel">
      <header className="run-header">
        <div>
          <span className="panel-label">Wave {state.wave} / 3</span>
          <h1>Mech Salvage</h1>
        </div>
        <button className="icon-button" type="button" onClick={onRestart} aria-label="Restart run" title="Restart run">
          <RotateCcw size={18} />
        </button>
      </header>

      <section className="stat-row" aria-label="Run status">
        <span>Scrap <strong>{state.scrap}</strong></span>
        <span>Status <strong>{state.status}</strong></span>
      </section>

      <section className="unit-list" aria-label="Mechs">
        {Object.values(state.units).map((unit) => (
          <button className={unit.id === state.selectedUnitId ? 'unit-card active' : 'unit-card'} type="button" key={unit.id} onClick={() => onSelectUnit(unit.id)}>
            <span className="unit-title">{unitIcon(unit.id)} {unit.name}</span>
            <strong>{unit.hp}/{unit.maxHp} HP</strong>
          </button>
        ))}
      </section>

      {selected && state.status === 'playing' ? (
        <section className="skill-panel" aria-label="Skills">
          <span className="panel-label">Selected mech</span>
          <h2>{selected.name}</h2>
          <button className={selectedSkill === selected.skill ? 'primary active' : 'primary'} type="button" onClick={() => onSelectSkill(selected.skill)}>
            <Crosshair size={18} />
            {skillLabels[selected.skill]}
          </button>
        </section>
      ) : null}

      {state.status === 'upgrade' ? (
        <section className="upgrade-panel" aria-label="Upgrade choices">
          <h2>Choose upgrade</h2>
          {(Object.keys(upgradeLabels) as UpgradeId[]).map((upgrade) => (
            <button type="button" key={upgrade} onClick={() => onUpgrade(upgrade)}>
              <Wrench size={16} />
              {upgradeLabels[upgrade]}
            </button>
          ))}
        </section>
      ) : null}

      {(state.status === 'won' || state.status === 'lost') ? (
        <section className="result-panel">
          <h2>{state.status === 'won' ? 'Run secured' : 'Squad offline'}</h2>
          <button className="primary" type="button" onClick={onRestart}><RotateCcw size={18} /> Play again</button>
        </section>
      ) : null}

      <section className="log-panel" aria-label="Combat log">
        <h2>Log</h2>
        {state.log.map((entry, index) => <p key={`${entry}-${index}`}>{entry}</p>)}
      </section>
    </aside>
  );
}

function unitIcon(unitId: UnitId) {
  if (unitId === 'bulwark') return <Shield size={16} />;
  if (unitId === 'tinker') return <Wrench size={16} />;
  return <Zap size={16} />;
}
