import React, { useState } from 'react';
import { useCycle } from '../../context/CycleContext';
import { PHASE_INFO, FLOW_LABELS, SYMPTOM_BY_ID, SEVERITY_LABELS } from '../../constants/cycle.js';
import { formatDate, formatShortDate, toLocalISODate } from '../../utils/dates.js';
import { getPeriodLength, isPeriodDay } from '../../utils/cycle.js';
import CyclePhase from '../../components/CyclePhase/CyclePhase';
import Predictions from '../../components/Predictions/Predictions';
import PeriodTracker from '../../components/PeriodTracker/PeriodTracker';
import QuickSymptom from '../../components/QuickSymptom/QuickSymptom';
import styles from './Dashboard.module.css';
// Helper : className -> classes du CSS module (les classes UI globales restent telles quelles)
const UI_GLOBAL = new Set(["modal-overlay","modal-content","modal-header","close-button","form-group","form-actions","cancel-button","submit-button","error-message","warning-message"]);
const s = (str) => str.split(/\s+/).filter(Boolean).map((c) => (UI_GLOBAL.has(c) ? c : styles[c])).filter(Boolean).join(' ');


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
    <div className={s('dashboard')}>
      <header className={s('dashboard-header')}>
        <div className={s('greeting')}>
          <h1>Bonjour !</h1>
          <p>
            {new Date().toLocaleDateString('fr-FR', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <div className={s('header-stats')}>
          <div className={s('stat-card')}>
            <span className={s('stat-value')}>{cycleDay || '?'}</span>
            <span className={s('stat-label')}>Jour du cycle</span>
          </div>
        </div>
      </header>

      <CyclePhase phase={phaseInfo} />

      {predictions && <Predictions predictions={predictions} />}

      <section className={s('quick-actions')}>
        <h2>Actions rapides</h2>
        <div className="action-buttons">
          <button className="action-button" onClick={handleQuickPeriodStart}>
            <span className="action-icon">🩸</span>
            <span>Mes règles commencent aujourd'hui</span>
          </button>
          <button className="action-button" onClick={() => setShowPeriodModal(true)}>
            <span className="action-icon">📅</span>
            <span>Enregistrer une période</span>
          </button>
          <button className="action-button" onClick={() => setShowSymptomModal(true)}>
            <span className="action-icon">💭</span>
            <span>Ajouter un symptôme</span>
          </button>
        </div>
      </section>

      {lastPeriod && (
        <section className={s('last-period')}>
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
            <div className={s('period-flow')}>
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
        <section className={s('recent-symptoms')}>
          <h2>Symptômes récents</h2>
          <div className={s('symptoms-list')}>
            {recentSymptoms.map((symptom) => (
              <div key={symptom.id} className="symptom-item">
                <span className="symptom-date">
                  {new Date(symptom.date).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' })}
                </span>
                <span className={s('symptom-name')}>
                  {SYMPTOM_BY_ID[symptom.type]?.name || symptom.type}
                </span>
                <span className={`${s('symptom-severity')} ${styles[`severity-${symptom.severity}`] || ''}`}>
                  {SEVERITY_LABELS[symptom.severity] || symptom.severity}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {periodsDesc.length > 0 && (
        <section className={s('periods-history')}>
          <h2>Historique des périodes</h2>
          <div className={s('periods-list')}>
            {periodsDesc.map((period) => (
              <div key={period.id} className={s('period-card editable')}>
                <div className={s('period-info')}>
                  <span className={s('period-date')}>
                    {formatShortDate(period.startDate)}
                    {period.endDate
                      ? ` – ${formatShortDate(period.endDate)}`
                      : ' – en cours'}
                  </span>
                  <span className={s('period-duration')}>{getPeriodLength(period)} j</span>
                  <span className={s('period-flow')}>{FLOW_LABELS[period.flowLevel] || period.flowLevel}</span>
                </div>
                <div className={s('period-actions')}>
                  <button
                    className={s('icon-button edit')}
                    onClick={() => openEditPeriod(period)}
                    title="Modifier cette période"
                  >
                    ✏️
                  </button>
                  <button
                    className={s('icon-button delete')}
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
