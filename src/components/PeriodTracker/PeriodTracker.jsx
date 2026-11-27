import React, { useState } from 'react';
import { FLOW_LEVELS } from '../../constants/cycle.js';
import { formatDate, toLocalISODate } from '../../utils/dates.js';
import './PeriodTracker.css';

/**
 * Modale d'enregistrement d'une période menstruelle.
 * onSubmit reçoit { startDate, endDate, flowLevel } (dates au format 'YYYY-MM-DD').
 */
function PeriodTracker({ onClose, onSubmit, existingPeriods = [], initialStartDate = null }) {
  const [startDate, setStartDate] = useState(initialStartDate || toLocalISODate(new Date()));
  const [endDate, setEndDate] = useState('');
  const [flowLevel, setFlowLevel] = useState('medium');

  const isStartDateValid = startDate && new Date(startDate) <= new Date();
  const isEndDateValid = !endDate || new Date(endDate) >= new Date(startDate);

  // Vérifie si la période chevauche une période existante
  const hasOverlap = () => {
    if (!startDate) return false;
    const newStart = new Date(startDate);
    const newEnd = endDate ? new Date(endDate) : newStart;
    return existingPeriods.some((period) => {
      const existingStart = new Date(period.startDate);
      const existingEnd = period.endDate ? new Date(period.endDate) : existingStart;
      return newStart <= existingEnd && newEnd >= existingStart;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!startDate) {
      alert('Veuillez sélectionner une date de début');
      return;
    }
    onSubmit({
      startDate,
      endDate: endDate || null,
      flowLevel,
    });
  };

  const renderDateField = (id, value, setValue, label) => (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <div className="date-input-container">
        <input
          type="date"
          id={id}
          value={value}
          max={toLocalISODate(new Date())}
          onChange={(e) => {
            setValue(e.target.value);
            // Si la date de fin devient antérieure au début, on la réinitialise
            if (id === 'startDate' && endDate && endDate < e.target.value) {
              setEndDate('');
            }
          }}
        />
      </div>
      {id === 'endDate' && endDate && !isEndDateValid && (
        <p className="error-message">La date de fin doit être après la date de début</p>
      )}
    </div>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h2>Enregistrer une période</h2>
          <button className="close-button" onClick={onClose}>
            &times;
          </button>
        </header>

        <form onSubmit={handleSubmit} className="period-form">
          {renderDateField('startDate', startDate, setStartDate, 'Date de début *')}
          {renderDateField('endDate', endDate, setEndDate, 'Date de fin (optionnelle)')}

          <div className="form-group">
            <label>Niveau de flux</label>
            <div className="flow-level-options">
              {FLOW_LEVELS.map((flow) => (
                <label
                  key={flow.id}
                  className={`flow-option ${flowLevel === flow.id ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="flowLevel"
                    value={flow.id}
                    checked={flowLevel === flow.id}
                    onChange={() => setFlowLevel(flow.id)}
                  />
                  <span className="flow-label">{flow.label}</span>
                </label>
              ))}
            </div>
          </div>

          {hasOverlap() && (
            <div className="warning-message">
              ⚠️ Attention : cette période chevauche une période existante
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              Annuler
            </button>
            <button
              type="submit"
              className="submit-button"
              disabled={!isStartDateValid || !isEndDateValid}
            >
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PeriodTracker;
