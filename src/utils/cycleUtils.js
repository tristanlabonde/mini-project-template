// Constantes pour les phases du cycle
const CYCLE_PHASES = {
  MENSTRUATION: 'menstruation',
  FOLLICULAR: 'folliculaire',
  OVULATION: 'ovulation',
  LUTEAL: 'lutéale',
  PREMENSTRUAL: 'prémenstruelle',
};

// Niveaux de flux
const FLOW_LEVELS = {
  LIGHT: 'light',
  MEDIUM: 'medium',
  HEAVY: 'heavy',
  SPOTTING: 'spotting',
};

// Types de symptômes
const SYMPTOM_TYPES = {
  PHYSICAL: [
    { id: 'cramps', name: 'Douleurs abdominales', category: 'physical' },
    { id: 'backache', name: 'Douleurs dorsales', category: 'physical' },
    { id: 'headache', name: 'Maux de tête', category: 'physical' },
    { id: 'fatigue', name: 'Fatigue', category: 'physical' },
    { id: 'bloating', name: 'Ballonnements', category: 'physical' },
    { id: 'breast_tenderness', name: 'Seins sensibles', category: 'physical' },
    { id: 'nausea', name: 'Nausées', category: 'physical' },
    { id: 'acne', name: 'Acné', category: 'physical' },
  ],
  EMOTIONAL: [
    { id: 'mood_swings', name: 'Sautes d\'humeur', category: 'emotional' },
    { id: 'anxiety', name: 'Anxiété', category: 'emotional' },
    { id: 'irritability', name: 'Irritabilité', category: 'emotional' },
    { id: 'sadness', name: 'Tristesse', category: 'emotional' },
    { id: 'stress', name: 'Stress', category: 'emotional' },
    { id: 'happy', name: 'Heureuse', category: 'emotional' },
    { id: 'energetic', name: 'Énergique', category: 'emotional' },
    { id: 'calm', name: 'Calme', category: 'emotional' },
  ],
  OTHER: [
    { id: 'high_libido', name: 'Libido élevée', category: 'other' },
    { id: 'low_libido', name: 'Libido basse', category: 'other' },
    { id: 'food_cravings', name: 'Envies alimentaires', category: 'other' },
    { id: 'sleep_issues', name: 'Problèmes de sommeil', category: 'other' },
    { id: 'digestive_issues', name: 'Problèmes digestifs', category: 'other' },
    { id: 'other', name: 'Autre', category: 'other' },
  ],
};

// Niveaux de sévérité
const SEVERITY_LEVELS = {
  MILD: 'mild',
  MEDIUM: 'medium',
  SEVERE: 'severe',
};

export { CYCLE_PHASES, FLOW_LEVELS, SYMPTOM_TYPES, SEVERITY_LEVELS };

/**
 * Calcule la phase actuelle du cycle
 */
export function getCurrentCyclePhase(cycleData) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Vérifier si aujourd'hui est un jour de menstruation
  const todayPeriod = cycleData.periods.find(period => {
    const start = new Date(period.startDate);
    start.setHours(0, 0, 0, 0);
    const end = period.endDate ? new Date(period.endDate) : start;
    end.setHours(0, 0, 0, 0);
    
    return today >= start && today <= end;
  });

  if (todayPeriod) {
    return CYCLE_PHASES.MENSTRUATION;
  }

  // Trouver la dernière période
  const lastPeriod = cycleData.periods.length > 0 
    ? cycleData.periods[cycleData.periods.length - 1] 
    : null;
  
  if (!lastPeriod) {
    return CYCLE_PHASES.FOLLICULAR; // Par défaut
  }

  const lastStartDate = new Date(lastPeriod.startDate);
  lastStartDate.setHours(0, 0, 0, 0);
  
  const daysSinceLastPeriod = Math.floor((today - lastStartDate) / (1000 * 60 * 60 * 24));
  const averageCycleLength = cycleData.settings.averageCycleLength || 28;

  // Calculer les phases
  const periodLength = cycleData.settings.averagePeriodLength || 5;
  const follicularEnd = periodLength;
  const ovulationDay = Math.min(14, averageCycleLength - 14); // Approximation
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
}

/**
 * Prédit la prochaine période
 */
export function predictNextPeriod(lastPeriodStart, averageCycleLength) {
  if (!lastPeriodStart) return null;
  
  const lastStart = new Date(lastPeriodStart);
  const nextStart = new Date(lastStart);
  nextStart.setDate(nextStart.getDate() + (averageCycleLength || 28));
  return nextStart;
}

/**
 * Prédit l'ovulation
 */
export function predictOvulation(lastPeriodStart, averageCycleLength) {
  if (!lastPeriodStart) return null;
  
  const lastStart = new Date(lastPeriodStart);
  const ovulation = new Date(lastStart);
  // L'ovulation a généralement lieu environ 14 jours avant la prochaine période
  ovulation.setDate(lastStart.getDate() + (averageCycleLength || 28) - 14);
  return ovulation;
}

/**
 * Calcule les données du cycle (stats, prédictions, etc.)
 */
export function calculateCycleData(cycleData) {
  // Calculer la durée moyenne du cycle
  if (cycleData.periods.length >= 2) {
    const intervals = [];
    for (let i = 1; i < cycleData.periods.length; i++) {
      const prevStart = new Date(cycleData.periods[i - 1].startDate);
      const currStart = new Date(cycleData.periods[i].startDate);
      const days = Math.floor((currStart - prevStart) / (1000 * 60 * 60 * 24));
      intervals.push(days);
    }
    
    const avgCycle = Math.round(intervals.reduce((a, b) => a + b, 0) / intervals.length);
    cycleData.settings.averageCycleLength = avgCycle;
  }

  // Calculer la durée moyenne des règles
  const periodLengths = cycleData.periods
    .filter(p => p.endDate)
    .map(p => {
      const start = new Date(p.startDate);
      const end = new Date(p.endDate);
      return Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
    });
  
  if (periodLengths.length > 0) {
    const avgPeriod = Math.round(periodLengths.reduce((a, b) => a + b, 0) / periodLengths.length);
    cycleData.settings.averagePeriodLength = avgPeriod;
  }

  // Mettre à jour la dernière date de période
  if (cycleData.periods.length > 0) {
    cycleData.settings.lastPeriodStart = cycleData.periods[cycleData.periods.length - 1].startDate;
  }

  return cycleData;
}

/**
 * Formate une date en français
 */
export function formatDate(date, options = {}) {
  const defaultOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  };
  
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', defaultOptions);
}

/**
 * Formate une date en format court
 */
export function formatShortDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

/**
 * Vérifie si deux dates sont le même jour
 */
export function isSameDay(date1, date2) {
  if (!date1 || !date2) return false;
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return d1.getDate() === d2.getDate() && 
         d1.getMonth() === d2.getMonth() && 
         d1.getFullYear() === d2.getFullYear();
}

/**
 * Génère une plage de dates pour un mois
 */
export function getMonthDates(year, month) {
  const dates = [];
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  
  for (let day = 1; day <= lastDay.getDate(); day++) {
    dates.push(new Date(year, month, day));
  }
  
  return dates;
}

/**
 * Obtient le nom du mois
 */
export function getMonthName(date) {
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
}

/**
 * Obtient les symptômes pour une date spécifique
 */
export function getSymptomsForDate(symptoms, date) {
  if (!date) return [];
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);
  
  return symptoms.filter(symptom => {
    const symptomDate = new Date(symptom.date);
    symptomDate.setHours(0, 0, 0, 0);
    return symptomDate.getTime() === targetDate.getTime();
  });
}

/**
 * Calcule les statistiques des symptômes
 */
export function calculateSymptomStats(symptoms, cycleData) {
  const stats = {
    total: symptoms.length,
    byType: {},
    bySeverity: {},
    mostCommon: [],
  };

  // Compter par type
  symptoms.forEach(symptom => {
    stats.byType[symptom.type] = (stats.byType[symptom.type] || 0) + 1;
    stats.bySeverity[symptom.severity] = (stats.bySeverity[symptom.severity] || 0) + 1;
  });

  // Trouver les symptômes les plus courants
  stats.mostCommon = Object.entries(stats.byType)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([type, count]) => ({ type, count }));

  return stats;
}

/**
 * Calcule le jour du cycle (1 = premier jour des règles)
 */
export function getCycleDay(cycleData) {
  const lastPeriod = cycleData.periods.length > 0 
    ? cycleData.periods[cycleData.periods.length - 1] 
    : null;
  
  if (!lastPeriod) return null;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const startDate = new Date(lastPeriod.startDate);
  startDate.setHours(0, 0, 0, 0);
  
  const days = Math.floor((today - startDate) / (1000 * 60 * 60 * 24)) + 1;
  return days;
}
