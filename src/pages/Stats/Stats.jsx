import React, { useMemo } from 'react';
import { useCycle } from '../../context/CycleContext';
import {
  CYCLE_PHASES,
  PHASE_INFO,
  SYMPTOM_BY_ID,
  HEALTH_SOURCES,
  MEDICAL_DISCLAIMER,
} from '../../constants/cycle.js';
import { getPhaseForCycleDay, getPhaseForDate } from '../../utils/cycle.js';
import Icon from '../../components/Icon/Icon';
import './Stats.css';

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
    <div className="stats-page">
      <header className="stats-header">
        <h1>Statistiques</h1>
        <p>Analyse de votre cycle menstruel</p>
      </header>

      <section className="stats-overview">
        <h2>Aperçu du cycle</h2>
        <div className="overview-cards">
          <div className="overview-card">
            <div className="card-icon cycle-icon"><Icon name="calendar" size={22} /></div>
            <div className="card-content">
              <span className="card-label">Durée moyenne du cycle</span>
              <span className="card-value">
                {cycleStats.averageCycleLength
                  ? `${cycleStats.averageCycleLength} jours`
                  : 'N/A'}
              </span>
            </div>
          </div>

          <div className="overview-card">
            <div className="card-icon period-icon"><Icon name="droplet" size={22} /></div>
            <div className="card-content">
              <span className="card-label">Durée moyenne des règles</span>
              <span className="card-value">
                {cycleStats.averagePeriodLength
                  ? `${cycleStats.averagePeriodLength} jours`
                  : 'N/A'}
              </span>
            </div>
          </div>

          <div className="overview-card">
            <div className="card-icon regularity-icon">
              {cycleStats.regularity === 'Régulier'
                ? <Icon name="check-circle" size={22} />
                : cycleStats.regularity === 'Légèrement irrégulier'
                ? <Icon name="alert-triangle" size={22} />
                : <Icon name="x-circle" size={22} />}
            </div>
            <div className="card-content">
              <span className="card-label">Régularité</span>
              <span className="card-value">{cycleStats.regularity || 'N/A'}</span>
            </div>
          </div>

          <div className="overview-card">
            <div className="card-icon total-icon"><Icon name="bar-chart" size={22} /></div>
            <div className="card-content">
              <span className="card-label">Périodes enregistrées</span>
              <span className="card-value">{cycleData.periods.length}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="phase-distribution">
        <h2>Répartition des phases du cycle</h2>
        <div className="phase-chart">
          {Object.values(CYCLE_PHASES).map((phase) => {
            const info = PHASE_INFO[phase];
            const count = phaseDistribution[phase] || 0;
            const percentage = Math.round((count / cycleLength) * 100);

            return (
              <div key={phase} className="phase-card" style={{ '--phase-color': info.color }}>
                <div className="phase-info">
                  <span className="phase-name">{info.name}</span>
                  <span className="phase-percentage">{percentage}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="phase-education">
        <h2>Comprendre les phases de votre cycle</h2>
        <p className="section-intro">
          Le cycle menstruel se divise en 5 phases. Chacune a un rôle précis — les
          connaître aide à interpréter ce que vous ressentez.
        </p>
        <div className="phase-education-grid">
          {Object.values(CYCLE_PHASES).map((phase) => {
            const info = PHASE_INFO[phase];
            return (
              <article
                key={phase}
                className="phase-education-card"
                style={{ '--phase-color': info.color }}
              >
                <header>
                  <span className="phase-education-icon"><Icon name={info.icon} size={26} strokeWidth={1.8} /></span>
                  <div>
                    <h3>{info.name}</h3>
                    <p className="phase-education-desc">{info.description}</p>
                  </div>
                </header>
                <blockquote className="phase-education-quote">
                  {info.quote}
                  {info.quoteOriginal && (
                    <span className="phase-quote-original">
                      Texte original : « {info.quoteOriginal} »
                    </span>
                  )}
                </blockquote>
                <footer className="phase-education-sources">
                  <><Icon name="book-open" size={13} className="inline-icon" /> Citation : </>
                  <a
                    href={info.citedSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {info.citedSource.name}
                  </a>
                  {' '}· <Icon name="check-circle" size={12} className="inline-icon" /> fait vérifié par croisement ({info.verifiedBy.length}{''}
                  source{info.verifiedBy.length > 1 ? 's' : ''} indépendantes) :{' '}
                  {info.verifiedBy.map((s, i) => (
                    <span key={s.url}>
                      {i > 0 ? ', ' : ''}
                      <a href={s.url} target="_blank" rel="noopener noreferrer">
                        {s.name}
                      </a>
                    </span>
                  ))}
                </footer>
              </article>
            );
          })}
        </div>

        <div className="health-sources">
          <h3><Icon name="book-open" size={18} className="inline-icon" /> Sources fiables pour aller plus loin</h3>
          <ul>
            {HEALTH_SOURCES.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.name}
                </a>{' '}
                — {source.desc}
              </li>
            ))}
          </ul>
          <p className="medical-disclaimer"><Icon name="info" size={14} className="inline-icon" /> {MEDICAL_DISCLAIMER}</p>
        </div>
      </section>

      <section className="symptoms-stats">
        <h2>Statistiques des symptômes</h2>
        <div className="symptoms-grid">
          <div className="symptom-stat-card total">
            <span className="stat-number">{symptomStats.total}</span>
            <span className="stat-label">Total des symptômes</span>
          </div>

          {symptomStats.mostCommon.map((item) => {
            const percentage = Math.round((item.count / symptomStats.total) * 100);
            return (
              <div key={item.type} className="symptom-stat-card">
                <span className="stat-number">{item.count}</span>
                <span className="stat-label">
                  {SYMPTOM_BY_ID[item.type]?.name || item.type}
                </span>
                <span className="stat-percentage">{percentage}%</span>
              </div>
            );
          })}

          {symptomStats.mostCommon.length < 4 &&
            Array.from({ length: 4 - symptomStats.mostCommon.length }).map((_, i) => (
              <div key={`empty-${i}`} className="symptom-stat-card empty">
                <span className="stat-label">Aucun</span>
              </div>
            ))}
        </div>
      </section>

      <section className="symptoms-by-phase">
        <h2>Symptômes par phase du cycle</h2>
        <div className="phase-symptoms-grid">
          {Object.values(CYCLE_PHASES).map((phase) => {
            const info = PHASE_INFO[phase];
            const count = symptomsByPhase[phase] || 0;

            return (
              <div
                key={phase}
                className="phase-symptom-card"
                style={{ '--phase-color': info.color }}
              >
                <div className="phase-symptom-header">
                  <span className="phase-symptom-name">{info.name}</span>
                </div>
                <span className="phase-symptom-count">{count}</span>
                <span className="phase-symptom-label">symptômes</span>
              </div>
            );
          })}
        </div>
      </section>

      {cycleStats.intervals.length > 1 && (
        <section className="cycle-history">
          <h2>Historique des cycles</h2>
          <div className="cycle-history-chart">
            {cycleStats.intervals.map((interval, index) => (
              <div
                key={index}
                className="cycle-interval"
                style={{ height: `${interval * 2}px` }}
              >
                <span className="interval-value">{interval}j</span>
              </div>
            ))}
          </div>
          <div className="cycle-history-labels">
            {cycleStats.intervals.map((_, index) => (
              <span key={index} className="interval-label">
                Cycle {index + 1}
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="insights">
        <h2>Insights</h2>
        <div className="insights-list">
          {cycleStats.regularity === 'Régulier' && (
            <div className="insight-card">
              <span className="insight-icon"><Icon name="check-circle" size={18} /></span>
              <span className="insight-text">
                Votre cycle est régulier, ce qui est excellent pour la planification
              </span>
            </div>
          )}
          {cycleStats.regularity && cycleStats.regularity !== 'Régulier' && (
            <div className="insight-card">
              <span className="insight-icon"><Icon name="info" size={18} /></span>
              <span className="insight-text">
                Votre cycle est irrégulier. Cela peut être normal, mais vous pouvez
                consulter un professionnel de santé si cela vous préoccupe
              </span>
            </div>
          )}
          {cycleStats.averageCycleLength && cycleStats.averageCycleLength < 21 && (
            <div className="insight-card">
              <span className="insight-icon"><Icon name="info" size={18} /></span>
              <span className="insight-text">
                Votre cycle est court (moins de 21 jours). Cela peut indiquer une
                ovulation précoce
              </span>
            </div>
          )}
          {cycleStats.averageCycleLength && cycleStats.averageCycleLength > 35 && (
            <div className="insight-card">
              <span className="insight-icon"><Icon name="info" size={18} /></span>
              <span className="insight-text">
                Votre cycle est long (plus de 35 jours). Cela peut être normal, mais
                vous pouvez en parler à votre médecin
              </span>
            </div>
          )}
          {symptomStats.total === 0 && (
            <div className="insight-card">
              <span className="insight-icon"><Icon name="sparkles" size={18} /></span>
              <span className="insight-text">
                Commencez à enregistrer vos symptômes pour obtenir des insights plus
                personnalisés
              </span>
            </div>
          )}
          {symptomStats.total > 0 && (
            <div className="insight-card">
              <span className="insight-icon"><Icon name="bar-chart" size={18} /></span>
              <span className="insight-text">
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
