import React from 'react';
import Icon from '../Icon/Icon';
import './CyclePhase.css';

/**
 * Carte d'affichage de la phase du cycle.
 * `phase` est l'entrée PHASE_INFO correspondant à la phase courante
 * (name, description, quote, color, icon).
 */
function CyclePhase({ phase }) {
  return (
    <section className="cycle-phase" style={{ '--phase-color': phase.color }}>
      <div className="phase-header">
        <span className="phase-icon" style={{ color: phase.color }}>
          <Icon name={phase.icon} size={30} strokeWidth={1.8} />
        </span>
        <div className="phase-info">
          <h2>{phase.name}</h2>
          <p>{phase.description}</p>
        </div>
      </div>
      <div className="phase-indicator">
        <div className="phase-bar" style={{ backgroundColor: phase.color }}></div>
      </div>
    </section>
  );
}

export default CyclePhase;
