import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react';
import { STORAGE_KEY } from '../constants/cycle.js';
import {
  EMPTY_DATA,
  normalizeData,
  createPeriod,
  createSymptom,
  sortPeriods,
  sortSymptoms,
} from '../utils/storage.js';
import {
  calculateCycleStats,
  calculateSymptomStats,
  getCurrentCyclePhase,
  getCycleDay,
  getPredictions,
  periodsOverlap,
} from '../utils/cycle.js';

const CycleContext = createContext(null);

function loadStoredData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_DATA;
    return normalizeData(JSON.parse(raw));
  } catch (error) {
    console.error('Erreur lors du chargement des données:', error);
    return EMPTY_DATA;
  }
}

export function CycleProvider({ children }) {
  const [cycleData, setCycleData] = useState(EMPTY_DATA);
  const [loaded, setLoaded] = useState(false);

  // Charger depuis localStorage au montage
  useEffect(() => {
    setCycleData(loadStoredData());
    setLoaded(true);
  }, []);

  // Sauvegarder à chaque changement (après le chargement initial)
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cycleData));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des données:', error);
    }
  }, [cycleData, loaded]);

  /** Remplace tout ou partie des données (accepte un objet ou une fonction). */
  const updateData = useCallback((updater) => {
    setCycleData((prev) =>
      typeof updater === 'function' ? updater(prev) : updater
    );
  }, []);

  // ----------------------------------------------------------
  // Actions CRUD — périodes
  // ----------------------------------------------------------

  // Retourne false (et n'ajoute rien) si la période chevauche une période
  // existante : impossible d'enregistrer des règles sur un jour déjà couvert,
  // sinon les périodes se cumulent et faussent les prédictions.
  const addPeriod = useCallback(
    ({ startDate, endDate = null, flowLevel = 'medium' }) => {
      if (periodsOverlap(cycleData.periods, startDate, endDate)) return false;
      const newPeriod = createPeriod({ startDate, endDate, flowLevel });
      updateData((prev) => ({
        ...prev,
        periods: sortPeriods([...prev.periods, newPeriod]),
      }));
      return true;
    },
    [cycleData.periods, updateData]
  );

  const updatePeriod = useCallback(
    (id, updates) => {
      const current = cycleData.periods.find((p) => p.id === id);
      if (!current) return false;
      const merged = { ...current, ...updates };
      if (periodsOverlap(cycleData.periods, merged.startDate, merged.endDate ?? null, id)) {
        return false;
      }
      updateData((prev) => ({
        ...prev,
        periods: prev.periods.map((p) =>
          p.id === id ? { ...p, ...updates } : p
        ),
      }));
      return true;
    },
    [cycleData.periods, updateData]
  );

  const deletePeriod = useCallback(
    (id) => {
      updateData((prev) => ({
        ...prev,
        periods: prev.periods.filter((p) => p.id !== id),
      }));
    },
    [updateData]
  );

  // ----------------------------------------------------------
  // Actions CRUD — symptômes
  // ----------------------------------------------------------

  const addSymptom = useCallback(
    ({ date, type, severity = 'medium', notes = '' }) => {
      const newSymptom = createSymptom({ date, type, severity, notes });
      updateData((prev) => ({
        ...prev,
        symptoms: sortSymptoms([...prev.symptoms, newSymptom]),
      }));
    },
    [updateData]
  );

  const updateSymptom = useCallback(
    (id, updates) => {
      updateData((prev) => ({
        ...prev,
        symptoms: prev.symptoms.map((s) =>
          s.id === id ? { ...s, ...updates } : s
        ),
      }));
    },
    [updateData]
  );

  const deleteSymptom = useCallback(
    (id) => {
      updateData((prev) => ({
        ...prev,
        symptoms: prev.symptoms.filter((s) => s.id !== id),
      }));
    },
    [updateData]
  );

  // ----------------------------------------------------------
  // Réglages
  // ----------------------------------------------------------

  const updateSettings = useCallback(
    (updates) => {
      updateData((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...updates },
      }));
    },
    [updateData]
  );

  const resetData = useCallback(() => {
    setCycleData(EMPTY_DATA);
  }, []);

  // ----------------------------------------------------------
  // Valeurs dérivées (calculées à la volée, jamais stockées)
  // ----------------------------------------------------------

  const value = useMemo(() => {
    const stats = calculateCycleStats(cycleData.periods);
    return {
      cycleData,
      updateData,
      addPeriod,
      updatePeriod,
      deletePeriod,
      addSymptom,
      updateSymptom,
      deleteSymptom,
      updateSettings,
      resetData,
      // dérivés
      cycleStats: stats,
      symptomStats: calculateSymptomStats(cycleData.symptoms),
      currentPhase: getCurrentCyclePhase(cycleData),
      cycleDay: getCycleDay(cycleData),
      predictions: getPredictions(cycleData),
    };
  }, [
    cycleData,
    updateData,
    addPeriod,
    updatePeriod,
    deletePeriod,
    addSymptom,
    updateSymptom,
    deleteSymptom,
    updateSettings,
    resetData,
  ]);

  return (
    <CycleContext.Provider value={value}>{children}</CycleContext.Provider>
  );
}

/** Hook d'accès au state global du cycle. */
export function useCycle() {
  const ctx = useContext(CycleContext);
  if (!ctx) {
    throw new Error('useCycle doit être utilisé à l’intérieur de <CycleProvider>');
  }
  return ctx;
}
