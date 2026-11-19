import React, { useState, useEffect } from 'react';
import { SYMPTOM_TYPES, SEVERITY_LEVELS, formatDate } from '../utils/cycleUtils';
import '../styles/QuickSymptom.css';

function QuickSymptom({ onClose, onSubmit, date: externalDate, initialData }) {
  const [selectedType, setSelectedType] = useState(initialData?.type || null);
  const [selectedCategory, setSelectedCategory] = useState('PHYSICAL');
  const [severity, setSeverity] = useState(initialData?.severity || 'MEDIUM');
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCategory, setShowCategory] = useState(false);
  const [currentDate, setCurrentDate] = useState(externalDate || new Date().toISOString().split('T')[0]);

  useEffect(() => {
    // Sélectionner le premier symptôme par défaut si aucun n'est sélectionné
    if (!selectedType) {
      const firstSymptom = SYMPTOM_TYPES.PHYSICAL[0];
      if (firstSymptom) {
        setSelectedType(firstSymptom.id);
      }
    }
  }, []);

  useEffect(() => {
    if (initialData?.type) {
      setSelectedType(initialData.type);
      const category = Object.entries(SYMPTOM_TYPES).find(([cat, symptoms]) => 
        symptoms.some(s => s.id === initialData.type)
      )?.[0];
      if (category) setSelectedCategory(category);
    }
    if (initialData?.severity) setSeverity(initialData.severity);
    if (initialData?.notes) setNotes(initialData.notes);
    if (externalDate) setCurrentDate(externalDate);
  }, [initialData, externalDate]);

  const allSymptoms = Object.values(SYMPTOM_TYPES).flat();
  
  const filteredSymptoms = allSymptoms.filter(symptom => 
    symptom.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

  const findSymptomName = (id) => {
    const symptom = allSymptoms.find(s => s.id === id);
    return symptom ? symptom.name : id;
  };

  const symptomName = selectedType ? findSymptomName(selectedType) : 'Sélectionnez un symptôme';

  const handleSelectSymptom = (symptom) => {
    setSelectedType(symptom.id);
    setSelectedCategory(symptom.category);
    setSearchQuery('');
    setShowCategory(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content quick-symptom-modal" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h2>Ajouter un symptôme</h2>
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
              onChange={(e) => setCurrentDate(e.target.value)}
              className="date-input"
            />
          </div>

          <div className="form-group">
            <label>Symptôme</label>
            <div className="symptom-selector">
              <div 
                className="selected-symptom"
                onClick={() => setShowCategory(!showCategory)}
              >
                <span>{symptomName}</span>
                <span className="dropdown-arrow">{showCategory ? '▲' : '▼'}</span>
              </div>
              
              {showCategory && (
                <>
                  {searchQuery === '' ? (
                    <div className="symptom-categories">
                      {Object.entries(SYMPTOM_TYPES).map(([category, symptoms]) => (
                        <div key={category} className="symptom-category">
                          <h4>
                            {category === 'PHYSICAL' ? 'Physique' : 
                             category === 'EMOTIONAL' ? 'Émotionnel' : 'Autre'}
                          </h4>
                          <div className="symptom-grid">
                            {symptoms.map(symptom => (
                              <button
                                key={symptom.id}
                                type="button"
                                className={`symptom-button ${selectedType === symptom.id ? 'selected' : ''}`}
                                onClick={() => handleSelectSymptom(symptom)}
                              >
                                {symptom.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="symptom-search-results">
                      {filteredSymptoms.map(symptom => (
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
                </>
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
              {Object.entries(SEVERITY_LEVELS).map(([key, label]) => (
                <label key={key} className={`severity-option ${severity === key ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="severity"
                    value={key}
                    checked={severity === key}
                    onChange={() => setSeverity(key)}
                  />
                  <span className={`severity-label severity-${key}`}>
                    {label === 'MILD' ? 'Léger' : label === 'MEDIUM' ? 'Modéré' : 'Sévère'}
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
