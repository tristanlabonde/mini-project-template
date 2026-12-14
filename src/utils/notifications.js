// ============================================================
// Notifications : API web (navigateur) ou natives (Android via
// Capacitor LocalNotifications). La planification de rappels
// n'est fiable qu'en natif (la Notification API web ne sait pas
// planifier) — en web on se contente de la notification de test.
// ============================================================

import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

export function isNativePlatform() {
  return Capacitor.isNativePlatform();
}

/** Demande la permission de notifier. Retourne true si accordée. */
export async function requestNotificationPermission() {
  if (isNativePlatform()) {
    const res = await LocalNotifications.requestPermissions();
    return res.display === 'granted';
  }
  if (typeof Notification !== 'undefined') {
    return (await Notification.requestPermission()) === 'granted';
  }
  return false;
}

/** Libellé de la permission actuelle (pour l'affichage dans les réglages). */
export async function getPermissionLabel() {
  if (isNativePlatform()) {
    const res = await LocalNotifications.checkPermissions();
    return res.display === 'granted' ? 'accordée' : res.display === 'denied' ? 'refusée' : 'non demandée';
  }
  if (typeof Notification !== 'undefined') return Notification.permission;
  return 'non supportée';
}

/** Envoie une notification de test immédiate (web ou natif). */
export async function sendTestNotification() {
  const title = 'MyCycle';
  const body = 'Ceci est une notification de test — tout fonctionne !';
  if (isNativePlatform()) {
    await LocalNotifications.schedule({
      notifications: [
        {
          id: 1,
          title,
          body,
          schedule: { at: new Date(Date.now() + 2000) },
        },
      ],
    });
    return true;
  }
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/vite.svg' });
    return true;
  }
  return false;
}

/** Convertit une date + 'HH:MM' en objet Date. */
function atDateHour(date, hour) {
  const [h, m] = String(hour || '09:00').split(':').map(Number);
  const d = new Date(date);
  d.setHours(h || 9, m || 0, 0, 0);
  return d;
}

/** id numérique stable dérivé d'une date (pour remplacer un rappel existant). */
function reminderId(date) {
  return parseInt(
    `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`,
    10
  );
}

/**
 * Planifie un rappel natif (Android uniquement).
 * `when` : Date à laquelle notifier. Retourne true si planifié.
 */
export async function scheduleReminder({ title, body, when }) {
  if (!isNativePlatform()) return false;
  if (!(when instanceof Date) || when.getTime() <= Date.now()) return false;
  await LocalNotifications.schedule({
    notifications: [
      {
        id: reminderId(when),
        title,
        body,
        schedule: { at: when },
      },
    ],
  });
  return true;
}

/** Annule tous les rappels planifiés (natif uniquement). */
export async function cancelAllReminders() {
  if (!isNativePlatform()) return;
  const pending = await LocalNotifications.getPending();
  if (pending.notifications.length > 0) {
    await LocalNotifications.cancel({
      notifications: pending.notifications.map((n) => ({ id: n.id })),
    });
  }
}

/**
 * (Re)planifie les rappels de cycle à partir des prédictions :
 * - veille des prochaines règles (si periodReminder)
 * - jour de l'ovulation prévue (si ovulationReminder)
 * Les rappels passés ou dans moins d'1h sont ignorés.
 */
export async function scheduleCycleReminders(predictions, details) {
  if (!isNativePlatform() || !predictions) return;
  await cancelAllReminders();
  const hour = details?.hour || '09:00';
  const oneDay = 24 * 60 * 60 * 1000;

  if (details?.periodReminder && predictions.nextPeriod) {
    const veille = new Date(predictions.nextPeriod.getTime() - oneDay);
    await scheduleReminder({
      title: 'MyCycle — règles prévues',
      body: 'Vos règles sont prévues demain selon vos prédictions.',
      when: atDateHour(veille, hour),
    });
  }
  if (details?.ovulationReminder && predictions.ovulation) {
    await scheduleReminder({
      title: 'MyCycle — ovulation prévue',
      body: "Aujourd'hui c'est l'ovulation prévue — période fertile !",
      when: atDateHour(predictions.ovulation, hour),
    });
  }
}
