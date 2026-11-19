import React from 'react';
import { CYCLE_PHASES } from '../utils/cycleUtils';
import '../styles/CyclePhase.css';

function CyclePhase({ phase }) {
  const getPhaseDescription = () => {
    switch (phase.name) {
      case 'Menstruation':
        return {
          title: 'Phase menstruelle',
          description: 'C\'est le premier jour de votre cycle. Votre utérus élimine la muqueuse utérine.'
        };
      case 'Phase folliculaire':
        return {
          title: 'Phase folliculaire',
          description: 'Votre corps se prépare à l\'ovulation. Les follicules dans vos ovaires commencent à mûrir.'
        };
      case 'Ovulation':
        return {
          title: 'Phase d\'ovulation',
          description: 'C\'est votre période la plus fertile ! Un ovule est libéré et peut être fécondé pendant 12-24 heures.'
        };
      case 'Phase lutéale':
        return {
          title: 'Phase lutéale',
          description: 'Le follicule vide devient le corps jaune et produit de la progestérone pour préparer l\'utérus.'
        };
      case 'Phase prémenstruelle':
        return {
          title: 'Phase prémenstruelle',
          description: 'Si la grossesse ne se produit pas, les niveaux d\'hormones chutent, menant à vos règles.'
        };
      default:
        return {
          title: phase.name,
          description: phase.description
        };
    }
  };

  const description = getPhaseDescription();

  return (
    <section className="cycle-phase" style={{ '--phase-color': phase.color }}>
      <div className="phase-header">
        <span className="phase-icon" style={{ color: phase.color }}>
          {phase.icon}
        </span>
        <div className="phase-info">
          <h2>{description.title}</h2>
          <p>{phase.description}</p>
        </div>
      </div>
      <div className="phase-indicator">
        <div 
          className="phase-bar"
          style={{ backgroundColor: phase.color }}
        ></div>
      </div>
    </section>
  );
}

export default CyclePhase;
