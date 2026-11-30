import React, { useState, useEffect } from 'react';
import {
  SYMPTOM_CATEGORIES,
  ALL_SYMPTOMS,
  SYMPTOM_BY_ID,
  SEVERITY_LEVELS,
} from '../../constants/cycle.js';
import { toLocalISODate } from '../../utils/dates.js';
import styles from './QuickSymptom.module.css';
// Helper : className -> classes du CSS module (les classes UI globales restent telles quelles)
const UI_GLOBAL = new Set(["modal-overlay","modal-content","modal-header","close-button","form-group","form-actions","cancel-button","submit-button","error-message","warning-message"]);
const s = (str) => str.split(/\s+/).filter(Boolean).map((c) => (UI_GLOBAL.has(c) ? c : styles[c])).filter(Boolean).join(' ');


/**
 * Modale d'ajout / édition d'un symptôme.
 * onSubmit reçoit { date, type, severity, notes }.
 * `initialData` permet de pré-remplir le formulaire en mode édition.
 */
function QuickSymptom({ onClose, onSubmit, date: externalDate, initialData = null }) {
  const [currentDate, setCurrentDate] = useState(
    externalDate || toLocalISODate(new Date())
  );
  const [selectedType, setSelectedType] = useState(initialData?.type || null);
  const [severity, setSeverity] = useState(initialData?.severity || 'medium');
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    if (externalDate) setCurrentDate(externalDate);
  }, [externalDate]);

  useEffect(() => {
    if (initialData) {
      setSelectedType(initialData.type || null);
      setSeverity(initialData.severity || 'medium');
      setNotes(initialData.notes || '');
    }
  }, [initialData]);

  const filteredSymptoms = searchQuery
    ? ALL_SYMPTOMS.filter((s) =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : null;

  const symptomName = selectedType
    ? SYMPTOM_BY_ID[selectedType]?.name || selectedType
    : 'Sélectionnez un symptôme';

  const handleSelectSymptom = (symptom) => {
    setSelectedType(symptom.id);
    setSearchQuery('');
    setShowPicker(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedType) {
      alert('Veuillez sélectionner un symptôme');
      return;
    }
    onSubmit({
      date: currentDate,
      type: selectedType,
      severity,
      notes: notes || '',
    });
  };

  return (
    <div className={s('modal-overlay')} onClick={onClose}>
      <div className={s('modal-content quick-symptom-modal')} onClick={(e) => e.stopPropagation()}>
        <header className={s('modal-header')}>
          <h2>{initialData ? 'Modifier le symptôme' : 'Ajouter un symptôme'}</h2>
          <button className={s('close-button')} onClick={onClose}>
            &times;
          </button>
        </header>

        <form onSubmit={handleSubmit} className={s('symptom-form')}>
          <div className={s('form-group')}>
            <label>Date</label>
            <input
              type="date"
              value={currentDate}
              max={toLocalISODate(new Date())}
              onChange={(e) => setCurrentDate(e.target.value)}
              className={s('date-input')}
            />
          </div>

          <div className={s('form-group')}>
            <label>Symptôme</label>
            <div className={s('symptom-selector')}>
              <div className={s('selected-symptom')} onClick={() => setShowPicker(!showPicker)}>
                <span>{symptomName}</span>
                <span className={s('dropdown-arrow')}>{showPicker ? '▲' : '▼'}</span>
              </div>

              {showPicker && !filteredSymptoms && (
                <div className={s('symptom-categories')}>
                  {SYMPTOM_CATEGORIES.map((category) => (
                    <div key={category.id} className={s('symptom-category')}>
                      <h4>{category.name}</h4>
                      <div className={s('symptom-grid')}>
                        {category.symptoms.map((symptom) => (
                          <button
                            key={symptom.id}
                            type="button"
                            className={s(`symptom-button ${selectedType === symptom.id ? 'selected' : ''}`)}
                            onClick={() => handleSelectSymptom(symptom)}
                          >
                            {symptom.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {showPicker && filteredSymptoms && (
                <div className={s('symptom-search-results')}>
                  {filteredSymptoms.map((symptom) => (
                    <button
                      key={symptom.id}
                      type="button"
                      className={s('symptom-result')}
                      onClick={() => handleSelectSymptom(symptom)}
                    >
                      {symptom.name}
                    </button>
                  ))}
                  {filteredSymptoms.length === 0 && (
                    <p className={s('no-results')}>Aucun symptôme trouvé</p>
                  )}
                </div>
              )}
            </div>

            <input
              type="text"
              placeholder="Rechercher un symptôme..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={s('symptom-search')}
            />
          </div>

          <div className={s('form-group')}>
            <label>Intensité</label>
            <div className={s('severity-options')}>
              {SEVERITY_LEVELS.map((level) => (
                <label
                  key={level.id}
                  className={s(`severity-option ${severity === level.id ? 'selected' : ''}`)}
                >
                  <input
                    type="radio"
                    name="severity"
                    value={level.id}
                    checked={severity === level.id}
                    onChange={() => setSeverity(level.id)}
                  />
                  <span className={`${s('severity-label')} ${styles[`severity-${level.id}`] || ''}`}>
                    {level.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className={s('form-group')}>
            <label>Notes (optionnel)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ajoutez des détails sur votre symptôme..."
              className={s('notes-input')}
              rows={3}
            />
          </div>

          <div className={s('form-actions')}>
            <button type="button" className={s('cancel-button')} onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className={s('submit-button')} disabled={!selectedType}>
              {initialData ? 'Mettre à jour' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default QuickSymptom;
