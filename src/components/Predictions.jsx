import React from 'react';
import { formatDate } from '../utils/cycleUtils';
import '../styles/Predictions.css';

function Predictions({ predictions }) {
  if (!predictions) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isToday = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d.getTime() === today.getTime();
  };

  const isInFuture = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d > today;
  };

  const isInPast = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d < today;
  };

  const daysUntil = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const diff = Math.floor((d - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const nextPeriodDays = daysUntil(predictions.nextPeriod);
  const ovulationDays = daysUntil(predictions.ovulation);

  return (
    <section className="predictions">
      <h2>Prédictions</h2>
      <div className="prediction-cards">
        <div className={`prediction-card ${isToday(predictions.nextPeriod) ? 'today' : ''} ${isInPast(predictions.nextPeriod) ? 'past' : ''}`}>
          <div className="prediction-icon">📅</div>
          <div className="prediction-info">
            <h3>Prochaines règles</h3>
            <p>{formatDate(predictions.nextPeriod, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            {isInFuture(predictions.nextPeriod) && (
              <p className="prediction-days">
                {nextPeriodDays === 1 ? 'Demain' : `Dans ${nextPeriodDays} jours`}
              </p>
            )}
            {isToday(predictions.nextPeriod) && (
              <p className="prediction-days">Aujourd'hui</p>
            )}
          </div>
        </div>

        <div className={`prediction-card ${isToday(predictions.ovulation) ? 'today' : ''} ${isInPast(predictions.ovulation) ? 'past' : ''}`}>
          <div className="prediction-icon">🌸</div>
          <div className="prediction-info">
            <h3>Ovulation</h3>
            <p>{formatDate(predictions.ovulation, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            {isInFuture(predictions.ovulation) && (
              <p className="prediction-days">
                {ovulationDays === 1 ? 'Demain' : `Dans ${ovulationDays} jours`}
              </p>
            )}
            {isToday(predictions.ovulation) && (
              <p className="prediction-days">Aujourd'hui</p>
            )}
          </div>
        </div>

        <div className={`prediction-card fertile-window ${isToday(predictions.fertileWindowStart) || isToday(predictions.fertileWindowEnd) ? 'today' : ''}`}>
          <div className="prediction-icon">💕</div>
          <div className="prediction-info">
            <h3>Fenêtre fertile</h3>
            <p>Du {formatDate(predictions.fertileWindowStart, { month: 'short', day: 'numeric' })}</p>
            <p>au {formatDate(predictions.fertileWindowEnd, { month: 'short', day: 'numeric' })}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Predictions;
