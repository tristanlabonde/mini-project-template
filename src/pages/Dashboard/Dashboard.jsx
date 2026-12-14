import React, { useState } from 'react';
import { useCycle } from '../../context/CycleContext';
import { PHASE_INFO, FLOW_LABELS, SYMPTOM_BY_ID, SEVERITY_LABELS } from '../../constants/cycle.js';
import { formatDate, toLocalISODate } from '../../utils/dates.js';
import { getPeriodLength } from '../../utils/cycle.js';
import Icon from '../../components/Icon/Icon';
import CyclePhase from '../../components/CyclePhase/CyclePhase';
import Predictions from '../../components/Predictions/Predictions';
import PeriodTracker from '../../components/PeriodTracker/PeriodTracker';
import QuickSymptom from '../../components/QuickSymptom/QuickSymptom';
import './Dashboard.css';

function Dashboard() {
  const {
    cycleData,
    currentPhase,
    cycleDay,
    predictions,
    addPeriod,
    updatePeriod,
    deletePeriod,
    addSymptom,
  } = useCycle();

  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [showSymptomModal, setShowSymptomModal] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState(null);

  // Fonction pour enregistrer rapidement une période commençant aujourd'hui
  const handleQuickPeriodStart = () => {
    addPeriod({
      startDate: toLocalISODate(new Date()),
      endDate: null,
      flowLevel: 'medium',
    });
  };

  const phaseInfo = PHASE_INFO[currentPhase];
  const lastPeriod = cycleData.periods[cycleData.periods.length - 1] || null;
  const recentSymptoms = cycleData.symptoms.slice(0, 3);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="greeting">
          <h1>Bonjour !</h1>
          <p>
            {new Date().toLocaleDateString('fr-FR', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <span className="stat-value">{cycleDay || '?'}</span>
            <span className="stat-label">Jour du cycle</span>
          </div>
        </div>
      </header>

      <CyclePhase phase={phaseInfo} />

      {predictions && <Predictions predictions={predictions} />}

      <section className="quick-actions">
        <h2>Actions rapides</h2>
        <div className="action-buttons">
          <button className="action-button" onClick={handleQuickPeriodStart}>
            <span className="action-icon"><Icon name="droplet" size={22} /></span>
            <span>Mes règles commencent aujourd'hui</span>
          </button>
          <button className="action-button" onClick={() => setShowPeriodModal(true)}>
            <span className="action-icon"><Icon name="calendar" size={22} /></span>
            <span>Enregistrer une période</span>
          </button>
          <button className="action-button" onClick={() => setShowSymptomModal(true)}>
            <span className="action-icon"><Icon name="message" size={22} /></span>
            <span>Ajouter un symptôme</span>
          </button>
        </div>
      </section>

      {lastPeriod && (
        <section className="last-period">
          <h2>Dernière période</h2>
          <div className="period-card">
            <div className="period-info">
              <span className="period-date">
                {new Date(lastPeriod.startDate).toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
              {lastPeriod.endDate && (
                <span className="period-to">
                  → {new Date(lastPeriod.endDate).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              )}
              <span className="period-duration">
                ({getPeriodLength(lastPeriod)} jours)
              </span>
            </div>
            <div className="period-flow">
              Niveau : {FLOW_LABELS[lastPeriod.flowLevel] || lastPeriod.flowLevel}
            </div>
            <div className="period-actions">
              <button
                className="edit-button"
                onClick={() => {
                  setEditingPeriod(lastPeriod);
                  setShowPeriodModal(true);
                }}
              >
                Modifier
              </button>
              <button
                className="delete-button"
                onClick={() => {
                  if (window.confirm('Voulez-vous vraiment supprimer cette période ?')) {
                    deletePeriod(lastPeriod.id);
                  }
                }}
              >
                Supprimer
              </button>
            </div>
          </div>
        </section>
      )}

      {recentSymptoms.length > 0 && (
        <section className="recent-symptoms">
          <h2>Symptômes récents</h2>
          <div className="symptoms-list">
            {recentSymptoms.map((symptom) => (
              <div key={symptom.id} className="symptom-item">
                <span className="symptom-date">
                  {new Date(symptom.date).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' })}
                </span>
                <span className="symptom-name">
                  {SYMPTOM_BY_ID[symptom.type]?.name || symptom.type}
                </span>
                <span className={`symptom-severity severity-${symptom.severity}`}>
                  {SEVERITY_LABELS[symptom.severity] || symptom.severity}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {showPeriodModal && (
        <PeriodTracker
          onClose={() => {
            setShowPeriodModal(false);
            setEditingPeriod(null);
          }}
          onSubmit={(periodData) => {
            if (periodData.action === 'delete') {
              deletePeriod(periodData.id);
            } else if (editingPeriod) {
              updatePeriod(editingPeriod.id, periodData);
            } else {
              addPeriod(periodData);
            }
            setShowPeriodModal(false);
            setEditingPeriod(null);
          }}
          existingPeriods={cycleData.periods}
          initialPeriod={editingPeriod}
        />
      )}

      {showSymptomModal && (
        <QuickSymptom
          onClose={() => setShowSymptomModal(false)}
          onSubmit={(symptom) => {
            addSymptom(symptom);
            setShowSymptomModal(false);
          }}
          date={toLocalISODate(new Date())}
        />
      )}
    </div>
  );
}

export default Dashboard;
