import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CycleProvider, useCycle } from './context/CycleContext';
import { ThemeProvider } from './context/ThemeContext';
import { DEFAULT_SETTINGS } from './constants/cycle.js';
import { scheduleCycleReminders } from './utils/notifications.js';
import Navbar from './components/Navbar/Navbar';
import Dashboard from './pages/Dashboard/Dashboard';
import Calendar from './pages/Calendar/Calendar';
import Symptoms from './pages/Symptoms/Symptoms';
import Stats from './pages/Stats/Stats';
import Settings from './pages/Settings/Settings';

/**
 * Planifie les rappels natifs (Android) à partir des prédictions :
 * veille des règles prévues et jour d'ovulation, à l'heure choisie.
 */
function NotificationScheduler() {
  const { cycleData, predictions } = useCycle();

  useEffect(() => {
    if (!cycleData.settings.notificationsEnabled) return;
    const details = {
      ...DEFAULT_SETTINGS.notificationDetails,
      ...(cycleData.settings.notificationDetails || {}),
    };
    scheduleCycleReminders(predictions, details);
  }, [
    predictions,
    cycleData.settings.notificationsEnabled,
    cycleData.settings.notificationDetails,
  ]);

  return null;
}

function App() {
  return (
    <ThemeProvider>
      <CycleProvider>
        <NotificationScheduler />
        <Router>
          <div className="app">
            <main className="app-content">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/calendar" element={<Calendar />} />
                <Route path="/symptoms" element={<Symptoms />} />
                <Route path="/stats" element={<Stats />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Navbar />
          </div>
        </Router>
      </CycleProvider>
    </ThemeProvider>
  );
}

export default App;
