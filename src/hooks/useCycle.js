import { useState, useEffect } from 'react';
import { calculateCycleData, getCurrentCyclePhase, predictNextPeriod, predictOvulation } from '../utils/cycleUtils';

const STORAGE_KEY = 'mycycle_data';

export function useCycle() {
  const [cycleData, setCycleData] = useState({
    periods: [],
    symptoms: [],
    settings: {
      averageCycleLength: 28,
      averagePeriodLength: 5,
      lastPeriodStart: null,
      notificationsEnabled: true,
      darkMode: false,
    },
  });

  const saveCycleData = (newData) => {
    const updatedData = typeof newData === 'function' ? newData(cycleData) : newData;
    setCycleData(updatedData);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  };

  const loadCycleData = () => {
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        setCycleData(calculateCycleData(parsedData));
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
  };

  const addPeriod = (startDate, endDate = null, flowLevel = 'medium') => {
    saveCycleData(prev => {
      const newPeriod = {
        id: Date.now().toString(),
        startDate,
        endDate,
        flowLevel,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        periods: [...prev.periods, newPeriod].sort((a, b) => new Date(a.startDate) - new Date(b.startDate)),
      };
    });
  };

  const updatePeriod = (id, updates) => {
    saveCycleData(prev => ({
      ...prev,
      periods: prev.periods.map(period => 
        period.id === id ? { ...period, ...updates } : period
      ),
    }));
  };

  const deletePeriod = (id) => {
    saveCycleData(prev => ({
      ...prev,
      periods: prev.periods.filter(period => period.id !== id),
    }));
  };

  const addSymptom = (date, type, severity = 'medium', notes = '') => {
    saveCycleData(prev => {
      const newSymptom = {
        id: Date.now().toString(),
        date,
        type,
        severity,
        notes,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        symptoms: [...prev.symptoms, newSymptom].sort((a, b) => new Date(a.date) - new Date(b.date)),
      };
    });
  };

  const updateSymptom = (id, updates) => {
    saveCycleData(prev => ({
      ...prev,
      symptoms: prev.symptoms.map(symptom => 
        symptom.id === id ? { ...symptom, ...updates } : symptom
      ),
    }));
  };

  const deleteSymptom = (id) => {
    saveCycleData(prev => ({
      ...prev,
      symptoms: prev.symptoms.filter(symptom => symptom.id !== id),
    }));
  };

  const getCurrentPhase = () => {
    return getCurrentCyclePhase(cycleData);
  };

  const getPredictions = () => {
    const lastPeriod = cycleData.periods.length > 0 ? cycleData.periods[cycleData.periods.length - 1] : null;
    const lastStartDate = lastPeriod?.startDate || cycleData.settings.lastPeriodStart;
    
    if (!lastStartDate) return null;
    
    const averageCycleLength = cycleData.settings.averageCycleLength;
    const averagePeriodLength = cycleData.settings.averagePeriodLength;
    
    return {
      nextPeriod: predictNextPeriod(lastStartDate, averageCycleLength),
      ovulation: predictOvulation(lastStartDate, averageCycleLength),
      fertileWindow: {
        start: new Date(new Date(lastStartDate).getTime() + (averageCycleLength - 14 - 5) * 24 * 60 * 60 * 1000),
        end: new Date(new Date(lastStartDate).getTime() + (averageCycleLength - 14 + 5) * 24 * 60 * 60 * 1000),
      },
    };
  };

  return {
    cycleData,
    saveCycleData,
    loadCycleData,
    addPeriod,
    updatePeriod,
    deletePeriod,
    addSymptom,
    updateSymptom,
    deleteSymptom,
    getCurrentPhase,
    getPredictions,
  };
}
