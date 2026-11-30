import React, { useState } from 'react';
import { FLOW_LEVELS } from '../../constants/cycle.js';
import { formatDate, toLocalISODate } from '../../utils/dates.js';
import styles from './PeriodTracker.module.css';
// Helper : className -> classes du CSS module (les classes UI globales restent telles quelles)
const UI_GLOBAL = new Set(["modal-overlay","modal-content","modal-header","close-button","form-group","form-actions","cancel-button","submit-button","error-message","warning-message"]);
const s = (str) => str.split(/\s+/).filter(Boolean).map((c) => (UI_GLOBAL.has(c) ? c : styles[c])).filter(Boolean).join(' ');


/**
 * Modale d'enregistrement / édition d'une période menstruelle.
 * - mode ajout : onSubmit reçoit { startDate, endDate, flowLevel }
 * - mode édition : passer `initialData` = la période existante ; le titre et le
 *   bouton s'adaptent, et le chevauchement exclut la période éditée.
 */
function PeriodTracker({ onClose, onSubmit, existingPeriods = [], initialStartDate = null, initialData = null }) {
  const [startDate, setStartDate] = useState(
    initialData?.startDate || initialStartDate || toLocalISODate(new Date())
  );
  const [endDate, setEndDate] = useState(initialData?.endDate || '');
  const [flowLevel, setFlowLevel] = useState(initialData?.flowLevel || 'medium');

  const isEditing = Boolean(initialData);

  const isStartDateValid = startDate && new Date(startDate) <= new Date();
  const isEndDateValid = !endDate || new Date(endDate) >= new Date(startDate);

  // Vérifie si la période chevauche une période existante
  const hasOverlap = () => {
    if (!startDate) return false;
    const newStart = new Date(startDate);
    const newEnd = endDate ? new Date(endDate) : newStart;
    return existingPeriods.some((period) => {
      if (isEditing && period.id === initialData.id) return false;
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
    <div className={s('form-group')}>
      <label htmlFor={id}>{label}</label>
      <div className={s('date-input-container')}>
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
        <p className={s('error-message')}>La date de fin doit être après la date de début</p>
      )}
    </div>
  );

  return (
    <div className={s('modal-overlay')} onClick={onClose}>
      <div className={s('modal-content')} onClick={(e) => e.stopPropagation()}>
        <header className={s('modal-header')}>
          <h2>{isEditing ? 'Modifier la période' : 'Enregistrer une période'}</h2>
          <button className={s('close-button')} onClick={onClose}>
            &times;
          </button>
        </header>

        <form onSubmit={handleSubmit} className={s('period-form')}>
          {renderDateField('startDate', startDate, setStartDate, 'Date de début *')}
          {renderDateField('endDate', endDate, setEndDate, 'Date de fin (optionnelle)')}

          <div className={s('form-group')}>
            <label>Niveau de flux</label>
            <div className={s('flow-level-options')}>
              {FLOW_LEVELS.map((flow) => (
                <label
                  key={flow.id}
                  className={s(`flow-option ${flowLevel === flow.id ? 'selected' : ''}`)}
                >
                  <input
                    type="radio"
                    name="flowLevel"
                    value={flow.id}
                    checked={flowLevel === flow.id}
                    onChange={() => setFlowLevel(flow.id)}
                  />
                  <span className={s('flow-label')}>{flow.label}</span>
                </label>
              ))}
            </div>
          </div>

          {hasOverlap() && (
            <div className={s('warning-message')}>
              ⚠️ Attention : cette période chevauche une période existante
            </div>
          )}

          <div className={s('form-actions')}>
            <button type="button" className={s('cancel-button')} onClick={onClose}>
              Annuler
            </button>
            <button
              type="submit"
              className={s('submit-button')}
              disabled={!isStartDateValid || !isEndDateValid}
            >
              {isEditing ? 'Mettre à jour' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PeriodTracker;
