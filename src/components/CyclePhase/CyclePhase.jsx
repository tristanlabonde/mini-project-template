import React from 'react';
import styles from './CyclePhase.module.css';
// Helper : className -> classes du CSS module (les classes UI globales restent telles quelles)
const UI_GLOBAL = new Set(["modal-overlay","modal-content","modal-header","close-button","form-group","form-actions","cancel-button","submit-button","error-message","warning-message"]);
const s = (str) => str.split(/\s+/).filter(Boolean).map((c) => (UI_GLOBAL.has(c) ? c : styles[c])).filter(Boolean).join(' ');


/**
 * Carte d'affichage de la phase du cycle.
 * `phase` est l'entrée PHASE_INFO correspondant à la phase courante
 * (name, description, longDescription, color, icon).
 */
function CyclePhase({ phase }) {
  return (
    <section className={s('cycle-phase')} style={{ '--phase-color': phase.color }}>
      <div className={s('phase-header')}>
        <span className={s('phase-icon')} style={{ color: phase.color }}>
          {phase.icon}
        </span>
        <div className={s('phase-info')}>
          <h2>{phase.name}</h2>
          <p>{phase.description}</p>
        </div>
      </div>
      <div className={s('phase-indicator')}>
        <div className={s('phase-bar')} style={{ backgroundColor: phase.color }}></div>
      </div>
    </section>
  );
}

export default CyclePhase;
