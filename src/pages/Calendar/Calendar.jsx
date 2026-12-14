import React, { useState, useMemo } from 'react';
import { useCycle } from '../../context/CycleContext';
import Icon from '../../components/Icon/Icon';
import { PHASE_INFO} from '../../constants/cycle.js';
import {
  formatDate,
  formatShortDate,
  isSameDay,
  getMonthDates,
  getMonthName,
  toLocalISODate,
} from '../../utils/dates.js';
import {
  isPeriodDay,
  getPeriodsForDate,
  getPhaseForDate,
  getSymptomsForDate,
} from '../../utils/cycle.js';
import PeriodTracker from '../../components/PeriodTracker/PeriodTracker';
import QuickSymptom from '../../components/QuickSymptom/QuickSymptom';
import './Calendar.css';

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function Calendar() {
  const { cycleData, addPeriod, updatePeriod, deletePeriod, addSymptom } = useCycle();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [showSymptomModal, setShowSymptomModal] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState(null);

  // Grille du mois affichée : semaines de 7 cases (null = case vide)
  const weeks = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    // Lundi = 0 ... Dimanche = 6 (la semaine commence le lundi)
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;

    const cells = [
      ...Array(firstWeekday).fill(null),
      ...getMonthDates(year, month),
    ];
    while (cells.length % 7 !== 0) cells.push(null);

    const result = [];
    for (let i = 0; i < cells.length; i += 7) {
      result.push(cells.slice(i, i + 7));
    }
    return result;
  }, [currentDate]);

  const goToPreviousMonth = () => {
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const selectMonth = (month) => {
    setCurrentDate(new Date(currentDate.getFullYear(), month, 1));
    setShowMonthPicker(false);
  };

  const selectedPhase = selectedDate ? getPhaseForDate(cycleData, selectedDate) : null;
  const selectedPhaseInfo = selectedPhase ? PHASE_INFO[selectedPhase] : null;
  const selectedPeriods = selectedDate ? getPeriodsForDate(cycleData.periods, selectedDate) : [];
  const selectedSymptoms = selectedDate ? getSymptomsForDate(cycleData.symptoms, selectedDate) : [];
  const selectedIsPeriod = selectedDate ? isPeriodDay(cycleData.periods, selectedDate) : false;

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
            {Array.from({ length: 12 }, (_, i) => i).map((month) => (
              <button
                key={month}
                onClick={() => selectMonth(month)}
                className={`month-option ${month === currentDate.getMonth() ? 'selected' : ''}`}
              >
                {new Date(currentDate.getFullYear(), month, 1).toLocaleDateString('fr-FR', {
                  month: 'long',
                })}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="weekdays">
        {WEEKDAYS.map((day) => (
          <div key={day} className="weekday">
            {day}
          </div>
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
              const isPeriod = isPeriodDay(cycleData.periods, day);
              const hasSymptoms = getSymptomsForDate(cycleData.symptoms, day).length > 0;
              const phaseColor = PHASE_INFO[getPhaseForDate(cycleData, day)]?.color;

              return (
                <div
                  key={dayIndex}
                  className={`calendar-day${isToday ? ' today' : ''}${
                    isSelected ? ' selected' : ''
                  }${isPeriod ? ' period' : ''}${hasSymptoms ? ' has-symptom' : ''}`}
                  onClick={() => setSelectedDate(day)}
                  style={
                    !isPeriod && !hasSymptoms ? { '--phase-color': phaseColor } : undefined
                  }
                >
                  <div className="day-number">{day.getDate()}</div>
                  {isPeriod && <div className="period-indicator"></div>}
                  {hasSymptoms && <div className="symptom-indicator"><Icon name="message" size={12} /></div>}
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
            <h3>
              {formatDate(selectedDate, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </h3>
            {selectedPhaseInfo && (
              <div className="day-phase">
                <span
                  className="phase-badge"
                  style={{ backgroundColor: selectedPhaseInfo.color }}
                >
                  {selectedPhaseInfo.name}
                </span>
              </div>
            )}
          </div>

          {selectedIsPeriod && (
            <div className="day-section">
              <h4>Période menstruelle</h4>
              {selectedPeriods.map((period) => (
                <div key={period.id} className="period-detail">
                  <p>Début : {formatShortDate(period.startDate)}</p>
                  {period.endDate && <p>Fin : {formatShortDate(period.endDate)}</p>}
                  <p>Flux : {period.flowLevel}</p>
                  <div className="period-actions">
                    <button
                      className="edit-button"
                      onClick={() => {
                        setEditingPeriod(period);
                        setShowPeriodModal(true);
                      }}
                    >
                      Modifier
                    </button>
                    <button
                      className="delete-button"
                      onClick={() => {
                        if (window.confirm('Voulez-vous vraiment supprimer cette période ?')) {
                          deletePeriod(period.id);
                        }
                      }}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedSymptoms.length > 0 && (
            <div className="day-section">
              <h4>Symptômes</h4>
              <div className="day-symptoms">
                {selectedSymptoms.map((symptom) => (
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

          {!selectedIsPeriod && selectedSymptoms.length === 0 && (
            <div className="day-section empty">
              <p>Aucun événement enregistré pour ce jour</p>
            </div>
          )}

          <div className="day-actions">
            <button className="add-button" onClick={() => setShowSymptomModal(true)}>
              + Ajouter un symptôme
            </button>
            <button className="add-button" onClick={() => setShowPeriodModal(true)}>
              + Enregistrer des règles
            </button>
          </div>
        </div>
      )}

      {showPeriodModal && (
        <PeriodTracker
          onClose={() => {
            setShowPeriodModal(false);
            setEditingPeriod(null);
          }}
          onSubmit={(periodData) => {
            if (periodData.action === 'delete') {
              deletePeriod(periodData.id);
            } else if (editingPeriod) {
              updatePeriod(editingPeriod.id, periodData);
            } else {
              addPeriod(periodData);
            }
            setShowPeriodModal(false);
            setEditingPeriod(null);
          }}
          existingPeriods={cycleData.periods}
          initialPeriod={editingPeriod}
          initialStartDate={!editingPeriod && selectedDate ? toLocalISODate(selectedDate) : null}
        />
      )}

      {showSymptomModal && (
        <QuickSymptom
          onClose={() => setShowSymptomModal(false)}
          onSubmit={(symptom) => {
            addSymptom(symptom);
            setShowSymptomModal(false);
          }}
          date={selectedDate ? toLocalISODate(selectedDate) : toLocalISODate(new Date())}
        />
      )}
    </div>
  );
}

export default Calendar;
