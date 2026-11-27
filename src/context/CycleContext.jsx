import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react';
import { DEFAULT_SETTINGS, STORAGE_KEY } from '../constants/cycle.js';
import {
  calculateCycleStats,
  calculateSymptomStats,
  getCurrentCyclePhase,
  getCycleDay,
  getPredictions,
} from '../utils/cycle.js';

const CycleContext = createContext(null);

const EMPTY_DATA = {
  periods: [],
  symptoms: [],
  settings: { ...DEFAULT_SETTINGS },
};

/**
 * Normalise les données relues depuis le localStorage :
 * les anciennes versions stockaient sévérité/flux en majuscules
 * (ex: 'MEDIUM') — on les remet en minuscules ('medium').
 */
function normalizeData(data) {
  if (!data || typeof data !== 'object') return EMPTY_DATA;
  return {
    periods: (data.periods || []).map((p) => ({
      ...p,
      flowLevel: (p.flowLevel || 'medium').toLowerCase(),
    })),
    symptoms: (data.symptoms || []).map((s) => ({
      ...s,
      severity: (s.severity || 'medium').toLowerCase(),
    })),
    settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) },
  };
}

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

  const addPeriod = useCallback(
    ({ startDate, endDate = null, flowLevel = 'medium' }) => {
      const newPeriod = {
        id: Date.now().toString(),
        startDate,
        endDate,
        flowLevel,
        createdAt: new Date().toISOString(),
      };
      updateData((prev) => ({
        ...prev,
        periods: [...prev.periods, newPeriod].sort(
          (a, b) => new Date(a.startDate) - new Date(b.startDate)
        ),
      }));
    },
    [updateData]
  );

  const updatePeriod = useCallback(
    (id, updates) => {
      updateData((prev) => ({
        ...prev,
        periods: prev.periods.map((p) =>
          p.id === id ? { ...p, ...updates } : p
        ),
      }));
    },
    [updateData]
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
      const newSymptom = {
        id: Date.now().toString(),
        date,
        type,
        severity,
        notes,
        createdAt: new Date().toISOString(),
      };
      updateData((prev) => ({
        ...prev,
        symptoms: [...prev.symptoms, newSymptom].sort(
          (a, b) => new Date(b.date) - new Date(a.date)
        ),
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
