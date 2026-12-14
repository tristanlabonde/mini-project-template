import React, { useState, useEffect, useRef } from 'react';
import { useCycle } from '../../context/CycleContext';
import { PHASE_INFO, FLOW_LABELS, SYMPTOM_BY_ID, SEVERITY_LABELS } from '../../constants/cycle.js';
import { formatDate, toLocalISODate } from '../../utils/dates.js';
import { getPeriodLength, isPeriodDay } from '../../utils/cycle.js';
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

  // Toast de feedback (ex: refus d'ajout de période qui chevauche)
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const showToast = (msg, type = 'error') => {
    setToast({ msg, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  };
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // Impossible d'ajouter des règles sur un jour déjà couvert (sinon les
  // périodes se cumuleraient et fausseraient les prédictions).
  const todayHasPeriod = isPeriodDay(cycleData.periods, new Date());

  // Fonction pour enregistrer rapidement une période commençant aujourd'hui
  const handleQuickPeriodStart = () => {
    const ok = addPeriod({
      startDate: toLocalISODate(new Date()),
      endDate: null,
      flowLevel: 'medium',
    });
    if (ok === false) {
      showToast("Des règles sont déjà enregistrées pour aujourd'hui.");
    }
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
          <button
            className={`action-button${todayHasPeriod ? ' disabled' : ''}`}
            onClick={handleQuickPeriodStart}
            disabled={todayHasPeriod}
            title={todayHasPeriod ? "Des règles sont déjà enregistrées pour aujourd'hui" : undefined}
          >
            <span className="action-icon"><Icon name="droplet" size={22} /></span>
            <span>
              {todayHasPeriod
                ? "Règles déjà enregistrées aujourd'hui"
                : "Mes règles commencent aujourd'hui"}
            </span>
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
            } else {
              const ok = editingPeriod
                ? updatePeriod(editingPeriod.id, periodData)
                : addPeriod(periodData);
              if (ok === false) {
                // chevauchement avec une période existante -> modale ouverte,
                // le PeriodTracker affiche l'erreur et bloque le submit
                showToast('Cette période chevauche une période existante — ajustement impossible.');
                return;
              }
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
      {toast && (
        <div className="toast-container">
          <div className={`toast ${toast.type}`}>
            <Icon name={toast.type === 'error' ? 'alert-triangle' : 'check-circle'} size={18} />
            {toast.msg}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
