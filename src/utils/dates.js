// ============================================================
// Utilitaires de manipulation des dates (fuseau horaire local)
// ============================================================

/** Remet une date à minuit heure locale. */
export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Nombre de jours entiers entre deux dates (b - a), à minuit près. */
export function daysBetween(a, b) {
  return Math.floor((startOfDay(b) - startOfDay(a)) / (1000 * 60 * 60 * 24));
}

/** Formate une date en français.
 * Exemples:
 *   formatDate(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) => "lundi 3 novembre 2025"
 *   formatDate(date, { month: 'short', day: 'numeric' }) => "03 nov."
 *   formatDate(date) => utilise le format par défaut du navigateur
 */
export function formatDate(date, options = {}) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('fr-FR', options);
}

/** Formate une date en format court (ex: "3 nov."). */
export function formatShortDate(date) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
  });
}

/** Vrai si les deux dates tombent le même jour (heure locale). */
export function isSameDay(date1, date2) {
  if (!date1 || !date2) return false;
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return (
    d1.getDate() === d2.getDate() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getFullYear() === d2.getFullYear()
  );
}

/**
 * Convertit une date en chaîne 'YYYY-MM-DD' en heure LOCALE.
 * (Ne pas utiliser toISOString() qui est en UTC et peut décaler d'un jour.)
 */
export function toLocalISODate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Génère la liste des jours d'un mois donné (0-indexed). */
export function getMonthDates(year, month) {
  const dates = [];
  const lastDay = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= lastDay; day++) {
    dates.push(new Date(year, month, day));
  }
  return dates;
}

/** Nom du mois + année en français (ex: "novembre 2025"). */
export function getMonthName(date) {
  return new Date(date).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  });
}
