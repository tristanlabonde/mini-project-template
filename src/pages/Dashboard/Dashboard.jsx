import React, { useState } from 'react';
import { useCycle } from '../../context/CycleContext';
import { PHASE_INFO, FLOW_LABELS, SYMPTOM_BY_ID, SEVERITY_LABELS } from '../../constants/cycle.js';
import { formatDate, formatShortDate, toLocalISODate } from '../../utils/dates.js';
import { getPeriodLength, isPeriodDay } from '../../utils/cycle.js';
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
  const [editingPeriod, setEditingPeriod] = useState(null);
  const [showSymptomModal, setShowSymptomModal] = useState(false);

  const phaseInfo = PHASE_INFO[currentPhase];
  const lastPeriod = cycleData.periods[cycleData.periods.length - 1] || null;
  const recentSymptoms = cycleData.symptoms.slice(0, 3);
  const periodsDesc = [...cycleData.periods].sort(
    (a, b) => new Date(b.startDate) - new Date(a.startDate)
  );
  const periodToday = isPeriodDay(cycleData.periods, new Date());

  // A4 : bouton 1-clic « règles commencées aujourd'hui »
  const handleQuickPeriodToday = () => {
    if (periodToday) return; // déjà une période enregistrée aujourd'hui
    addPeriod({ startDate: toLocalISODate(new Date()), endDate: null, flowLevel: 'medium' });
  };

  // A2 : édition / suppression
  const openEditPeriod = (period) => {
    setEditingPeriod(period);
    setShowPeriodModal(true);
  };

  const closePeriodModal = () => {
    setShowPeriodModal(false);
    setEditingPeriod(null);
  };

  const handleSubmitPeriod = (period) => {
    if (editingPeriod) {
      updatePeriod(editingPeriod.id, period);
    } else {
      addPeriod(period);
    }
    closePeriodModal();
  };

  const handleDeletePeriod = (id) => {
    if (window.confirm('Supprimer cette période ? Les prédictions seront recalculées.')) {
      deletePeriod(id);
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="greeting">
          <h1>Bonjour !</h1>
          <p>
            {formatDate(new Date(), {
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
          <button
            className="action-button primary"
            onClick={handleQuickPeriodToday}
            disabled={periodToday}
            title={periodToday ? 'Une période est déjà enregistrée aujourd\'hui' : 'Enregistrer une période commençant aujourd\'hui'}
          >
            <span className="action-icon">🩸</span>
            <span>{periodToday ? 'Règles déjà notées aujourd\'hui' : 'Règles commencées aujourd\'hui'}</span>
          </button>
          <button className="action-button" onClick={() => { setEditingPeriod(null); setShowPeriodModal(true); }}>
            <span className="action-icon">📝</span>
            <span>Enregistrer règles (dates)</span>
          </button>
          <button className="action-button" onClick={() => setShowSymptomModal(true)}>
            <span className="action-icon">💭</span>
            <span>Ajouter symptôme</span>
          </button>
        </div>
      </section>

      {lastPeriod && (
        <section className="last-period">
          <h2>Dernière période</h2>
          <div className="period-card">
            <div className="period-info">
              <span className="period-date">{formatDate(lastPeriod.startDate)}</span>
              {lastPeriod.endDate && (
                <span className="period-duration">
                  ({getPeriodLength(lastPeriod)} jours)
                </span>
              )}
            </div>
            <div className="period-flow">
              Niveau : {FLOW_LABELS[lastPeriod.flowLevel] || lastPeriod.flowLevel}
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
                  {formatDate(symptom.date, { month: 'short', day: 'numeric' })}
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

      {periodsDesc.length > 0 && (
        <section className="periods-history">
          <h2>Historique des périodes</h2>
          <div className="periods-list">
            {periodsDesc.map((period) => (
              <div key={period.id} className="period-card editable">
                <div className="period-info">
                  <span className="period-date">
                    {formatShortDate(period.startDate)}
                    {period.endDate
                      ? ` – ${formatShortDate(period.endDate)}`
                      : ' – en cours'}
                  </span>
                  <span className="period-duration">{getPeriodLength(period)} j</span>
                  <span className="period-flow">{FLOW_LABELS[period.flowLevel] || period.flowLevel}</span>
                </div>
                <div className="period-actions">
                  <button
                    className="icon-button edit"
                    onClick={() => openEditPeriod(period)}
                    title="Modifier cette période"
                  >
                    ✏️
                  </button>
                  <button
                    className="icon-button delete"
                    onClick={() => handleDeletePeriod(period.id)}
                    title="Supprimer cette période"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {showPeriodModal && (
        <PeriodTracker
          onClose={closePeriodModal}
          onSubmit={handleSubmitPeriod}
          existingPeriods={cycleData.periods}
          initialData={editingPeriod}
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
