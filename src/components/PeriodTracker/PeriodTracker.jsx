import React, { useState, useEffect } from 'react';
import { FLOW_LEVELS } from '../../constants/cycle.js';
import { formatDate, toLocalISODate } from '../../utils/dates.js';
import styles from './PeriodTracker.module.css';
// Helper : className -> classes du CSS module (les classes UI globales restent telles quelles)
const UI_GLOBAL = new Set(["modal-overlay","modal-content","modal-header","close-button","form-group","form-actions","cancel-button","submit-button","error-message","warning-message"]);
const s = (str) => str.split(/\s+/).filter(Boolean).map((c) => (UI_GLOBAL.has(c) ? c : styles[c])).filter(Boolean).join(' ');


/**
 * Modale d'enregistrement/édition d'une période menstruelle.
 * 
 * Props:
 * - onClose: Fonction pour fermer la modale
 * - onSubmit: Fonction appelée avec { startDate, endDate, flowLevel } (dates au format 'YYYY-MM-DD')
 * - existingPeriods: Liste des périodes existantes (pour vérifier les chevauchements)
 * - initialPeriod: Période à éditer (optionnel, si présent = mode édition)
 * - initialStartDate: Date de début initiale (optionnel, utilisé si initialPeriod non fourni)
 */
function PeriodTracker({ onClose, onSubmit, existingPeriods = [], initialPeriod = null, initialStartDate = null }) {
  // Mode édition si initialPeriod est fourni
  const isEditMode = !!initialPeriod;
  
  // Initialiser l'état avec les valeurs de la période à éditer ou les valeurs par défaut
  const [startDate, setStartDate] = useState(
    initialPeriod ? toLocalISODate(initialPeriod.startDate) : (initialStartDate || toLocalISODate(new Date()))
  );
  const [endDate, setEndDate] = useState(
    initialPeriod && initialPeriod.endDate ? toLocalISODate(initialPeriod.endDate) : ''
  );
  const [flowLevel, setFlowLevel] = useState(
    initialPeriod ? initialPeriod.flowLevel : 'medium'
  );

  // Mettre à jour l'état si initialPeriod change (pour réutilisation de la modale)
  useEffect(() => {
    if (initialPeriod) {
      setStartDate(toLocalISODate(initialPeriod.startDate));
      setEndDate(initialPeriod.endDate ? toLocalISODate(initialPeriod.endDate) : '');
      setFlowLevel(initialPeriod.flowLevel);
    } else if (initialStartDate) {
      setStartDate(initialStartDate);
    }
  }, [initialPeriod, initialStartDate]);

  const isStartDateValid = startDate && new Date(startDate) <= new Date();
  const isEndDateValid = !endDate || new Date(endDate) >= new Date(startDate);

  // Vérifie si la période chevauche une période existante (en excluant la période en cours d'édition)
  const hasOverlap = () => {
    if (!startDate) return false;
    const newStart = new Date(startDate);
    const newEnd = endDate ? new Date(endDate) : newStart;
    
    return existingPeriods.some((period) => {
      // Ignorer la période en cours d'édition
      if (isEditMode && period.id === initialPeriod.id) return false;
      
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
    
    // Si c'est une édition, inclure l'ID de la période
    const periodData = {
      startDate,
      endDate: endDate || null,
      flowLevel,
      ...(isEditMode && { id: initialPeriod.id }),
    };
    
    onSubmit(periodData);
  };

  const handleDelete = () => {
    if (isEditMode && window.confirm('Voulez-vous vraiment supprimer cette période ?')) {
      onSubmit({ id: initialPeriod.id, action: 'delete' });
    }
  };

  const renderDateField = (id, value, setValue, label) => (
    <div className={s('form-group')}>
      <label htmlFor={id}>{label}</label>
      <div className={s('date-input-container')}>
        <input
          type="date"
          id={id}
          value={value}
          max={id === 'startDate' ? toLocalISODate(new Date()) : undefined}
          min={id === 'endDate' ? startDate : undefined}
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
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h2>{isEditMode ? 'Modifier une période' : 'Enregistrer une période'}</h2>
          <button className="close-button" onClick={onClose}>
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

          <div className="form-actions">
            {isEditMode && (
              <button
                type="button"
                className="delete-button"
                onClick={handleDelete}
              >
                Supprimer
              </button>
            )}
            <button type="button" className="cancel-button" onClick={onClose}>
              Annuler
            </button>
            <button
              type="submit"
              className={s('submit-button')}
              disabled={!isStartDateValid || !isEndDateValid}
            >
              {isEditMode ? 'Enregistrer les modifications' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PeriodTracker;
