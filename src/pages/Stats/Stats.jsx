import React, { useMemo } from 'react';
import { useCycle } from '../../context/CycleContext';
import { CYCLE_PHASES, PHASE_INFO, SYMPTOM_BY_ID } from '../../constants/cycle.js';
import { getPhaseForCycleDay, getPhaseForDate } from '../../utils/cycle.js';
import styles from './Stats.module.css';
// Helper : className -> classes du CSS module (les classes UI globales restent telles quelles)
const UI_GLOBAL = new Set(["modal-overlay","modal-content","modal-header","close-button","form-group","form-actions","cancel-button","submit-button","error-message","warning-message"]);
const s = (str) => str.split(/\s+/).filter(Boolean).map((c) => (UI_GLOBAL.has(c) ? c : styles[c])).filter(Boolean).join(' ');


function Stats() {
  const { cycleData, cycleStats, symptomStats } = useCycle();

  // Répartition des phases sur un cycle moyen (pourcentage de chaque phase)
  const phaseDistribution = useMemo(() => {
    const cycleLength = cycleStats.averageCycleLength || 28;
    const periodLength = cycleStats.averagePeriodLength || 5;
    const counts = {};
    for (let day = 0; day < cycleLength; day++) {
      const phase = getPhaseForCycleDay(day, cycleLength, periodLength);
      counts[phase] = (counts[phase] || 0) + 1;
    }
    return counts;
  }, [cycleStats.averageCycleLength, cycleStats.averagePeriodLength]);

  // Nombre de symptômes enregistrés par phase du cycle
  const symptomsByPhase = useMemo(() => {
    const counts = {};
    cycleData.symptoms.forEach((symptom) => {
      const phase = getPhaseForDate(cycleData, symptom.date);
      counts[phase] = (counts[phase] || 0) + 1;
    });
    return counts;
  }, [cycleData]);

  const cycleLength = cycleStats.averageCycleLength || 28;

  return (
    <div className={s('stats-page')}>
      <header className={s('stats-header')}>
        <h1>Statistiques</h1>
        <p>Analyse de votre cycle menstruel</p>
      </header>

      <section className={s('stats-overview')}>
        <h2>Aperçu du cycle</h2>
        <div className={s('overview-cards')}>
          <div className={s('overview-card')}>
            <div className={s('card-icon cycle-icon')}>📅</div>
            <div className={s('card-content')}>
              <span className={s('card-label')}>Durée moyenne du cycle</span>
              <span className={s('card-value')}>
                {cycleStats.averageCycleLength
                  ? `${cycleStats.averageCycleLength} jours`
                  : 'N/A'}
              </span>
            </div>
          </div>

          <div className={s('overview-card')}>
            <div className={s('card-icon period-icon')}>🩸</div>
            <div className={s('card-content')}>
              <span className={s('card-label')}>Durée moyenne des règles</span>
              <span className={s('card-value')}>
                {cycleStats.averagePeriodLength
                  ? `${cycleStats.averagePeriodLength} jours`
                  : 'N/A'}
              </span>
            </div>
          </div>

          <div className={s('overview-card')}>
            <div className={s('card-icon regularity-icon')}>
              {cycleStats.regularity === 'Régulier'
                ? '✅'
                : cycleStats.regularity === 'Légèrement irrégulier'
                ? '⚠️'
                : '❌'}
            </div>
            <div className={s('card-content')}>
              <span className={s('card-label')}>Régularité</span>
              <span className={s('card-value')}>{cycleStats.regularity || 'N/A'}</span>
            </div>
          </div>

          <div className={s('overview-card')}>
            <div className={s('card-icon total-icon')}>📊</div>
            <div className={s('card-content')}>
              <span className={s('card-label')}>Périodes enregistrées</span>
              <span className={s('card-value')}>{cycleData.periods.length}</span>
            </div>
          </div>
        </div>
      </section>

      <section className={s('phase-distribution')}>
        <h2>Répartition des phases du cycle</h2>
        <div className={s('phase-chart')}>
          {Object.values(CYCLE_PHASES).map((phase) => {
            const info = PHASE_INFO[phase];
            const count = phaseDistribution[phase] || 0;
            const percentage = Math.round((count / cycleLength) * 100);

            return (
              <div key={phase} className={s('phase-bar')} style={{ '--phase-color': info.color }}>
                <div className={s('phase-info')}>
                  <span className={s('phase-name')}>{info.name}</span>
                  <span className={s('phase-percentage')}>{percentage}%</span>
                </div>
                <div
                  className={s('phase-bar-visual')}
                  style={{ width: `${percentage}%`, backgroundColor: info.color }}
                ></div>
              </div>
            );
          })}
        </div>
      </section>

      <section className={s('symptoms-stats')}>
        <h2>Statistiques des symptômes</h2>
        <div className={s('symptoms-grid')}>
          <div className={s('symptom-stat-card total')}>
            <span className={s('stat-number')}>{symptomStats.total}</span>
            <span className={s('stat-label')}>Total des symptômes</span>
          </div>

          {symptomStats.mostCommon.map((item) => {
            const percentage = Math.round((item.count / symptomStats.total) * 100);
            return (
              <div key={item.type} className={s('symptom-stat-card')}>
                <span className={s('stat-number')}>{item.count}</span>
                <span className={s('stat-label')}>
                  {SYMPTOM_BY_ID[item.type]?.name || item.type}
                </span>
                <span className={s('stat-percentage')}>{percentage}%</span>
              </div>
            );
          })}

          {symptomStats.mostCommon.length < 4 &&
            Array.from({ length: 4 - symptomStats.mostCommon.length }).map((_, i) => (
              <div key={`empty-${i}`} className={s('symptom-stat-card empty')}>
                <span className={s('stat-label')}>Aucun</span>
              </div>
            ))}
        </div>
      </section>

      <section className={s('symptoms-by-phase')}>
        <h2>Symptômes par phase du cycle</h2>
        <div className={s('phase-symptoms-grid')}>
          {Object.values(CYCLE_PHASES).map((phase) => {
            const info = PHASE_INFO[phase];
            const count = symptomsByPhase[phase] || 0;

            return (
              <div
                key={phase}
                className={s('phase-symptom-card')}
                style={{ '--phase-color': info.color }}
              >
                <div className={s('phase-symptom-header')}>
                  <span className={s('phase-symptom-name')}>{info.name}</span>
                </div>
                <span className={s('phase-symptom-count')}>{count}</span>
                <span className={s('phase-symptom-label')}>symptômes</span>
              </div>
            );
          })}
        </div>
      </section>

      {cycleStats.intervals.length > 1 && (
        <section className={s('cycle-history')}>
          <h2>Historique des cycles</h2>
          <div className={s('cycle-history-chart')}>
            {cycleStats.intervals.map((interval, index) => (
              <div
                key={index}
                className={s('cycle-interval')}
                style={{ height: `${interval * 2}px` }}
              >
                <span className={s('interval-value')}>{interval}j</span>
              </div>
            ))}
          </div>
          <div className={s('cycle-history-labels')}>
            {cycleStats.intervals.map((_, index) => (
              <span key={index} className={s('interval-label')}>
                Cycle {index + 1}
              </span>
            ))}
          </div>
        </section>
      )}

      <section className={s('insights')}>
        <h2>Insights</h2>
        <div className={s('insights-list')}>
          {cycleStats.regularity === 'Régulier' && (
            <div className={s('insight-card')}>
              <span className={s('insight-icon')}>✅</span>
              <span className={s('insight-text')}>
                Votre cycle est régulier, ce qui est excellent pour la planification
              </span>
            </div>
          )}
          {cycleStats.regularity && cycleStats.regularity !== 'Régulier' && (
            <div className={s('insight-card')}>
              <span className={s('insight-icon')}>ℹ️</span>
              <span className={s('insight-text')}>
                Votre cycle est irrégulier. Cela peut être normal, mais vous pouvez
                consulter un professionnel de santé si cela vous préoccupe
              </span>
            </div>
          )}
          {cycleStats.averageCycleLength && cycleStats.averageCycleLength < 21 && (
            <div className={s('insight-card')}>
              <span className={s('insight-icon')}>ℹ️</span>
              <span className={s('insight-text')}>
                Votre cycle est court (moins de 21 jours). Cela peut indiquer une
                ovulation précoce
              </span>
            </div>
          )}
          {cycleStats.averageCycleLength && cycleStats.averageCycleLength > 35 && (
            <div className={s('insight-card')}>
              <span className={s('insight-icon')}>ℹ️</span>
              <span className={s('insight-text')}>
                Votre cycle est long (plus de 35 jours). Cela peut être normal, mais
                vous pouvez en parler à votre médecin
              </span>
            </div>
          )}
          {symptomStats.total === 0 && (
            <div className={s('insight-card')}>
              <span className={s('insight-icon')}>💡</span>
              <span className={s('insight-text')}>
                Commencez à enregistrer vos symptômes pour obtenir des insights plus
                personnalisés
              </span>
            </div>
          )}
          {symptomStats.total > 0 && (
            <div className={s('insight-card')}>
              <span className={s('insight-icon')}>📊</span>
              <span className={s('insight-text')}>
                Vous avez enregistré {symptomStats.total} symptômes, ce qui vous aide à
                mieux comprendre votre corps
              </span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Stats;
