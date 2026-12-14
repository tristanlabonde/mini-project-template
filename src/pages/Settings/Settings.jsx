import React, { useState, useEffect } from 'react';
import { useCycle } from '../../context/CycleContext';
import { useTheme } from '../../context/ThemeContext';
import { DEFAULT_SETTINGS } from '../../constants/cycle.js';
import { formatDate, toLocalISODate } from '../../utils/dates.js';
import Icon from '../../components/Icon/Icon';
import { periodsToCsv, symptomsToCsv, downloadCsv } from '../../utils/csv.js';
import {
  requestNotificationPermission,
  sendTestNotification,
  getPermissionLabel,
  isNativePlatform,
} from '../../utils/notifications.js';
import './Settings.css';

const SECTIONS = [
  { id: 'profile', label: 'Profil', icon: 'home' },
  { id: 'cycle', label: 'Cycle', icon: 'calendar' },
  { id: 'notifications', label: 'Notifications', icon: 'bell' },
  { id: 'appearance', label: 'Apparence', icon: 'sparkles' },
  { id: 'data', label: 'Données', icon: 'download' },
  { id: 'about', label: 'À propos', icon: 'info' },
];

function Settings() {
  const { cycleData, updateData, updateSettings, resetData } = useCycle();
  const theme = useTheme();
  const [activeSection, setActiveSection] = useState('profile');
  const [permissionLabel, setPermissionLabel] = useState('…');

  // Charger l'état de la permission de notification à l'ouverture des réglages
  useEffect(() => {
    getPermissionLabel().then(setPermissionLabel);
  }, [activeSection]);
  
  // Synchroniser le darkMode du CycleContext avec le ThemeContext
  useEffect(() => {
    if (cycleData.settings.darkMode !== theme.isDark) {
      updateSettings({ darkMode: theme.isDark });
    }
  }, [theme.isDark, cycleData.settings.darkMode, updateSettings]);

  const notificationDetails = {
    ...DEFAULT_SETTINGS.notificationDetails,
    ...(cycleData.settings.notificationDetails || {}),
  };

  const updateNotificationDetails = (updates) => {
    updateSettings({
      notificationDetails: { ...notificationDetails, ...updates },
    });
  };

  // Activer les notifications : demande la permission (navigateur ou Android)
  const handleToggleNotifications = async (e) => {
    const enabled = e.target.checked;
    updateSettings({ notificationsEnabled: enabled });
    if (enabled) {
      const granted = await requestNotificationPermission();
      setPermissionLabel(granted ? 'accordée' : 'refusée');
      if (!granted) {
        alert('Permission refusée : activez les notifications dans les réglages du système.');
      }
    }
  };

  // Envoie une notification de test (web ou native Android)
  const testNotification = async () => {
    const ok = await sendTestNotification();
    if (!ok) {
      alert("Impossible d'envoyer la notification : permission refusée ou non supportée.");
    }
  };

  const handleResetData = () => {
    if (
      window.confirm(
        'Êtes-vous sûre de vouloir réinitialiser toutes vos données ? Cette action ne peut pas être annulée.'
      )
    ) {
      resetData();
      alert('Toutes vos données ont été réinitialisées.');
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(cycleData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mycycle-export-${toLocalISODate(new Date())}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importData = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        updateData(importedData);
        alert('Données importées avec succès !');
      } catch (error) {
        alert("Erreur lors de l'importation des données : fichier invalide");
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const getDataSize = () => (JSON.stringify(cycleData).length / 1024).toFixed(2);

  return (
    <div className="settings-page">
      <header className="settings-header">
        <h1>Paramètres</h1>
      </header>

      <div className="settings-content">
        <aside className="settings-sidebar">
          <nav className="settings-nav">
            {SECTIONS.map((section) => (
              <button
                key={section.id}
                className={activeSection === section.id ? 'active' : ''}
                onClick={() => setActiveSection(section.id)}
              >
                <Icon name={section.icon} size={16} className="inline-icon" />
                {section.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="settings-main">
          {activeSection === 'profile' && (
            <div className="settings-section">
              <h2>Profil</h2>
              <div className="profile-card">
                <div className="profile-avatar">
                  <Icon name="heart" size={30} />
                </div>
                <div className="profile-info">
                  <h3>Utilisateur MyCycle</h3>
                  <p>mycycle@email.com</p>
                </div>
              </div>
              <div className="profile-stats">
                <div className="stat-item">
                  <span className="stat-value">{cycleData.periods.length}</span>
                  <span className="stat-label">Périodes enregistrées</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{cycleData.symptoms.length}</span>
                  <span className="stat-label">Symptômes enregistrés</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">
                    {cycleData.settings.averageCycleLength || DEFAULT_SETTINGS.averageCycleLength}{' '}
                    jours
                  </span>
                  <span className="stat-label">Cycle moyen</span>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'cycle' && (
            <div className="settings-section">
              <h2>Paramètres du cycle</h2>
              <div className="settings-form">
                <div className="form-group">
                  <label>Durée moyenne du cycle (en jours)</label>
                  <input
                    type="number"
                    value={cycleData.settings.averageCycleLength}
                    onChange={(e) =>
                      updateSettings({
                        averageCycleLength: parseInt(e.target.value) || 28,
                      })
                    }
                    min="18"
                    max="45"
                  />
                  <p className="help-text">
                    La durée moyenne d'un cycle menstruel est de 28 jours
                  </p>
                </div>

                <div className="form-group">
                  <label>Durée moyenne des règles (en jours)</label>
                  <input
                    type="number"
                    value={cycleData.settings.averagePeriodLength}
                    onChange={(e) =>
                      updateSettings({
                        averagePeriodLength: parseInt(e.target.value) || 5,
                      })
                    }
                    min="1"
                    max="10"
                  />
                  <p className="help-text">
                    La durée moyenne des règles est de 3 à 7 jours
                  </p>
                </div>

                {cycleData.settings.lastPeriodStart && (
                  <div className="form-group">
                    <label>Dernière période enregistrée</label>
                    <p className="read-only-value">
                      {formatDate(cycleData.settings.lastPeriodStart, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'notifications' && (
            <div className="settings-section">
              <h2>Notifications</h2>
              <div className="settings-form">
                <div className="form-group toggle">
                  <label>Activer les notifications</label>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={cycleData.settings.notificationsEnabled}
                      onChange={handleToggleNotifications}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                {cycleData.settings.notificationsEnabled && (
                  <>
                    <div className="notification-options">
                      <div className="form-group toggle">
                        <label>Notification de début de règles</label>
                        <label className="switch">
                          <input
                            type="checkbox"
                            checked={notificationDetails.periodReminder}
                            onChange={(e) =>
                              updateNotificationDetails({ periodReminder: e.target.checked })
                            }
                          />
                          <span className="slider"></span>
                        </label>
                      </div>

                      <div className="form-group toggle">
                        <label>Notification d'ovulation</label>
                        <label className="switch">
                          <input
                            type="checkbox"
                            checked={notificationDetails.ovulationReminder}
                            onChange={(e) =>
                              updateNotificationDetails({ ovulationReminder: e.target.checked })
                            }
                          />
                          <span className="slider"></span>
                        </label>
                      </div>

                      <div className="form-group toggle">
                        <label>Notification de fin de cycle</label>
                        <label className="switch">
                          <input
                            type="checkbox"
                            checked={notificationDetails.cycleEndReminder}
                            onChange={(e) =>
                              updateNotificationDetails({ cycleEndReminder: e.target.checked })
                            }
                          />
                          <span className="slider"></span>
                        </label>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Heure des notifications</label>
                      <select
                        value={notificationDetails.hour}
                        onChange={(e) => updateNotificationDetails({ hour: e.target.value })}
                      >
                        {['08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '16:00', '18:00', '20:00'].map(
                          (hour) => (
                            <option key={hour} value={hour}>
                              {hour}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div className="form-group">
                      <button className="data-action-button" onClick={testNotification}>
                        <Icon name="bell" size={16} className="inline-icon" /> Tester la notification
                      </button>
                    </div>

                    <p className="note">
                      Permission de notification : {permissionLabel}
                      {isNativePlatform() ? ' (Android)' : ' (navigateur)'}
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          {activeSection === 'appearance' && (
            <div className="settings-section">
              <h2>Apparence</h2>
              <div className="settings-form">
                <div className="form-group toggle">
                  <label>Mode sombre</label>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={theme.isDark}
                      onChange={(e) => theme.toggleTheme()}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="form-group">
                  <label>Couleur principale</label>
                  <div className="color-options">
                    {theme.colors.map((color) => (
                      <label key={color.id} className="color-option" title={color.label}>
                        <input
                          type="radio"
                          name="primaryColor"
                          value={color.value}
                          checked={theme.primaryColor === color.value}
                          onChange={() => theme.setPrimaryColor(color.value)}
                        />
                        <span style={{ backgroundColor: color.value }}></span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Taille de la police</label>
                  <select
                    value={theme.fontSize}
                    onChange={(e) => theme.setFontSize(e.target.value)}
                  >
                    {theme.fontSizes.map((size) => (
                      <option key={size.id} value={size.id}>
                        {size.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'data' && (
            <div className="settings-section">
              <h2>Gestion des données</h2>
              <div className="data-info">
                <p>Vos données sont stockées localement dans votre navigateur.</p>
                <p>Taille des données : {getDataSize()} Ko</p>
              </div>

              <div className="data-actions">
                <button className="data-action-button" onClick={exportData}>
                  <Icon name="download" size={16} className="inline-icon" /> Exporter les données (JSON)
                </button>
                <button
                  className="data-action-button"
                  onClick={() => {
                    downloadCsv(
                      `mycycle-periodes-${toLocalISODate(new Date())}.csv`,
                      periodsToCsv(cycleData.periods)
                    );
                    downloadCsv(
                      `mycycle-symptomes-${toLocalISODate(new Date())}.csv`,
                      symptomsToCsv(cycleData.symptoms)
                    );
                  }}
                >
                  <Icon name="bar-chart" size={16} className="inline-icon" /> Exporter en CSV (périodes + symptômes)
                </button>
                <label className="data-action-button import">
                  <Icon name="download" size={16} className="inline-icon" /> Importer les données
                  <input
                    type="file"
                    accept=".json"
                    onChange={importData}
                    style={{ display: 'none' }}
                  />
                </label>
                <button className="data-action-button reset" onClick={handleResetData}>
                  <Icon name="trash" size={16} className="inline-icon" /> Réinitialiser les données
                </button>
              </div>

              <div className="data-warning">
                <p>
                  <Icon name="alert-triangle" size={15} className="inline-icon" /> Attention : La réinitialisation des données supprimera toutes vos
                  périodes et symptômes enregistrés de manière permanente.
                </p>
              </div>
            </div>
          )}

          {activeSection === 'about' && (
            <div className="settings-section">
              <h2>À propos de MyCycle</h2>
              <div className="about-content">
                <div className="app-icon"><Icon name="flower" size={40} /></div>
                <h3>MyCycle</h3>
                <p>Version 1.0.0</p>
                <p>
                  Une application de suivi des menstruations inspirée de Flo, conçue pour
                  vous aider à mieux comprendre votre cycle.
                </p>

                <div className="features-list">
                  <h4>Fonctionnalités</h4>
                  <ul>
                    <li>Suivi des périodes menstruelles</li>
                    <li>Journal des symptômes</li>
                    <li>Prédictions des prochaines règles et de l'ovulation</li>
                    <li>Statistiques et insights personnalisés</li>
                    <li>Calendrier interactif</li>
                    <li>Notifications personnalisables</li>
                  </ul>
                </div>

                <div className="credits">
                  <p>Développé avec <Icon name="heart" size={13} className="inline-icon" /> pour vous aider à prendre soin de votre santé</p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Settings;
