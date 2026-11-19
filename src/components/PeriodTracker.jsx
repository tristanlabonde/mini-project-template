import React, { useState, useEffect } from 'react';
import { FLOW_LEVELS, formatDate } from '../utils/cycleUtils';
import '../styles/PeriodTracker.css';

function PeriodTracker({ onClose, onSubmit, existingPeriods }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [flowLevel, setFlowLevel] = useState('medium');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerFor, setDatePickerFor] = useState(null);

  useEffect(() => {
    // Par défaut, aujourd'hui
    const today = new Date().toISOString().split('T')[0];
    setStartDate(today);
  }, []);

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

  const handleDateChange = (e, forField) => {
    if (forField === 'start') {
      setStartDate(e.target.value);
      // Si la date de fin est avant la date de début, la réinitialiser
      if (endDate && endDate < e.target.value) {
        setEndDate('');
      }
    } else {
      setEndDate(e.target.value);
    }
    setShowDatePicker(false);
    setDatePickerFor(null);
  };

  const isStartDateValid = startDate && new Date(startDate) <= new Date();
  const isEndDateValid = !endDate || (endDate && new Date(endDate) >= new Date(startDate));

  // Vérifier si la période chevauche une période existante
  const hasOverlap = () => {
    if (!startDate) return false;
    
    const newStart = new Date(startDate);
    const newEnd = endDate ? new Date(endDate) : new Date(startDate);
    
    return existingPeriods.some(period => {
      const existingStart = new Date(period.startDate);
      const existingEnd = period.endDate ? new Date(period.endDate) : existingStart;
      
      return newStart <= existingEnd && newEnd >= existingStart;
    });
  };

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
          <div className="form-group">
            <label htmlFor="startDate">Date de début *</label>
            <div className="date-input-container">
              <input
                type={showDatePicker && datePickerFor === 'start' ? 'date' : 'text'}
                id="startDate"
                value={startDate ? (showDatePicker && datePickerFor === 'start' ? startDate : formatDate(startDate)) : ''}
                onClick={() => {
                  setDatePickerFor('start');
                  setShowDatePicker(true);
                }}
                onChange={(e) => handleDateChange(e, 'start')}
                readOnly={!showDatePicker || datePickerFor !== 'start'}
                className={showDatePicker && datePickerFor === 'start' ? 'date-picker' : ''}
              />
              {!showDatePicker && (
                <button 
                  type="button"
                  className="date-button"
                  onClick={() => {
                    setDatePickerFor('start');
                    setShowDatePicker(true);
                  }}
                >
                  📅
                </button>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="endDate">Date de fin (optionnelle)</label>
            <div className="date-input-container">
              <input
                type={showDatePicker && datePickerFor === 'end' ? 'date' : 'text'}
                id="endDate"
                value={endDate ? (showDatePicker && datePickerFor === 'end' ? endDate : formatDate(endDate)) : ''}
                onClick={() => {
                  setDatePickerFor('end');
                  setShowDatePicker(true);
                }}
                onChange={(e) => handleDateChange(e, 'end')}
                readOnly={!showDatePicker || datePickerFor !== 'end'}
                className={showDatePicker && datePickerFor === 'end' ? 'date-picker' : ''}
              />
              {!showDatePicker && (
                <button 
                  type="button"
                  className="date-button"
                  onClick={() => {
                    setDatePickerFor('end');
                    setShowDatePicker(true);
                  }}
                >
                  📅
                </button>
              )}
            </div>
            {endDate && !isEndDateValid && (
              <p className="error-message">La date de fin doit être après la date de début</p>
            )}
          </div>

          <div className="form-group">
            <label>Niveau de flux</label>
            <div className="flow-level-options">
              {Object.entries(FLOW_LEVELS).map(([key, label]) => (
                <label key={key} className={`flow-option ${flowLevel === key ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="flowLevel"
                    value={key}
                    checked={flowLevel === key}
                    onChange={() => setFlowLevel(key)}
                  />
                  <span className="flow-label">{label === 'spotting' ? 'Spotting' : label === 'light' ? 'Léger' : label === 'medium' ? 'Normal' : 'Abondant'}</span>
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
