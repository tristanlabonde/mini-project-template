import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CycleProvider } from './context/CycleContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar/Navbar';
import Dashboard from './pages/Dashboard/Dashboard';
import Calendar from './pages/Calendar/Calendar';
import Symptoms from './pages/Symptoms/Symptoms';
import Stats from './pages/Stats/Stats';
import Settings from './pages/Settings/Settings';

function App() {
  return (
    <ThemeProvider>
      <CycleProvider>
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
