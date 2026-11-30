import React, { useState, useMemo } from 'react';
import { useCycle } from '../../context/CycleContext';
import { PHASE_INFO } from '../../constants/cycle.js';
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
import styles from './Calendar.module.css';
// Helper : className -> classes du CSS module (les classes UI globales restent telles quelles)
const UI_GLOBAL = new Set(["modal-overlay","modal-content","modal-header","close-button","form-group","form-actions","cancel-button","submit-button","error-message","warning-message"]);
const s = (str) => str.split(/\s+/).filter(Boolean).map((c) => (UI_GLOBAL.has(c) ? c : styles[c])).filter(Boolean).join(' ');


const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function Calendar() {
  const { cycleData, addPeriod, updatePeriod, deletePeriod, addSymptom } = useCycle();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState(null);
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

  const openAddPeriodModal = () => {
    setEditingPeriod(null);
    setShowPeriodModal(true);
  };

  const openEditPeriodModal = (period) => {
    setEditingPeriod(period);
    setShowPeriodModal(true);
  };

  const closePeriodModal = () => {
    setShowPeriodModal(false);
    setEditingPeriod(null);
  };

  const handleSubmitPeriod = (period) => {
    if (editingPeriod) {
      updatePeriod(editingPeriod.id, period);
    } else {
      addPeriod(period);
    }
    closePeriodModal();
  };

  const handleDeletePeriod = (id) => {
    if (window.confirm('Supprimer cette période ?')) {
      deletePeriod(id);
    }
  };

  return (
    <div className={s('calendar')}>
      <header className={s('calendar-header')}>
        <div className={s('calendar-nav')}>
          <button onClick={goToPreviousMonth} className={s('nav-button')}>
            <span>‹</span>
          </button>
          <button
            onClick={() => setShowMonthPicker(!showMonthPicker)}
            className={s('month-button')}
          >
            {getMonthName(currentDate)}
          </button>
          <button onClick={goToNextMonth} className={s('nav-button')}>
            <span>›</span>
          </button>
        </div>
        <button onClick={goToToday} className={s('today-button')}>
          Aujourd'hui
        </button>
      </header>

      {showMonthPicker && (
        <div className={s('month-picker-overlay')} onClick={() => setShowMonthPicker(false)}>
          <div className={s('month-picker')} onClick={(e) => e.stopPropagation()}>
            {Array.from({ length: 12 }, (_, i) => i).map((month) => (
              <button
                key={month}
                onClick={() => selectMonth(month)}
                className={s(`month-option ${month === currentDate.getMonth() ? 'selected' : ''}`)}
              >
                {new Date(currentDate.getFullYear(), month, 1).toLocaleDateString('fr-FR', {
                  month: 'long',
                })}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={s('weekdays')}>
        {WEEKDAYS.map((day) => (
          <div key={day} className={s('weekday')}>
            {day}
          </div>
        ))}
      </div>

      <div className={s('calendar-grid')}>
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className={s('calendar-week')}>
            {week.map((day, dayIndex) => {
              if (!day) {
                return <div key={dayIndex} className={s('calendar-day empty')}></div>;
              }

              const isToday = isSameDay(day, new Date());
              const isSelected = isSameDay(day, selectedDate);
              const isPeriod = isPeriodDay(cycleData.periods, day);
              const hasSymptoms = getSymptomsForDate(cycleData.symptoms, day).length > 0;
              const phaseColor = PHASE_INFO[getPhaseForDate(cycleData, day)]?.color;

              return (
                <div
                  key={dayIndex}
                  className={[
                    s('calendar-day'),
                    isToday && s('today'),
                    isSelected && s('selected'),
                    isPeriod && s('period'),
                    hasSymptoms && s('has-symptom'),
                  ].filter(Boolean).join(' ')}
                  onClick={() => setSelectedDate(day)}
                  style={
                    !isPeriod && !hasSymptoms ? { '--phase-color': phaseColor } : undefined
                  }
                >
                  <div className={s('day-number')}>{day.getDate()}</div>
                  {isPeriod && <div className={s('period-indicator')}></div>}
                  {hasSymptoms && <div className={s('symptom-indicator')}>💭</div>}
                  {isToday && <div className={s('today-indicator')}></div>}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {selectedDate && (
        <div className={s('day-details')}>
          <div className={s('day-details-header')}>
            <h3>
              {formatDate(selectedDate, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </h3>
            {selectedPhaseInfo && (
              <div className={s('day-phase')}>
                <span
                  className={s('phase-badge')}
                  style={{ backgroundColor: selectedPhaseInfo.color }}
                >
                  {selectedPhaseInfo.name}
                </span>
              </div>
            )}
          </div>

          {selectedIsPeriod && (
            <div className={s('day-section')}>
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
            <div className={s('day-section')}>
              <h4>Symptômes</h4>
              <div className={s('day-symptoms')}>
                {selectedSymptoms.map((symptom) => (
                  <div key={symptom.id} className={s('symptom-detail')}>
                    <div className={s('symptom-info')}>
                      <span className={s('symptom-type')}>{symptom.type}</span>
                      <span className={`${s('symptom-severity')} ${styles[`severity-${symptom.severity}`] || ''}`}>
                        {symptom.severity}
                      </span>
                    </div>
                    {symptom.notes && <p className={s('symptom-notes')}>{symptom.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!selectedIsPeriod && selectedSymptoms.length === 0 && (
            <div className={s('day-section empty')}>
              <p>Aucun événement enregistré pour ce jour</p>
            </div>
          )}

          <div className={s('day-actions')}>
            <button className={s('add-button')} onClick={() => setShowSymptomModal(true)}>
              + Ajouter un symptôme
            </button>
            <button className={s('add-button')} onClick={openAddPeriodModal}>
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
