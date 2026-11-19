import React, { useState, useEffect } from 'react';
import { CYCLE_PHASES, FLOW_LEVELS, formatDate, getCycleDay, calculateSymptomStats } from '../utils/cycleUtils';
import PeriodTracker from './PeriodTracker';
import QuickSymptom from './QuickSymptom';
import CyclePhase from './CyclePhase';
import Predictions from './Predictions';
import '../styles/Dashboard.css';

function Dashboard({ cycleData, saveCycleData }) {
  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [showSymptomModal, setShowSymptomModal] = useState(false);

  useEffect(() => {
    // Rafraîchir les données au montage
  }, []);

  const handleAddPeriod = (period) => {
    saveCycleData(prev => {
      const newPeriod = {
        id: Date.now().toString(),
        ...period,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        periods: [...prev.periods, newPeriod].sort((a, b) => new Date(a.startDate) - new Date(b.startDate)),
      };
    });
    setShowPeriodModal(false);
  };

  const handleAddSymptom = (symptom) => {
    saveCycleData(prev => {
      const newSymptom = {
        id: Date.now().toString(),
        ...symptom,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        symptoms: [...prev.symptoms, newSymptom].sort((a, b) => new Date(a.date) - new Date(b.date)),
      };
    });
    setShowSymptomModal(false);
  };

  const currentPhase = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Vérifier si aujourd'hui est un jour de menstruation
    const todayPeriod = cycleData.periods.find(period => {
      const start = new Date(period.startDate);
      start.setHours(0, 0, 0, 0);
      const end = period.endDate ? new Date(period.endDate) : start;
      end.setHours(0, 0, 0, 0);
      return today >= start && today <= end;
    });

    if (todayPeriod) {
      return CYCLE_PHASES.MENSTRUATION;
    }

    // Trouver la dernière période
    const lastPeriod = cycleData.periods.length > 0 
      ? cycleData.periods[cycleData.periods.length - 1] 
      : null;
    
    if (!lastPeriod) {
      return CYCLE_PHASES.FOLLICULAR;
    }

    const lastStartDate = new Date(lastPeriod.startDate);
    lastStartDate.setHours(0, 0, 0, 0);
    
    const daysSinceLastPeriod = Math.floor((today - lastStartDate) / (1000 * 60 * 60 * 24));
    const averageCycleLength = cycleData.settings.averageCycleLength || 28;

    const periodLength = cycleData.settings.averagePeriodLength || 5;
    const follicularEnd = periodLength;
    const ovulationDay = Math.min(14, averageCycleLength - 14);
    const lutealStart = ovulationDay + 1;
    const lutealEnd = averageCycleLength - 3;

    if (daysSinceLastPeriod < follicularEnd) {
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

  const phase = currentPhase();
  const cycleDay = getCycleDay(cycleData);
  const symptomStats = calculateSymptomStats(cycleData.symptoms, cycleData);

  const getPhaseInfo = (phase) => {
    switch (phase) {
      case CYCLE_PHASES.MENSTRUATION:
        return {
          name: 'Menstruation',
          description: 'Jours de règles',
          color: '#e74c3c',
          icon: '🩸',
        };
      case CYCLE_PHASES.FOLLICULAR:
        return {
          name: 'Phase folliculaire',
          description: 'Préparation à l\'ovulation',
          color: '#3498db',
          icon: '🌱',
        };
      case CYCLE_PHASES.OVULATION:
        return {
          name: 'Ovulation',
          description: 'Période fertile',
          color: '#9b59b6',
          icon: '✨',
        };
      case CYCLE_PHASES.LUTEAL:
        return {
          name: 'Phase lutéale',
          description: 'Après l\'ovulation',
          color: '#f39c12',
          icon: '🌙',
        };
      case CYCLE_PHASES.PREMENSTRUAL:
        return {
          name: 'Phase prémenstruelle',
          description: 'Avant les règles',
          color: '#e67e22',
          icon: '🌧️',
        };
      default:
        return {
          name: 'Inconnu',
          description: 'Phase inconnue',
          color: '#95a5a6',
          icon: '❓',
        };
    }
  };

  const phaseInfo = getPhaseInfo(phase);

  // Calculer les prédictions
  const getPredictions = () => {
    const lastPeriod = cycleData.periods.length > 0 ? cycleData.periods[cycleData.periods.length - 1] : null;
    const lastStartDate = lastPeriod?.startDate || cycleData.settings.lastPeriodStart;
    
    if (!lastStartDate) return null;
    
    const averageCycleLength = cycleData.settings.averageCycleLength || 28;
    const averagePeriodLength = cycleData.settings.averagePeriodLength || 5;
    
    const nextPeriod = new Date(lastStartDate);
    nextPeriod.setDate(nextPeriod.getDate() + averageCycleLength);
    
    const ovulation = new Date(lastStartDate);
    ovulation.setDate(ovulation.getDate() + averageCycleLength - 14);
    
    const fertileWindowStart = new Date(ovulation);
    fertileWindowStart.setDate(fertileWindowStart.getDate() - 5);
    
    const fertileWindowEnd = new Date(ovulation);
    fertileWindowEnd.setDate(fertileWindowEnd.getDate() + 1);
    
    return {
      nextPeriod,
      ovulation,
      fertileWindowStart,
      fertileWindowEnd,
    };
  };

  const predictions = getPredictions();

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="greeting">
          <h1>Bonjour !</h1>
          <p>{formatDate(new Date(), { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <span className="stat-value">{cycleDay || '?'}</span>
            <span className="stat-label">Jour du cycle</span>
          </div>
        </div>
      </header>

      <CyclePhase phase={phaseInfo} />

      {predictions && (
        <Predictions predictions={predictions} />
      )}

      <section className="quick-actions">
        <h2>Actions rapides</h2>
        <div className="action-buttons">
          <button 
            className="action-button" 
            onClick={() => setShowPeriodModal(true)}
          >
            <span className="action-icon">🩸</span>
            <span>Enregistrer règles</span>
          </button>
          <button 
            className="action-button" 
            onClick={() => setShowSymptomModal(true)}
          >
            <span className="action-icon">💭</span>
            <span>Ajouter symptôme</span>
          </button>
        </div>
      </section>

      {cycleData.periods.length > 0 && (
        <section className="last-period">
          <h2>Dernière période</h2>
          <div className="period-card">
            <div className="period-info">
              <span className="period-date">
                {formatDate(cycleData.periods[cycleData.periods.length - 1].startDate)}
              </span>
              {cycleData.periods[cycleData.periods.length - 1].endDate && (
                <span className="period-duration">
                  ({Math.floor((new Date(cycleData.periods[cycleData.periods.length - 1].endDate) - new Date(cycleData.periods[cycleData.periods.length - 1].startDate)) / (1000 * 60 * 60 * 24)) + 1} jours)
                </span>
              )}
            </div>
            <div className="period-flow">
              Niveau: {FLOW_LEVELS[cycleData.periods[cycleData.periods.length - 1].flowLevel || 'medium']}
            </div>
          </div>
        </section>
      )}

      {cycleData.symptoms.length > 0 && (
        <section className="recent-symptoms">
          <h2>Symptômes récents</h2>
          <div className="symptoms-list">
            {cycleData.symptoms
              .slice(0, 3)
              .map(symptom => (
                <div key={symptom.id} className="symptom-item">
                  <span className="symptom-date">{formatDate(symptom.date, { month: 'short', day: 'numeric' })}</span>
                  <span className="symptom-name">{symptom.type}</span>
                  <span className={`symptom-severity severity-${symptom.severity}`}>
                    {symptom.severity}
                  </span>
                </div>
              ))}
          </div>
        </section>
      )}

      {showPeriodModal && (
        <PeriodTracker
          onClose={() => setShowPeriodModal(false)}
          onSubmit={handleAddPeriod}
          existingPeriods={cycleData.periods}
        />
      )}

      {showSymptomModal && (
        <QuickSymptom
          onClose={() => setShowSymptomModal(false)}
          onSubmit={handleAddSymptom}
          date={new Date().toISOString().split('T')[0]}
        />
      )}
    </div>
  );
}

export default Dashboard;
