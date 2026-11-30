import React from 'react';
import { formatDate, formatShortDate, startOfDay, daysBetween } from '../../utils/dates.js';
import styles from './Predictions.module.css';
// Helper : className -> classes du CSS module (les classes UI globales restent telles quelles)
const UI_GLOBAL = new Set(["modal-overlay","modal-content","modal-header","close-button","form-group","form-actions","cancel-button","submit-button","error-message","warning-message"]);
const s = (str) => str.split(/\s+/).filter(Boolean).map((c) => (UI_GLOBAL.has(c) ? c : styles[c])).filter(Boolean).join(' ');


function Predictions({ predictions }) {
  if (!predictions) return null;

  const today = startOfDay(new Date());
  const { nextPeriod, ovulation, fertileWindow } = predictions;

  const renderDaysUntil = (date) => {
    const days = daysBetween(today, date);
    if (days === 0) return <p className={s('prediction-days')}>Aujourd'hui</p>;
    if (days < 0) return null;
    return (
      <p className={s('prediction-days')}>
        {days === 1 ? 'Demain' : `Dans ${days} jours`}
      </p>
    );
  };

  const cardClass = (date) => {
    const days = daysBetween(today, date);
    return `prediction-card${days === 0 ? ' today' : ''}${days < 0 ? ' past' : ''}`;
  };

  return (
    <section className={s('predictions')}>
      <h2>Prédictions</h2>
      <div className={s('prediction-cards')}>
        <div className={cardClass(nextPeriod)}>
          <div className={s('prediction-icon')}>📅</div>
          <div className={s('prediction-info')}>
            <h3>Prochaines règles</h3>
            <p>
              {new Date(nextPeriod).toLocaleDateString('fr-FR', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </p>
            {renderDaysUntil(nextPeriod)}
          </div>
        </div>

        <div className={cardClass(ovulation)}>
          <div className={s('prediction-icon')}>🌸</div>
          <div className={s('prediction-info')}>
            <h3>Ovulation</h3>
            <p>
              {new Date(ovulation).toLocaleDateString('fr-FR', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </p>
            {renderDaysUntil(ovulation)}
          </div>
        </div>

        {fertileWindow && (
          <div className={s('prediction-card fertile-window')}>
            <div className={s('prediction-icon')}>💕</div>
            <div className={s('prediction-info')}>
              <h3>Fenêtre fertile</h3>
              <p>Du {formatShortDate(fertileWindow.start)}</p>
              <p>au {formatShortDate(fertileWindow.end)}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default Predictions;
