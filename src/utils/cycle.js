// ============================================================
// Logique métier du cycle menstruel — source de vérité unique.
// Toutes les fonctions sont pures (aucune mutation d'argument).
// ============================================================

import { CYCLE_PHASES } from '../constants/cycle.js';
import { startOfDay, daysBetween } from './dates.js';

// ------------------------------------------------------------
// Périodes
// ------------------------------------------------------------

/** Vrai si `date` tombe dans une période enregistrée (début inclus, fin incluse). */
export function isPeriodDay(periods, date) {
  const target = startOfDay(date);
  return periods.some((period) => {
    const start = startOfDay(period.startDate);
    const end = period.endDate ? startOfDay(period.endDate) : start;
    return target >= start && target <= end;
  });
}

/**
 * Vrai si l'intervalle [startDate, endDate||startDate] chevauche au moins une
 * période existante. `excludeId` permet d'ignorer une période (mode édition).
 * Utilisé pour INTERDIRE l'ajout de règles sur un jour déjà couvert — sinon
 * les périodes se cumulent et faussent le calcul des prochaines règles.
 */
export function periodsOverlap(periods, startDate, endDate = null, excludeId = null) {
  const start = startOfDay(startDate);
  const end = startOfDay(endDate || startDate);
  return periods.some((period) => {
    if (excludeId && period.id === excludeId) return false;
    const ps = startOfDay(period.startDate);
    const pe = period.endDate ? startOfDay(period.endDate) : ps;
    return start <= pe && end >= ps;
  });
}

/** Périodes couvrant `date` (généralement 0 ou 1). */
export function getPeriodsForDate(periods, date) {
  const target = startOfDay(date);
  return periods.filter((period) => {
    const start = startOfDay(period.startDate);
    const end = period.endDate ? startOfDay(period.endDate) : start;
    return target >= start && target <= end;
  });
}

/** Dernière période commençant à `date` ou avant. */
export function getLastPeriodBefore(periods, date) {
  const target = startOfDay(date);
  return (
    periods
      .filter((p) => startOfDay(p.startDate) <= target)
      .sort((a, b) => startOfDay(b.startDate) - startOfDay(a.startDate))[0] ||
    null
  );
}

/** Durée d'une période en jours (fin incluse). */
export function getPeriodLength(period) {
  if (!period.endDate) return 1;
  return daysBetween(period.startDate, period.endDate) + 1;
}

// ------------------------------------------------------------
// Phases du cycle
// ------------------------------------------------------------

/**
 * Phase du cycle pour un jour de cycle donné (0 = premier jour des règles).
 * Utilisée pour la répartition des phases dans les statistiques.
 */
export function getPhaseForCycleDay(dayIndex, cycleLength = 28, periodLength = 5) {
  const ovulationDay = Math.min(14, cycleLength - 14);
  const lutealEnd = cycleLength - 3;

  if (dayIndex < periodLength) return CYCLE_PHASES.MENSTRUATION;
  if (dayIndex <= ovulationDay) return CYCLE_PHASES.FOLLICULAR;
  if (dayIndex === ovulationDay + 1) return CYCLE_PHASES.OVULATION;
  if (dayIndex <= lutealEnd) return CYCLE_PHASES.LUTEAL;
  return CYCLE_PHASES.PREMENSTRUAL;
}

/**
 * Phase du cycle à une date donnée, d'après les périodes enregistrées
 * et les réglages (durées moyennes).
 */
export function getPhaseForDate(cycleData, date) {
  if (isPeriodDay(cycleData.periods, date)) {
    return CYCLE_PHASES.MENSTRUATION;
  }

  const lastPeriod = getLastPeriodBefore(cycleData.periods, date);
  if (!lastPeriod) return CYCLE_PHASES.FOLLICULAR;

  const daysSince = daysBetween(lastPeriod.startDate, date);
  const cycleLength = getEffectiveCycleLength(cycleData);
  const periodLength = getEffectivePeriodLength(cycleData);

  return getPhaseForCycleDay(daysSince, cycleLength, periodLength);
}

/** Phase du cycle aujourd'hui. */
export function getCurrentCyclePhase(cycleData) {
  return getPhaseForDate(cycleData, new Date());
}

/** Jour du cycle aujourd'hui (1 = premier jour des règles), ou null. */
export function getCycleDay(cycleData, date = new Date()) {
  const lastPeriod = getLastPeriodBefore(cycleData.periods, date);
  if (!lastPeriod) return null;
  return daysBetween(lastPeriod.startDate, date) + 1;
}

// ------------------------------------------------------------
// Prédictions
// ------------------------------------------------------------

/** Prochaine période prévue après `lastPeriodStart`. */
export function predictNextPeriod(lastPeriodStart, cycleLength = 28) {
  if (!lastPeriodStart) return null;
  const next = startOfDay(lastPeriodStart);
  next.setDate(next.getDate() + cycleLength);
  return next;
}

/** Ovulation prévue (14 jours avant la prochaine période). */
export function predictOvulation(lastPeriodStart, cycleLength = 28) {
  if (!lastPeriodStart) return null;
  const ovulation = startOfDay(lastPeriodStart);
  ovulation.setDate(ovulation.getDate() + cycleLength - 14);
  return ovulation;
}

/** Fenêtre fertile : 5 jours avant l'ovulation jusqu'au lendemain. */
export function predictFertileWindow(lastPeriodStart, cycleLength = 28) {
  const ovulation = predictOvulation(lastPeriodStart, cycleLength);
  if (!ovulation) return null;
  const start = new Date(ovulation);
  start.setDate(start.getDate() - 5);
  const end = new Date(ovulation);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

/**
 * Toutes les prédictions pour le cycle en cours.
 * Retourne null si aucune période n'est enregistrée.
 */
export function getPredictions(cycleData) {
  const lastPeriod = getLastPeriodBefore(cycleData.periods, new Date());
  const lastStartDate = lastPeriod?.startDate || cycleData.settings.lastPeriodStart;
  if (!lastStartDate) return null;

  const cycleLength = getEffectiveCycleLength(cycleData);
  const fertileWindow = predictFertileWindow(lastStartDate, cycleLength);

  return {
    nextPeriod: predictNextPeriod(lastStartDate, cycleLength),
    ovulation: predictOvulation(lastStartDate, cycleLength),
    fertileWindow,
  };
}

// ------------------------------------------------------------
// Statistiques
// ------------------------------------------------------------

/** Durée de cycle à utiliser : moyenne mesurée si possible, sinon réglage manuel. */
export function getEffectiveCycleLength(cycleData) {
  const measured = calculateCycleStats(cycleData.periods).averageCycleLength;
  return measured ?? cycleData.settings.averageCycleLength ?? 28;
}

/** Durée des règles à utiliser : moyenne mesurée si possible, sinon réglage manuel. */
export function getEffectivePeriodLength(cycleData) {
  const measured = calculateCycleStats(cycleData.periods).averagePeriodLength;
  return measured ?? cycleData.settings.averagePeriodLength ?? 5;
}

/**
 * Statistiques des cycles déduites des périodes enregistrées.
 * Pure : ne modifie rien.
 */
export function calculateCycleStats(periods) {
  const sorted = [...periods].sort(
    (a, b) => new Date(a.startDate) - new Date(b.startDate)
  );

  const intervals = [];
  for (let i = 1; i < sorted.length; i++) {
    intervals.push(daysBetween(sorted[i - 1].startDate, sorted[i].startDate));
  }

  const periodLengths = sorted
    .filter((p) => p.endDate)
    .map(getPeriodLength);

  const averageCycleLength = intervals.length
    ? Math.round(intervals.reduce((a, b) => a + b, 0) / intervals.length)
    : null;

  const averagePeriodLength = periodLengths.length
    ? Math.round(periodLengths.reduce((a, b) => a + b, 0) / periodLengths.length)
    : null;

  let regularity = null;
  if (intervals.length > 1) {
    const maxDiff = Math.max(...intervals) - Math.min(...intervals);
    regularity =
      maxDiff > 7 ? 'Irrégulier' : maxDiff > 3 ? 'Légèrement irrégulier' : 'Régulier';
  } else if (intervals.length === 1) {
    regularity = 'Régulier';
  }

  const lastPeriod = sorted[sorted.length - 1] || null;
  const nextPeriod = lastPeriod
    ? predictNextPeriod(lastPeriod.startDate, averageCycleLength ?? 28)
    : null;

  return {
    averageCycleLength,
    averagePeriodLength,
    regularity,
    intervals,
    periodLengths,
    nextPeriod,
    lastPeriod,
  };
}

/** Statistiques des symptômes (total, par type, par sévérité, plus fréquents). */
export function calculateSymptomStats(symptoms) {
  const byType = {};
  const bySeverity = {};

  symptoms.forEach((symptom) => {
    byType[symptom.type] = (byType[symptom.type] || 0) + 1;
    bySeverity[symptom.severity] = (bySeverity[symptom.severity] || 0) + 1;
  });

  const mostCommon = Object.entries(byType)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([type, count]) => ({ type, count }));

  return { total: symptoms.length, byType, bySeverity, mostCommon };
}

/** Symptômes enregistrés à une date donnée. */
export function getSymptomsForDate(symptoms, date) {
  if (!date) return [];
  const target = startOfDay(date).getTime();
  return symptoms.filter(
    (s) => startOfDay(s.date).getTime() === target
  );
}
