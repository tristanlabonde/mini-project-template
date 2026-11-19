import React, { useState, useEffect } from 'react';
import { formatDate, formatShortDate, isSameDay, getMonthDates, getMonthName, getSymptomsForDate } from '../utils/cycleUtils';
import { CYCLE_PHASES } from '../utils/cycleUtils';
import '../styles/Calendar.css';

function Calendar({ cycleData, saveCycleData }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showMonthPicker, setShowMonthPicker] = useState(false);

  useEffect(() => {
    // Initialiser avec aujourd'hui
    setSelectedDate(new Date());
  }, []);

  const getCurrentPhase = (date) => {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    // Vérifier si c'est un jour de menstruation
    const periodOnDate = cycleData.periods.find(period => {
      const start = new Date(period.startDate);
      start.setHours(0, 0, 0, 0);
      const end = period.endDate ? new Date(period.endDate) : start;
      end.setHours(0, 0, 0, 0);
      return targetDate >= start && targetDate <= end;
    });

    if (periodOnDate) {
      return CYCLE_PHASES.MENSTRUATION;
    }

    // Trouver la dernière période avant cette date
    const lastPeriodBefore = cycleData.periods
      .filter(period => new Date(period.startDate) <= targetDate)
      .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))[0];

    if (!lastPeriodBefore) {
      return CYCLE_PHASES.FOLLICULAR;
    }

    const lastStartDate = new Date(lastPeriodBefore.startDate);
    lastStartDate.setHours(0, 0, 0, 0);
    
    const daysSinceLastPeriod = Math.floor((targetDate - lastStartDate) / (1000 * 60 * 60 * 24));
    const averageCycleLength = cycleData.settings.averageCycleLength || 28;

    const periodLength = cycleData.settings.averagePeriodLength || 5;
    const follicularEnd = periodLength;
    const ovulationDay = Math.min(14, averageCycleLength - 14);
    const lutealStart = ovulationDay + 1;
    const lutealEnd = averageCycleLength - 3;

    if (daysSinceLastPeriod < follicularEnd) {
      return CYCLE_PHASES.MENSTRUATION;
    } else if (daysSinceLastPeriod <= ovulationDay) {
      return CYCLE_PHASES.FOLLICULAR;
    } else if (daysSinceLastPeriod === ovulationDay + 1) {
      return CYCLE_PHASES.OVULATION;
    } else if (daysSinceLastPeriod <= lutealEnd) {
      return CYCLE_PHASES.LUTEAL;
    } else {
      return CYCLE_PHASES.PREMENSTRUAL;
    }
  };

  const getPhaseColor = (phase) => {
    switch (phase) {
      case CYCLE_PHASES.MENSTRUATION:
        return '#e74c3c';
      case CYCLE_PHASES.FOLLICULAR:
        return '#3498db';
      case CYCLE_PHASES.OVULATION:
        return '#9b59b6';
      case CYCLE_PHASES.LUTEAL:
        return '#f39c12';
      case CYCLE_PHASES.PREMENSTRUAL:
        return '#e67e22';
      default:
        return '#bdc3c7';
    }
  };

  const isPeriodDay = (date) => {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    return cycleData.periods.some(period => {
      const start = new Date(period.startDate);
      start.setHours(0, 0, 0, 0);
      const end = period.endDate ? new Date(period.endDate) : start;
      end.setHours(0, 0, 0, 0);
      return targetDate >= start && targetDate <= end;
    });
  };

  const hasSymptom = (date) => {
    return getSymptomsForDate(cycleData.symptoms, date).length > 0;
  };

  const goToPreviousMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentDate(newDate);
  };

  const goToNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const selectMonth = (month, year) => {
    const newDate = new Date(year, month, 1);
    setCurrentDate(newDate);
    setShowMonthPicker(false);
  };

  const daysInMonth = getMonthDates(
    currentDate.getFullYear(),
    currentDate.getMonth()
  );

  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay();

  const weeks = [];
  let currentWeek = [];

  // Ajouter les jours vides pour le début du mois
  for (let i = 0; i < firstDayOfMonth; i++) {
    currentWeek.push(null);
  }

  // Ajouter les jours du mois
  daysInMonth.forEach(day => {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });

  // Ajouter les jours vides pour la fin du mois
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  return (
    <div className="calendar">
      <header className="calendar-header">
        <div className="calendar-nav">
          <button onClick={goToPreviousMonth} className="nav-button">
            <span>‹</span>
          </button>
          <button 
            onClick={() => setShowMonthPicker(!showMonthPicker)} 
            className="month-button"
          >
            {getMonthName(currentDate)}
          </button>
          <button onClick={goToNextMonth} className="nav-button">
            <span>›</span>
          </button>
        </div>
        <button onClick={goToToday} className="today-button">
          Aujourd'hui
        </button>
      </header>

      {showMonthPicker && (
        <div className="month-picker-overlay" onClick={() => setShowMonthPicker(false)}>
          <div className="month-picker" onClick={(e) => e.stopPropagation()}>
            {Array.from({ length: 12 }, (_, i) => i).map(month => (
              <button
                key={month}
                onClick={() => selectMonth(month, currentDate.getFullYear())}
                className={`month-option ${month === currentDate.getMonth() ? 'selected' : ''}`}
              >
                {new Date(currentDate.getFullYear(), month, 1).toLocaleDateString('fr-FR', { 
                  month: 'long' 
                })}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="weekdays">
        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
          <div key={day} className="weekday">{day}</div>
        ))}
      </div>

      <div className="calendar-grid">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="calendar-week">
            {week.map((day, dayIndex) => {
              if (!day) {
                return <div key={dayIndex} className="calendar-day empty"></div>;
              }

              const isToday = isSameDay(day, new Date());
              const isSelected = isSameDay(day, selectedDate);
              const isPeriod = isPeriodDay(day);
              const hasSymptoms = hasSymptom(day);
              const phase = getCurrentPhase(day);
              const phaseColor = getPhaseColor(phase);

              return (
                <div
                  key={dayIndex}
                  className={`calendar-day ${
                    isToday ? 'today' : ''
                  } ${
                    isSelected ? 'selected' : ''
                  } ${
                    isPeriod ? 'period' : ''
                  } ${
                    hasSymptoms ? 'has-symptom' : ''
                  }`}
                  onClick={() => setSelectedDate(day)}
                  style={!isPeriod && !hasSymptoms ? { '--phase-color': phaseColor } : {}}
                >
                  <div className="day-number">{day.getDate()}</div>
                  {isPeriod && <div className="period-indicator"></div>}
                  {hasSymptoms && <div className="symptom-indicator">💭</div>}
                  {isToday && <div className="today-indicator"></div>}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {selectedDate && (
        <div className="day-details">
          <div className="day-details-header">
            <h3>{formatDate(selectedDate, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</h3>
            <div className="day-phase">
              <span 
                className="phase-badge"
                style={{ backgroundColor: getPhaseColor(getCurrentPhase(selectedDate)) }}
              >
                {getCurrentPhase(selectedDate)}
              </span>
            </div>
          </div>

          {isPeriodDay(selectedDate) && (
            <div className="day-section">
              <h4>Période menstruelle</h4>
              {cycleData.periods
                .filter(period => {
                  const start = new Date(period.startDate);
                  start.setHours(0, 0, 0, 0);
                  const end = period.endDate ? new Date(period.endDate) : start;
                  end.setHours(0, 0, 0, 0);
                  const selDate = new Date(selectedDate);
                  selDate.setHours(0, 0, 0, 0);
                  return selDate >= start && selDate <= end;
                })
                .map(period => (
                  <div key={period.id} className="period-detail">
                    <p>Début: {formatShortDate(period.startDate)}</p>
                    {period.endDate && <p>Fin: {formatShortDate(period.endDate)}</p>}
                    <p>Niveau: {period.flowLevel}</p>
                  </div>
                ))}
            </div>
          )}

          {hasSymptom(selectedDate) && (
            <div className="day-section">
              <h4>Symptômes</h4>
              <div className="day-symptoms">
                {getSymptomsForDate(cycleData.symptoms, selectedDate).map(symptom => (
                  <div key={symptom.id} className="symptom-detail">
                    <div className="symptom-info">
                      <span className="symptom-type">{symptom.type}</span>
                      <span className={`symptom-severity severity-${symptom.severity}`}>
                        {symptom.severity}
                      </span>
                    </div>
                    {symptom.notes && <p className="symptom-notes">{symptom.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {(!isPeriodDay(selectedDate) && !hasSymptom(selectedDate)) && (
            <div className="day-section empty">
              <p>Aucun événement enregistré pour ce jour</p>
            </div>
          )}

          <div className="day-actions">
            <button 
              className="add-button"
              onClick={() => {
                // Ouvrir le modal pour ajouter un symptôme
                const event = new CustomEvent('openQuickSymptom', {
                  detail: { date: selectedDate.toISOString().split('T')[0] }
                });
                window.dispatchEvent(event);
              }}
            >
              + Ajouter un symptôme
            </button>
            <button 
              className="add-button"
              onClick={() => {
                // Ouvrir le modal pour ajouter une période
                const event = new CustomEvent('openPeriodTracker', {
                  detail: { startDate: selectedDate.toISOString().split('T')[0] }
                });
                window.dispatchEvent(event);
              }}
            >
              + Enregistrer des règles
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Calendar;
