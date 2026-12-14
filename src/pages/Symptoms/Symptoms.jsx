import React, { useState, useMemo } from 'react';
import Icon from '../../components/Icon/Icon';
import { useCycle } from '../../context/CycleContext';
import {
  SYMPTOM_CATEGORIES,
  SYMPTOM_BY_ID,
  SYMPTOM_CATEGORY_BY_ID,
  SEVERITY_LABELS,
} from '../../constants/cycle.js';
import { formatDate, toLocalISODate } from '../../utils/dates.js';
import QuickSymptom from '../../components/QuickSymptom/QuickSymptom';
import './Symptoms.css';

const CATEGORY_COLORS = {
  physical: '#3498db',
  emotional: '#e74c3c',
  other: '#9b59b6',
};

function Symptoms() {
  const { cycleData, symptomStats, addSymptom, updateSymptom, deleteSymptom } = useCycle();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSymptomModal, setShowSymptomModal] = useState(false);
  const [editingSymptom, setEditingSymptom] = useState(null);

  const getCategoryId = (type) => SYMPTOM_BY_ID[type]?.category || 'other';

  const filteredSymptoms = useMemo(() => {
    return cycleData.symptoms
      .filter((s) => selectedCategory === 'all' || getCategoryId(s.type) === selectedCategory)
      .filter((s) => {
        if (!searchQuery) return true;
        const name = (SYMPTOM_BY_ID[s.type]?.name || s.type).toLowerCase();
        return (
          name.includes(searchQuery.toLowerCase()) ||
          (s.notes || '').toLowerCase().includes(searchQuery.toLowerCase())
        );
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [cycleData.symptoms, selectedCategory, searchQuery]);

  const countByCategory = (catId) =>
    cycleData.symptoms.filter((s) => getCategoryId(s.type) === catId).length;

  const openAddModal = () => {
    setEditingSymptom(null);
    setShowSymptomModal(true);
  };

  const openEditModal = (symptom) => {
    setEditingSymptom(symptom);
    setShowSymptomModal(true);
  };

  const closeModal = () => {
    setShowSymptomModal(false);
    setEditingSymptom(null);
  };

  const handleSubmit = (data) => {
    if (editingSymptom) {
      updateSymptom(editingSymptom.id, data);
    } else {
      addSymptom(data);
    }
    closeModal();
  };

  const handleDelete = (id) => {
    if (window.confirm('Êtes-vous sûre de vouloir supprimer ce symptôme ?')) {
      deleteSymptom(id);
    }
  };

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
        {SYMPTOM_CATEGORIES.map((cat) => (
          <div key={cat.id} className="stat-card">
            <span className="stat-value">{countByCategory(cat.id)}</span>
            <span className="stat-label">{cat.name}</span>
          </div>
        ))}
      </div>

      <div className="symptoms-controls">
        <div className="category-filter">
          <button
            className={selectedCategory === 'all' ? 'active' : ''}
            onClick={() => setSelectedCategory('all')}
          >
            Tous
          </button>
          {SYMPTOM_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className={selectedCategory === cat.id ? 'active' : ''}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="search-bar">
          <input
            type="text"
            placeholder="Rechercher un symptôme..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span><Icon name="sparkles" size={16} /></span>
        </div>

        <button className="add-symptom-button" onClick={openAddModal}>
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
            {filteredSymptoms.map((symptom) => {
              const categoryId = getCategoryId(symptom.type);
              const category = SYMPTOM_CATEGORY_BY_ID[categoryId];

              return (
                <div key={symptom.id} className="symptom-card">
                  <div className="symptom-date">
                    <span className="date-main">
                      {formatDate(symptom.date, { month: 'short', day: 'numeric', weekday: undefined, year: undefined })}
                    </span>
                    <span className="date-full">
                      {new Date(symptom.date).toLocaleDateString('fr-FR', { weekday: 'long' })}
                    </span>
                  </div>

                  <div className="symptom-content">
                    <div
                      className="symptom-category"
                      style={{ backgroundColor: CATEGORY_COLORS[categoryId] }}
                    >
                      {category?.name}
                    </div>
                    <h3 className="symptom-type">
                      {SYMPTOM_BY_ID[symptom.type]?.name || symptom.type}
                    </h3>
                    <div className="symptom-meta">
                      <span className={`severity-badge severity-${symptom.severity}`}>
                        {SEVERITY_LABELS[symptom.severity] || symptom.severity}
                      </span>
                    </div>
                    {symptom.notes && <p className="symptom-notes">{symptom.notes}</p>}
                  </div>

                  <div className="symptom-actions">
                    <button
                      className="action-button edit"
                      onClick={() => openEditModal(symptom)}
                    >
                      <Icon name="edit" size={16} />
                    </button>
                    <button
                      className="action-button delete"
                      onClick={() => handleDelete(symptom.id)}
                    >
                      <Icon name="trash" size={16} />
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
          onClose={closeModal}
          onSubmit={handleSubmit}
          date={editingSymptom ? editingSymptom.date : toLocalISODate(new Date())}
          initialData={
            editingSymptom
              ? {
                  type: editingSymptom.type,
                  severity: editingSymptom.severity,
                  notes: editingSymptom.notes,
                }
              : null
          }
        />
      )}
    </div>
  );
}

export default Symptoms;
