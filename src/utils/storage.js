// ============================================================
// Modèle de données partagé entre l'app web (localStorage)
// et la CLI (fichier JSON). Module 100 % pur : aucune dépendance
// React, aucun I/O — importable aussi bien par Vite que par Node.
// ============================================================

import { DEFAULT_SETTINGS } from '../constants/cycle.js';

/** Données vierges de l'application. */
export const EMPTY_DATA = {
  periods: [],
  symptoms: [],
  settings: { ...DEFAULT_SETTINGS },
};

/**
 * Normalise des données relues depuis un stockage (localStorage ou fichier) :
 * - structure complète même si des champs manquent
 * - les anciennes versions stockaient sévérité/flux en majuscules
 *   (ex: 'MEDIUM') → remis en minuscules ('medium')
 */
export function normalizeData(data) {
  if (!data || typeof data !== 'object') return structuredClone(EMPTY_DATA);
  return {
    periods: (Array.isArray(data.periods) ? data.periods : []).map((p) => ({
      ...p,
      flowLevel: String(p.flowLevel || 'medium').toLowerCase(),
    })),
    symptoms: (Array.isArray(data.symptoms) ? data.symptoms : []).map((s) => ({
      ...s,
      severity: String(s.severity || 'medium').toLowerCase(),
    })),
    settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) },
  };
}

/** Crée une période prête à être stockée (id + createdAt). */
export function createPeriod({ startDate, endDate = null, flowLevel = 'medium' }) {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    startDate,
    endDate,
    flowLevel: String(flowLevel).toLowerCase(),
    createdAt: new Date().toISOString(),
  };
}

/** Crée un symptôme prêt à être stocké (id + createdAt). */
export function createSymptom({ date, type, severity = 'medium', notes = '' }) {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    date,
    type,
    severity: String(severity).toLowerCase(),
    notes,
    createdAt: new Date().toISOString(),
  };
}

/** Trie les périodes par date de début croissante. */
export function sortPeriods(periods) {
  return [...periods].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
}

/** Trie les symptômes par date décroissante (plus récent d'abord). */
export function sortSymptoms(symptoms) {
  return [...symptoms].sort((a, b) => new Date(b.date) - new Date(a.date));
}
