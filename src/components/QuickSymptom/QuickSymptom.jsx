import React, { useState, useEffect } from 'react';
import {
  SYMPTOM_CATEGORIES,
  ALL_SYMPTOMS,
  SYMPTOM_BY_ID,
  SEVERITY_LEVELS,
} from '../../constants/cycle.js';
import { toLocalISODate } from '../../utils/dates.js';
import './QuickSymptom.css';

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
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content quick-symptom-modal" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h2>{initialData ? 'Modifier le symptôme' : 'Ajouter un symptôme'}</h2>
          <button className="close-button" onClick={onClose}>
            &times;
          </button>
        </header>

        <form onSubmit={handleSubmit} className="symptom-form">
          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              value={currentDate}
              max={toLocalISODate(new Date())}
              onChange={(e) => setCurrentDate(e.target.value)}
              className="date-input"
            />
          </div>

          <div className="form-group">
            <label>Symptôme</label>
            <div className="symptom-selector">
              <div className="selected-symptom" onClick={() => setShowPicker(!showPicker)}>
                <span>{symptomName}</span>
                <span className="dropdown-arrow">{showPicker ? '▲' : '▼'}</span>
              </div>

              {showPicker && !filteredSymptoms && (
                <div className="symptom-categories">
                  {SYMPTOM_CATEGORIES.map((category) => (
                    <div key={category.id} className="symptom-category">
                      <h4>{category.name}</h4>
                      <div className="symptom-grid">
                        {category.symptoms.map((symptom) => (
                          <button
                            key={symptom.id}
                            type="button"
                            className={`symptom-button ${
                              selectedType === symptom.id ? 'selected' : ''
                            }`}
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
                <div className="symptom-search-results">
                  {filteredSymptoms.map((symptom) => (
                    <button
                      key={symptom.id}
                      type="button"
                      className="symptom-result"
                      onClick={() => handleSelectSymptom(symptom)}
                    >
                      {symptom.name}
                    </button>
                  ))}
                  {filteredSymptoms.length === 0 && (
                    <p className="no-results">Aucun symptôme trouvé</p>
                  )}
                </div>
              )}
            </div>

            <input
              type="text"
              placeholder="Rechercher un symptôme..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="symptom-search"
            />
          </div>

          <div className="form-group">
            <label>Intensité</label>
            <div className="severity-options">
              {SEVERITY_LEVELS.map((level) => (
                <label
                  key={level.id}
                  className={`severity-option ${severity === level.id ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="severity"
                    value={level.id}
                    checked={severity === level.id}
                    onChange={() => setSeverity(level.id)}
                  />
                  <span className={`severity-label severity-${level.id}`}>
                    {level.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Notes (optionnel)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ajoutez des détails sur votre symptôme..."
              className="notes-input"
              rows={3}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="submit-button" disabled={!selectedType}>
              {initialData ? 'Mettre à jour' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default QuickSymptom;
