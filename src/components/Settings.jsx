import React, { useState } from 'react';
import { formatDate } from '../utils/cycleUtils';
import '../styles/Settings.css';

function Settings({ cycleData, saveCycleData }) {
  const [activeSection, setActiveSection] = useState('profile');

  const handleSettingsUpdate = (updates) => {
    saveCycleData(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...updates,
      },
    }));
  };

  const handleResetData = () => {
    if (window.confirm('Êtes-vous sûre de vouloir réinitialiser toutes vos données ? Cette action ne peut pas être annulée.')) {
      saveCycleData({
        periods: [],
        symptoms: [],
        settings: {
          averageCycleLength: 28,
          averagePeriodLength: 5,
          lastPeriodStart: null,
          notificationsEnabled: true,
          darkMode: false,
        },
      });
      alert('Toutes vos données ont été réinitialisées.');
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(cycleData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mycycle-export-${formatDate(new Date(), { year: 'numeric', month: 'numeric', day: 'numeric' })}.json`;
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
        saveCycleData(importedData);
        alert('Données importées avec succès !');
      } catch (error) {
        alert('Erreur lors de l\'importation des données : fichier invalide');
      }
    };
    reader.readAsText(file);
  };

  const getDataSize = () => {
    const dataStr = JSON.stringify(cycleData);
    return (dataStr.length / 1024).toFixed(2); // en Ko
  };

  return (
    <div className="settings-page">
      <header className="settings-header">
        <h1>Paramètres</h1>
      </header>

      <div className="settings-content">
        <aside className="settings-sidebar">
          <nav className="settings-nav">
            <button 
              className={activeSection === 'profile' ? 'active' : ''}
              onClick={() => setActiveSection('profile')}
            >
              👤 Profil
            </button>
            <button 
              className={activeSection === 'cycle' ? 'active' : ''}
              onClick={() => setActiveSection('cycle')}
            >
              📅 Cycle
            </button>
            <button 
              className={activeSection === 'notifications' ? 'active' : ''}
              onClick={() => setActiveSection('notifications')}
            >
              🔔 Notifications
            </button>
            <button 
              className={activeSection === 'appearance' ? 'active' : ''}
              onClick={() => setActiveSection('appearance')}
            >
              🎨 Apparence
            </button>
            <button 
              className={activeSection === 'data' ? 'active' : ''}
              onClick={() => setActiveSection('data')}
            >
              💾 Données
            </button>
            <button 
              className={activeSection === 'about' ? 'active' : ''}
              onClick={() => setActiveSection('about')}
            >
              ℹ️ À propos
            </button>
          </nav>
        </aside>

        <main className="settings-main">
          {activeSection === 'profile' && (
            <div className="settings-section">
              <h2>Profil</h2>
              <div className="profile-card">
                <div className="profile-avatar">
                  <span>👩</span>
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
                    {cycleData.settings.averageCycleLength || 28} jours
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
                    value={cycleData.settings.averageCycleLength || 28}
                    onChange={(e) => handleSettingsUpdate({ averageCycleLength: parseInt(e.target.value) || 28 })}
                    min="18"
                    max="45"
                  />
                  <p className="help-text">La durée moyenne d'un cycle menstruel est de 28 jours</p>
                </div>

                <div className="form-group">
                  <label>Durée moyenne des règles (en jours)</label>
                  <input
                    type="number"
                    value={cycleData.settings.averagePeriodLength || 5}
                    onChange={(e) => handleSettingsUpdate({ averagePeriodLength: parseInt(e.target.value) || 5 })}
                    min="1"
                    max="10"
                  />
                  <p className="help-text">La durée moyenne des règles est de 3 à 7 jours</p>
                </div>

                {cycleData.settings.lastPeriodStart && (
                  <div className="form-group">
                    <label>Dernière période enregistrée</label>
                    <p className="read-only-value">
                      {formatDate(cycleData.settings.lastPeriodStart, { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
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
                      checked={cycleData.settings.notificationsEnabled || false}
                      onChange={(e) => handleSettingsUpdate({ notificationsEnabled: e.target.checked })}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="notification-options">
                  <div className="form-group toggle">
                    <label>Notification de début de règles</label>
                    <label className="switch">
                      <input type="checkbox" defaultChecked />
                      <span className="slider"></span>
                    </label>
                  </div>

                  <div className="form-group toggle">
                    <label>Notification d'ovulation</label>
                    <label className="switch">
                      <input type="checkbox" defaultChecked />
                      <span className="slider"></span>
                    </label>
                  </div>

                  <div className="form-group toggle">
                    <label>Notification de fin de cycle</label>
                    <label className="switch">
                      <input type="checkbox" defaultChecked />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label>Heure des notifications</label>
                  <select defaultValue="09:00">
                    <option value="08:00">08:00</option>
                    <option value="09:00">09:00</option>
                    <option value="10:00">10:00</option>
                    <option value="11:00">11:00</option>
                    <option value="12:00">12:00</option>
                    <option value="14:00">14:00</option>
                    <option value="16:00">16:00</option>
                    <option value="18:00">18:00</option>
                    <option value="20:00">20:00</option>
                  </select>
                </div>

                <p className="note">
                  Note : les notifications fonctionnent mieux lorsque l'application est ouverte en arrière-plan.
                </p>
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
                      checked={cycleData.settings.darkMode || false}
                      onChange={(e) => handleSettingsUpdate({ darkMode: e.target.checked })}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="form-group">
                  <label>Couleur principale</label>
                  <div className="color-options">
                    <label className="color-option">
                      <input type="radio" name="primaryColor" value="pink" defaultChecked />
                      <span style={{ backgroundColor: '#ff6b9d' }}></span>
                    </label>
                    <label className="color-option">
                      <input type="radio" name="primaryColor" value="purple" />
                      <span style={{ backgroundColor: '#9b59b6' }}></span>
                    </label>
                    <label className="color-option">
                      <input type="radio" name="primaryColor" value="blue" />
                      <span style={{ backgroundColor: '#3498db' }}></span>
                    </label>
                    <label className="color-option">
                      <input type="radio" name="primaryColor" value="teal" />
                      <span style={{ backgroundColor: '#2ecc71' }}></span>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label>Taille de la police</label>
                  <select defaultValue="normal">
                    <option value="small">Petite</option>
                    <option value="normal">Normale</option>
                    <option value="large">Grande</option>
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
                  📥 Exporter les données
                </button>
                <label className="data-action-button import">
                  📤 Importer les données
                  <input 
                    type="file" 
                    accept=".json" 
                    onChange={importData}
                    style={{ display: 'none' }}
                  />
                </label>
                <button className="data-action-button reset" onClick={handleResetData}>
                  🗑️ Réinitialiser les données
                </button>
              </div>

              <div className="data-warning">
                <p>⚠️ Attention : La réinitialisation des données supprimera toutes vos périodes et symptômes enregistrés de manière permanente.</p>
              </div>
            </div>
          )}

          {activeSection === 'about' && (
            <div className="settings-section">
              <h2>À propos de MyCycle</h2>
              <div className="about-content">
                <div className="app-icon">🌸</div>
                <h3>MyCycle</h3>
                <p>Version 1.0.0</p>
                <p>Une application de suivi des menstruations inspirée de Flo, conçue pour vous aider à mieux comprendre votre cycle.</p>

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
                  <p>Développé avec ❤️ pour vous aider à prendre soin de votre santé</p>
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
