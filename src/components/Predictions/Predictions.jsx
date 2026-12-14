import React from 'react';
import { formatDate, formatShortDate, startOfDay, daysBetween } from '../../utils/dates.js';
import { PREDICTION_NOTE } from '../../constants/cycle.js';
import Icon from '../Icon/Icon';
import './Predictions.css';

function Predictions({ predictions }) {
  if (!predictions) return null;

  const today = startOfDay(new Date());
  const { nextPeriod, ovulation, fertileWindow } = predictions;

  const renderDaysUntil = (date) => {
    const days = daysBetween(today, date);
    if (days === 0) return <p className="prediction-days">Aujourd'hui</p>;
    if (days < 0) return null;
    return (
      <p className="prediction-days">
        {days === 1 ? 'Demain' : `Dans ${days} jours`}
      </p>
    );
  };

  const cardClass = (date) => {
    const days = daysBetween(today, date);
    return `prediction-card${days === 0 ? ' today' : ''}${days < 0 ? ' past' : ''}`;
  };

  return (
    <section className="predictions">
      <h2>Prédictions</h2>
      <div className="prediction-cards">
        <div className={cardClass(nextPeriod)}>
          <div className="prediction-icon"><Icon name="calendar" size={26} /></div>
          <div className="prediction-info">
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
          <div className="prediction-icon"><Icon name="flower" size={26} /></div>
          <div className="prediction-info">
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
          <div className="prediction-card fertile-window">
            <div className="prediction-icon"><Icon name="heart" size={26} /></div>
            <div className="prediction-info">
              <h3>Fenêtre fertile</h3>
              <p>Du {formatShortDate(fertileWindow.start)}</p>
              <p>au {formatShortDate(fertileWindow.end)}</p>
            </div>
          </div>
        )}
      </div>
      <p className="predictions-note">
        <Icon name="info" size={14} className="inline-icon" /> {PREDICTION_NOTE.text}{' '}
        <a
          href={PREDICTION_NOTE.source.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Source : {PREDICTION_NOTE.source.name}
        </a>
      </p>
    </section>
  );
}

export default Predictions;
