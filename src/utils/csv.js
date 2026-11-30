// ============================================================
// Export CSV des données (périodes, symptômes).
// Pur et testable : la conversion renvoie une string, le
// téléchargement navigateur est géré par l'appelant.
// ============================================================

import { FLOW_LABELS, SYMPTOM_BY_ID, SEVERITY_LABELS } from '../constants/cycle.js';

/** Échappe une valeur CSV (guillemets, virgules, retours à la ligne). */
export function csvCell(value) {
  const s = value === null || value === undefined ? '' : String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Construit un CSV à partir d'un en-tête et de lignes (tableaux de valeurs). */
export function toCsv(headers, rows) {
  const lines = [headers.map(csvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(csvCell).join(','));
  }
  // BOM UTF-8 pour qu'Excel ouvre le fichier avec les accents corrects
  return '﻿' + lines.join('\r\n') + '\r\n';
}

/** CSV des périodes enregistrées. */
export function periodsToCsv(periods) {
  return toCsv(
    ['id', 'date_debut', 'date_fin', 'duree_jours', 'flux'],
    [...periods]
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
      .map((p) => {
        const duration = p.endDate
          ? Math.round((new Date(p.endDate) - new Date(p.startDate)) / 86400000) + 1
          : 1;
        return [p.id, p.startDate, p.endDate || '', duration, FLOW_LABELS[p.flowLevel] || p.flowLevel];
      })
  );
}

/** CSV des symptômes enregistrés. */
export function symptomsToCsv(symptoms) {
  return toCsv(
    ['id', 'date', 'symptome', 'categorie', 'intensite', 'notes'],
    [...symptoms]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((s) => [
        s.id,
        s.date,
        SYMPTOM_BY_ID[s.type]?.name || s.type,
        SYMPTOM_BY_ID[s.type]?.category || 'other',
        SEVERITY_LABELS[s.severity] || s.severity,
        s.notes || '',
      ])
  );
}

/** Déclenche le téléchargement d'un fichier CSV dans le navigateur. */
export function downloadCsv(filename, content) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
