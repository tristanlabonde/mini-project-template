import React from 'react';
import { formatDate, calculateSymptomStats, getCycleDay } from '../utils/cycleUtils';
import { CYCLE_PHASES } from '../utils/cycleUtils';
import '../styles/Stats.css';

function Stats({ cycleData }) {
  const symptomStats = calculateSymptomStats(cycleData.symptoms, cycleData);
  const cycleDay = getCycleDay(cycleData);

  // Calculer les statistiques du cycle
  const calculateCycleStats = () => {
    if (cycleData.periods.length < 2) {
      return {
        averageCycleLength: null,
        averagePeriodLength: null,
        nextPeriodPrediction: null,
        cycleRegularity: null,
      };
    }

    const intervals = [];
    const periodLengths = [];

    for (let i = 1; i < cycleData.periods.length; i++) {
      const prevStart = new Date(cycleData.periods[i - 1].startDate);
      const currStart = new Date(cycleData.periods[i].startDate);
      const days = Math.floor((currStart - prevStart) / (1000 * 60 * 60 * 24));
      intervals.push(days);

      if (cycleData.periods[i - 1].endDate) {
        const start = new Date(cycleData.periods[i - 1].startDate);
        const end = new Date(cycleData.periods[i - 1].endDate);
        const length = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
        periodLengths.push(length);
      }
    }

    const avgCycle = intervals.length > 0 
      ? Math.round(intervals.reduce((a, b) => a + b, 0) / intervals.length) 
      : null;

    const avgPeriod = periodLengths.length > 0 
      ? Math.round(periodLengths.reduce((a, b) => a + b, 0) / periodLengths.length) 
      : null;

    // Calculer la régularité
    let cycleRegularity = 'Régulier';
    if (intervals.length > 1) {
      const maxDiff = Math.max(...intervals) - Math.min(...intervals);
      if (maxDiff > 7) {
        cycleRegularity = 'Irrégulier';
      } else if (maxDiff > 3) {
        cycleRegularity = 'Légèrement irrégulier';
      }
    }

    // Prédire la prochaine période
    const lastPeriod = cycleData.periods[cycleData.periods.length - 1];
    const lastStart = new Date(lastPeriod.startDate);
    const nextPeriod = new Date(lastStart);
    nextPeriod.setDate(nextPeriod.getDate() + (avgCycle || 28));

    return {
      averageCycleLength: avgCycle,
      averagePeriodLength: avgPeriod,
      nextPeriodPrediction: nextPeriod,
      cycleRegularity,
      intervals,
      periodLengths,
    };
  };

  const cycleStats = calculateCycleStats();

  // Calculer la phase la plus fréquente
  const getPhaseDistribution = () => {
    const phaseCounts = {
      [CYCLE_PHASES.MENSTRUATION]: 0,
      [CYCLE_PHASES.FOLLICULAR]: 0,
      [CYCLE_PHASES.OVULATION]: 0,
      [CYCLE_PHASES.LUTEAL]: 0,
      [CYCLE_PHASES.PREMENSTRUAL]: 0,
    };

    // Simuler un cycle complet
    const avgCycleLength = cycleStats.averageCycleLength || 28;
    for (let day = 0; day < avgCycleLength; day++) {
      const phase = getPhaseForDay(day, avgCycleLength, cycleData.settings.averagePeriodLength || 5);
      phaseCounts[phase]++;
    }

    return phaseCounts;
  };

  const getPhaseForDay = (day, cycleLength, periodLength) => {
    if (day < periodLength) {
      return CYCLE_PHASES.MENSTRUATION;
    }
    const ovulationDay = Math.min(14, cycleLength - 14);
    const lutealStart = ovulationDay + 1;
    const lutealEnd = cycleLength - 3;

    if (day <= ovulationDay) {
      return CYCLE_PHASES.FOLLICULAR;
    } else if (day === ovulationDay + 1) {
      return CYCLE_PHASES.OVULATION;
    } else if (day <= lutealEnd) {
      return CYCLE_PHASES.LUTEAL;
    } else {
      return CYCLE_PHASES.PREMENSTRUAL;
    }
  };

  const phaseDistribution = getPhaseDistribution();

  // Calculer les symptômes par phase
  const symptomsByPhase = {
    [CYCLE_PHASES.MENSTRUATION]: 0,
    [CYCLE_PHASES.FOLLICULAR]: 0,
    [CYCLE_PHASES.OVULATION]: 0,
    [CYCLE_PHASES.LUTEAL]: 0,
    [CYCLE_PHASES.PREMENSTRUAL]: 0,
  };

  cycleData.symptoms.forEach(symptom => {
    const symptomDate = new Date(symptom.date);
    const phase = getPhaseForDayInCycle(symptomDate, cycleData);
    if (phase) {
      symptomsByPhase[phase]++;
    }
  });

  const getPhaseForDayInCycle = (date, cycleData) => {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    // Vérifier si c'est un jour de menstruation
    const periodOnDate = cycleData.periods.find(period => {
      const start = new Date(period.startDate);
      start.setHours(0, 0, 0, 0);
      const end = period.endDate ? new Date(period.endDate) : start;
      end.setHours(0, 0, 0, 0);
      return targetDate >= start && targetDate <= end;
    });

    if (periodOnDate) {
      return CYCLE_PHASES.MENSTRUATION;
    }

    // Trouver la dernière période avant cette date
    const lastPeriodBefore = cycleData.periods
      .filter(period => new Date(period.startDate) <= targetDate)
      .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))[0];

    if (!lastPeriodBefore) {
      return CYCLE_PHASES.FOLLICULAR;
    }

    const lastStartDate = new Date(lastPeriodBefore.startDate);
    lastStartDate.setHours(0, 0, 0, 0);
    
    const daysSinceLastPeriod = Math.floor((targetDate - lastStartDate) / (1000 * 60 * 60 * 24));
    const averageCycleLength = cycleData.settings.averageCycleLength || 28;
    const periodLength = cycleData.settings.averagePeriodLength || 5;

    const ovulationDay = Math.min(14, averageCycleLength - 14);
    const lutealStart = ovulationDay + 1;
    const lutealEnd = averageCycleLength - 3;

    if (daysSinceLastPeriod < periodLength) {
      return CYCLE_PHASES.MENSTRUATION;
    } else if (daysSinceLastPeriod <= ovulationDay) {
      return CYCLE_PHASES.FOLLICULAR;
    } else if (daysSinceLastPeriod === ovulationDay + 1) {
      return CYCLE_PHASES.OVULATION;
    } else if (daysSinceLastPeriod <= lutealEnd) {
      return CYCLE_PHASES.LUTEAL;
    } else {
      return CYCLE_PHASES.PREMENSTRUAL;
    }
  };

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
            <div className="card-icon cycle-icon">📅</div>
            <div className="card-content">
              <span className="card-label">Durée moyenne du cycle</span>
              <span className="card-value">
                {cycleStats.averageCycleLength ? `${cycleStats.averageCycleLength} jours` : 'N/A'}
              </span>
            </div>
          </div>

          <div className="overview-card">
            <div className="card-icon period-icon">🩸</div>
            <div className="card-content">
              <span className="card-label">Durée moyenne des règles</span>
              <span className="card-value">
                {cycleStats.averagePeriodLength ? `${cycleStats.averagePeriodLength} jours` : 'N/A'}
              </span>
            </div>
          </div>

          <div className="overview-card">
            <div className="card-icon regularity-icon">
              {cycleStats.cycleRegularity === 'Régulier' ? '✅' : 
               cycleStats.cycleRegularity === 'Légèrement irrégulier' ? '⚠️' : '❌'}
            </div>
            <div className="card-content">
              <span className="card-label">Régularité</span>
              <span className="card-value">{cycleStats.cycleRegularity || 'N/A'}</span>
            </div>
          </div>

          <div className="overview-card">
            <div className="card-icon total-icon">📊</div>
            <div className="card-content">
              <span className="card-label">Périodes enregistrées</span>
              <span className="card-value">{cycleData.periods.length}</span>
            </div>
          </div>
        </div>
      </section>

      {cycleStats.averageCycleLength && (
        <section className="phase-distribution">
          <h2>Répartition des phases du cycle</h2>
          <div className="phase-chart">
            {Object.entries(phaseDistribution).map(([phase, count]) => {
              const phaseName = phase === CYCLE_PHASES.MENSTRUATION ? 'Menstruation' :
                               phase === CYCLE_PHASES.FOLLICULAR ? 'Folliculaire' :
                               phase === CYCLE_PHASES.OVULATION ? 'Ovulation' :
                               phase === CYCLE_PHASES.LUTEAL ? 'Lutéale' : 'Prémenstruelle';
              const color = phase === CYCLE_PHASES.MENSTRUATION ? '#e74c3c' :
                           phase === CYCLE_PHASES.FOLLICULAR ? '#3498db' :
                           phase === CYCLE_PHASES.OVULATION ? '#9b59b6' :
                           phase === CYCLE_PHASES.LUTEAL ? '#f39c12' : '#e67e22';
              const percentage = Math.round((count / cycleStats.averageCycleLength) * 100);

              return (
                <div key={phase} className="phase-bar" style={{ '--phase-color': color }}>
                  <div className="phase-info">
                    <span className="phase-name">{phaseName}</span>
                    <span className="phase-percentage">{percentage}%</span>
                  </div>
                  <div className="phase-bar-visual" style={{ width: `${percentage}%` }}></div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="symptoms-stats">
        <h2>Statistiques des symptômes</h2>
        <div className="symptoms-grid">
          <div className="symptom-stat-card total">
            <span className="stat-number">{symptomStats.total}</span>
            <span className="stat-label">Total des symptômes</span>
          </div>
          
          {symptomStats.mostCommon.map((item, index) => {
            const symptomName = cycleData.symptoms.find(s => s.type === item.type)?.type || item.type;
            const percentage = Math.round((item.count / symptomStats.total) * 100);
            return (
              <div key={index} className="symptom-stat-card">
                <span className="stat-number">{item.count}</span>
                <span className="stat-label">{symptomName}</span>
                <span className="stat-percentage">{percentage}%</span>
              </div>
            );
          })}
          
          {symptomStats.mostCommon.length < 4 && (
            Array.from({ length: 4 - symptomStats.mostCommon.length }).map((_, i) => (
              <div key={`empty-${i}`} className="symptom-stat-card empty">
                <span className="stat-label">Aucun</span>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="symptoms-by-phase">
        <h2>Symptômes par phase du cycle</h2>
        <div className="phase-symptoms-grid">
          {Object.entries(symptomsByPhase).map(([phase, count]) => {
            const phaseName = phase === CYCLE_PHASES.MENSTRUATION ? 'Menstruation' :
                             phase === CYCLE_PHASES.FOLLICULAR ? 'Folliculaire' :
                             phase === CYCLE_PHASES.OVULATION ? 'Ovulation' :
                             phase === CYCLE_PHASES.LUTEAL ? 'Lutéale' : 'Prémenstruelle';
            const color = phase === CYCLE_PHASES.MENSTRUATION ? '#e74c3c' :
                         phase === CYCLE_PHASES.FOLLICULAR ? '#3498db' :
                         phase === CYCLE_PHASES.OVULATION ? '#9b59b6' :
                         phase === CYCLE_PHASES.LUTEAL ? '#f39c12' : '#e67e22';

            return (
              <div key={phase} className="phase-symptom-card" style={{ '--phase-color': color }}>
                <div className="phase-symptom-header">
                  <span className="phase-symptom-name">{phaseName}</span>
                </div>
                <span className="phase-symptom-count">{count}</span>
                <span className="phase-symptom-label">symptômes</span>
              </div>
            );
          })}
        </div>
      </section>

      {cycleStats.intervals && cycleStats.intervals.length > 1 && (
        <section className="cycle-history">
          <h2>Historique des cycles</h2>
          <div className="cycle-history-chart">
            {cycleStats.intervals.map((interval, index) => (
              <div key={index} className="cycle-interval" style={{ height: `${interval * 2}px` }}>
                <span className="interval-value">{interval}j</span>
              </div>
            ))}
          </div>
          <div className="cycle-history-labels">
            {cycleStats.intervals.map((_, index) => (
              <span key={index} className="interval-label">Cycle {index + 1}</span>
            ))}
          </div>
        </section>
      )}

      <section className="insights">
        <h2>Insights</h2>
        <div className="insights-list">
          {cycleStats.cycleRegularity === 'Régulier' && (
            <div className="insight-card">
              <span className="insight-icon">✅</span>
              <span className="insight-text">Votre cycle est régulier, ce qui est excellent pour la planification</span>
            </div>
          )}
          {cycleStats.cycleRegularity !== 'Régulier' && (
            <div className="insight-card">
              <span className="insight-icon">ℹ️</span>
              <span className="insight-text">Votre cycle est irrégulier. Cela peut être normal, mais vous pouvez consulter un professionnel de santé si cela vous préoccupe</span>
            </div>
          )}
          {cycleStats.averageCycleLength && cycleStats.averageCycleLength < 21 && (
            <div className="insight-card">
              <span className="insight-icon">ℹ️</span>
              <span className="insight-text">Votre cycle est court (moins de 21 jours). Cela peut indiquer une ovulation précoce</span>
            </div>
          )}
          {cycleStats.averageCycleLength && cycleStats.averageCycleLength > 35 && (
            <div className="insight-card">
              <span className="insight-icon">ℹ️</span>
              <span className="insight-text">Votre cycle est long (plus de 35 jours). Cela peut être normal, mais vous pouvez en parler à votre médecin</span>
            </div>
          )}
          {symptomStats.total === 0 && (
            <div className="insight-card">
              <span className="insight-icon">💡</span>
              <span className="insight-text">Commencez à enregistrer vos symptômes pour obtenir des insights plus personnalisés</span>
            </div>
          )}
          {symptomStats.total > 0 && (
            <div className="insight-card">
              <span className="insight-icon">📊</span>
              <span className="insight-text">Vous avez enregistré {symptomStats.total} symptômes, ce qui vous aide à mieux comprendre votre corps</span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Stats;
