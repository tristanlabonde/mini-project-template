import React, { useState, useEffect } from 'react';
import { SYMPTOM_TYPES, SEVERITY_LEVELS, formatDate, calculateSymptomStats } from '../utils/cycleUtils';
import QuickSymptom from './QuickSymptom';
import '../styles/Symptoms.css';

function Symptoms({ cycleData, saveCycleData }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showSymptomModal, setShowSymptomModal] = useState(false);
  const [editingSymptom, setEditingSymptom] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const symptomStats = calculateSymptomStats(cycleData.symptoms, cycleData);

  const handleDeleteSymptom = (id) => {
    if (window.confirm('Êtes-vous sûre de vouloir supprimer ce symptôme ?')) {
      saveCycleData(prev => ({
        ...prev,
        symptoms: prev.symptoms.filter(symptom => symptom.id !== id),
      }));
    }
  };

  const handleEditSymptom = (symptom) => {
    setEditingSymptom(symptom);
    setShowSymptomModal(true);
  };

  const handleUpdateSymptom = (updatedSymptom) => {
    saveCycleData(prev => ({
      ...prev,
      symptoms: prev.symptoms.map(symptom => 
        symptom.id === editingSymptom.id ? { ...symptom, ...updatedSymptom } : symptom
      ),
    }));
    setEditingSymptom(null);
    setShowSymptomModal(false);
  };

  const handleAddSymptom = (newSymptom) => {
    saveCycleData(prev => {
      const symptom = {
        id: Date.now().toString(),
        ...newSymptom,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        symptoms: [...prev.symptoms, symptom].sort((a, b) => new Date(b.date) - new Date(a.date)),
      };
    });
    setShowSymptomModal(false);
    setEditingSymptom(null);
  };

  const getSymptomCategory = (type) => {
    for (const [category, symptoms] of Object.entries(SYMPTOM_TYPES)) {
      const found = symptoms.find(s => s.id === type);
      if (found) return category;
    }
    return 'other';
  };

  const getCategoryName = (category) => {
    switch (category) {
      case 'PHYSICAL': return 'Physique';
      case 'EMOTIONAL': return 'Émotionnel';
      case 'other': return 'Autre';
      default: return category;
    }
  };

  const filteredSymptoms = cycleData.symptoms
    .filter(symptom => {
      if (selectedCategory === 'all') return true;
      return getSymptomCategory(symptom.type) === selectedCategory;
    })
    .filter(symptom => {
      if (!searchQuery) return true;
      return symptom.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
             symptom.notes.toLowerCase().includes(searchQuery.toLowerCase());
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="symptoms-page">
      <header className="symptoms-header">
        <h1>Journal des symptômes</h1>
        <p>Enregistrez vos symptômes pour mieux comprendre votre cycle</p>
      </header>

      <div className="symptoms-stats">
        <div className="stat-card">
          <span className="stat-value">{symptomStats.total}</span>
          <span className="stat-label">Symptômes totaux</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{cycleData.symptoms.filter(s => getSymptomCategory(s.type) === 'PHYSICAL').length}</span>
          <span className="stat-label">Physiques</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{cycleData.symptoms.filter(s => getSymptomCategory(s.type) === 'EMOTIONAL').length}</span>
          <span className="stat-label">Émotionnels</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{cycleData.symptoms.filter(s => getSymptomCategory(s.type) === 'other').length}</span>
          <span className="stat-label">Autres</span>
        </div>
      </div>

      <div className="symptoms-controls">
        <div className="category-filter">
          <button 
            className={selectedCategory === 'all' ? 'active' : ''}
            onClick={() => setSelectedCategory('all')}
          >
            Tous
          </button>
          <button 
            className={selectedCategory === 'PHYSICAL' ? 'active' : ''}
            onClick={() => setSelectedCategory('PHYSICAL')}
          >
            Physique
          </button>
          <button 
            className={selectedCategory === 'EMOTIONAL' ? 'active' : ''}
            onClick={() => setSelectedCategory('EMOTIONAL')}
          >
            Émotionnel
          </button>
          <button 
            className={selectedCategory === 'other' ? 'active' : ''}
            onClick={() => setSelectedCategory('other')}
          >
            Autre
          </button>
        </div>
        
        <div className="search-bar">
          <input
            type="text"
            placeholder="Rechercher un symptôme..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span>🔍</span>
        </div>
        
        <button 
          className="add-symptom-button"
          onClick={() => setShowSymptomModal(true)}
        >
          + Ajouter un symptôme
        </button>
      </div>

      <div className="symptoms-list">
        {filteredSymptoms.length === 0 ? (
          <div className="empty-state">
            <p>Aucun symptôme enregistré</p>
            <p>Commencez à enregistrer vos symptômes pour suivre votre cycle</p>
          </div>
        ) : (
          <div className="symptoms-timeline">
            {filteredSymptoms.map(symptom => {
              const category = getSymptomCategory(symptom.type);
              const categoryColor = category === 'PHYSICAL' ? '#3498db' : 
                                  category === 'EMOTIONAL' ? '#e74c3c' : '#9b59b6';

              return (
                <div key={symptom.id} className="symptom-card">
                  <div className="symptom-date">
                    <span className="date-main">{formatDate(symptom.date, { month: 'short', day: 'numeric' })}</span>
                    <span className="date-full">{formatDate(symptom.date, { weekday: 'long' })}</span>
                  </div>
                  
                  <div className="symptom-content">
                    <div className="symptom-category" style={{ backgroundColor: categoryColor }}>
                      {getCategoryName(category)}
                    </div>
                    <h3 className="symptom-type">{symptom.type}</h3>
                    <div className="symptom-meta">
                      <span className={`severity-badge severity-${symptom.severity}`}>
                        {symptom.severity === 'MILD' ? 'Léger' : symptom.severity === 'MEDIUM' ? 'Modéré' : 'Sévère'}
                      </span>
                    </div>
                    {symptom.notes && (
                      <p className="symptom-notes">{symptom.notes}</p>
                    )}
                  </div>

                  <div className="symptom-actions">
                    <button 
                      className="action-button edit"
                      onClick={() => handleEditSymptom(symptom)}
                    >
                      ✏️
                    </button>
                    <button 
                      className="action-button delete"
                      onClick={() => handleDeleteSymptom(symptom.id)}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showSymptomModal && (
        <QuickSymptom
          onClose={() => {
            setShowSymptomModal(false);
            setEditingSymptom(null);
          }}
          onSubmit={editingSymptom ? handleUpdateSymptom : handleAddSymptom}
          date={editingSymptom ? editingSymptom.date : new Date().toISOString().split('T')[0]}
          initialData={editingSymptom ? {
            type: editingSymptom.type,
            severity: editingSymptom.severity,
            notes: editingSymptom.notes,
          } : null}
        />
      )}
    </div>
  );
}

export default Symptoms;
