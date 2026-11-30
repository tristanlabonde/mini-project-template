import React, { useState, useMemo } from 'react';
import { useCycle } from '../../context/CycleContext';
import {
  SYMPTOM_CATEGORIES,
  SYMPTOM_BY_ID,
  SYMPTOM_CATEGORY_BY_ID,
  SEVERITY_LABELS,
} from '../../constants/cycle.js';
import { formatDate, toLocalISODate } from '../../utils/dates.js';
import QuickSymptom from '../../components/QuickSymptom/QuickSymptom';
import styles from './Symptoms.module.css';
// Helper : className -> classes du CSS module (les classes UI globales restent telles quelles)
const UI_GLOBAL = new Set(["modal-overlay","modal-content","modal-header","close-button","form-group","form-actions","cancel-button","submit-button","error-message","warning-message"]);
const s = (str) => str.split(/\s+/).filter(Boolean).map((c) => (UI_GLOBAL.has(c) ? c : styles[c])).filter(Boolean).join(' ');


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
    <div className={s('symptoms-page')}>
      <header className={s('symptoms-header')}>
        <h1>Journal des symptômes</h1>
        <p>Enregistrez vos symptômes pour mieux comprendre votre cycle</p>
      </header>

      <div className={s('symptoms-stats')}>
        <div className={s('stat-card')}>
          <span className={s('stat-value')}>{symptomStats.total}</span>
          <span className={s('stat-label')}>Symptômes totaux</span>
        </div>
        {SYMPTOM_CATEGORIES.map((cat) => (
          <div key={cat.id} className={s('stat-card')}>
            <span className={s('stat-value')}>{countByCategory(cat.id)}</span>
            <span className={s('stat-label')}>{cat.name}</span>
          </div>
        ))}
      </div>

      <div className={s('symptoms-controls')}>
        <div className={s('category-filter')}>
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

        <div className={s('search-bar')}>
          <input
            type="text"
            placeholder="Rechercher un symptôme..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span>🔍</span>
        </div>

        <button className={s('add-symptom-button')} onClick={openAddModal}>
          + Ajouter un symptôme
        </button>
      </div>

      <div className={s('symptoms-list')}>
        {filteredSymptoms.length === 0 ? (
          <div className={s('empty-state')}>
            <p>Aucun symptôme enregistré</p>
            <p>Commencez à enregistrer vos symptômes pour suivre votre cycle</p>
          </div>
        ) : (
          <div className={s('symptoms-timeline')}>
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

                  <div className={s('symptom-content')}>
                    <div
                      className={s('symptom-category')}
                      style={{ backgroundColor: CATEGORY_COLORS[categoryId] }}
                    >
                      {category?.name}
                    </div>
                    <h3 className={s('symptom-type')}>
                      {SYMPTOM_BY_ID[symptom.type]?.name || symptom.type}
                    </h3>
                    <div className={s('symptom-meta')}>
                      <span className={`${s('severity-badge')} ${styles[`severity-${symptom.severity}`] || ''}`}>
                        {SEVERITY_LABELS[symptom.severity] || symptom.severity}
                      </span>
                    </div>
                    {symptom.notes && <p className={s('symptom-notes')}>{symptom.notes}</p>}
                  </div>

                  <div className={s('symptom-actions')}>
                    <button
                      className={s('action-button edit')}
                      onClick={() => openEditModal(symptom)}
                    >
                      ✏️
                    </button>
                    <button
                      className={s('action-button delete')}
                      onClick={() => handleDelete(symptom.id)}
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
