import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Calendar from './components/Calendar';
import Symptoms from './components/Symptoms';
import Stats from './components/Stats';
import Settings from './components/Settings';
import Navbar from './components/Navbar';
import { calculateCycleData } from './utils/cycleUtils';
import './styles/App.css';

const STORAGE_KEY = 'mycycle_data';

function App() {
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

  useEffect(() => {
    // Charger les données au montage
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        setCycleData(calculateCycleData(parsedData));
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }

    // Écouter les événements personnalisés pour ouvrir les modals
    const handleOpenQuickSymptom = (e) => {
      // Ce sera géré par les composants
    };

    const handleOpenPeriodTracker = (e) => {
      // Ce sera géré par les composants
    };

    window.addEventListener('openQuickSymptom', handleOpenQuickSymptom);
    window.addEventListener('openPeriodTracker', handleOpenPeriodTracker);

    return () => {
      window.removeEventListener('openQuickSymptom', handleOpenQuickSymptom);
      window.removeEventListener('openPeriodTracker', handleOpenPeriodTracker);
    };
  }, []);

  useEffect(() => {
    // Sauvegarder les données lorsqu'elles changent
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cycleData));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }, [cycleData]);

  const saveCycleData = (newData) => {
    const updatedData = typeof newData === 'function' ? newData(cycleData) : newData;
    setCycleData(calculateCycleData(updatedData));
  };

  return (
    <Router>
      <div className="app">
        <div className="app-content">
          <Routes>
            <Route path="/" element={<Dashboard cycleData={cycleData} saveCycleData={saveCycleData} />} />
            <Route path="/calendar" element={<Calendar cycleData={cycleData} saveCycleData={saveCycleData} />} />
            <Route path="/symptoms" element={<Symptoms cycleData={cycleData} saveCycleData={saveCycleData} />} />
            <Route path="/stats" element={<Stats cycleData={cycleData} />} />
            <Route path="/settings" element={<Settings cycleData={cycleData} saveCycleData={saveCycleData} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <Navbar />
      </div>
    </Router>
  );
}

export default App;
