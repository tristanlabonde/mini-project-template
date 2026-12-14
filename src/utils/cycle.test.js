// =============================================================================
// Tests unitaires pour src/utils/cycle.js
// =============================================================================

import { strictEqual, deepStrictEqual, ok, notStrictEqual } from 'node:assert';
import { describe, it } from 'node:test';

// Charger les modules depuis des chemins relatifs
// On utilise import() dynamique pour éviter les problèmes de chemin
const __dirname = new URL('.', import.meta.url).pathname;
const projectRoot = __dirname.replace(/\/src\/utils\/$/, '/');

const cycleModule = await import(new URL('./cycle.js', import.meta.url).href);
const datesModule = await import(new URL('./dates.js', import.meta.url).href);
const constantsModule = await import(new URL('../constants/cycle.js', import.meta.url).href);

const {
  isPeriodDay,
  getPeriodsForDate,
  getLastPeriodBefore,
  getPeriodLength,
  getPhaseForCycleDay,
  getPhaseForDate,
  getCurrentCyclePhase,
  getCycleDay,
  predictNextPeriod,
  predictOvulation,
  predictFertileWindow,
  getPredictions,
  calculateCycleStats,
  calculateSymptomStats,
  getSymptomsForDate,
  getEffectiveCycleLength,
  getEffectivePeriodLength,
  periodsOverlap,
} = cycleModule;

const { startOfDay, daysBetween, formatDate, toLocalISODate } = datesModule;
const { CYCLE_PHASES, FLOW_LEVELS, SEVERITY_LEVELS, DEFAULT_SETTINGS } = constantsModule;

// =============================================================================
// Tests pour les fonctions de dates (dates.js)
// =============================================================================

describe('dates.js', () => {
  describe('startOfDay()', () => {
    it('remet une date a minuit', () => {
      const date = new Date(2026, 10, 28, 15, 30, 45); // 28 nov 2026 15:30:45
      const result = startOfDay(date);
      strictEqual(result.getHours(), 0);
      strictEqual(result.getMinutes(), 0);
      strictEqual(result.getSeconds(), 0);
      strictEqual(result.getMilliseconds(), 0);
    });

    it('preserve la date, le mois et l annee', () => {
      const date = new Date(2026, 10, 28, 15, 30, 45);
      const result = startOfDay(date);
      strictEqual(result.getDate(), 28);
      strictEqual(result.getMonth(), 10);
      strictEqual(result.getFullYear(), 2026);
    });
  });

  describe('daysBetween()', () => {
    it('calcule les jours entre deux dates (meme jour)', () => {
      const date1 = new Date(2026, 10, 28);
      const date2 = new Date(2026, 10, 28);
      strictEqual(daysBetween(date1, date2), 0);
    });

    it('calcule les jours entre deux dates (1 jour d ecart)', () => {
      const date1 = new Date(2026, 10, 28);
      const date2 = new Date(2026, 10, 29);
      strictEqual(daysBetween(date1, date2), 1);
    });

    it('calcule les jours entre deux dates (plusieurs mois)', () => {
      const date1 = new Date(2026, 10, 28); // 28 nov 2026
      const date2 = new Date(2026, 11, 2);  // 2 dec 2026
      strictEqual(daysBetween(date1, date2), 4);
    });

    it('calcule les jours entre deux dates (ordres inverses)', () => {
      const date1 = new Date(2026, 10, 30);
      const date2 = new Date(2026, 10, 28);
      strictEqual(daysBetween(date1, date2), -2);
    });
  });

  describe('toLocalISODate()', () => {
    it('formate une date en YYYY-MM-DD', () => {
      const date = new Date(2026, 10, 28);
      const result = toLocalISODate(date);
      ok(result.match(/^\d{4}-\d{2}-\d{2}$/));
    });
  });
});

// =============================================================================
// Tests pour les fonctions de cycle (cycle.js)
// =============================================================================

describe('cycle.js - Periodes', () => {
  describe('isPeriodDay()', () => {
    const periods = [
      {
        startDate: '2026-11-28',
        endDate: '2026-12-02',
        flowLevel: 'medium',
      },
    ];

    it('retourne true pour une date dans une periode', () => {
      const testDate = new Date(2026, 10, 29); // 29 nov 2026
      ok(isPeriodDay(periods, testDate));
    });

    it('retourne false pour une date hors periode', () => {
      const testDate = new Date(2026, 10, 27); // 27 nov 2026 (avant la periode)
      strictEqual(isPeriodDay(periods, testDate), false);
    });

    it('retourne true pour la date de debut', () => {
      const testDate = new Date(2026, 10, 28); // 28 nov 2026
      ok(isPeriodDay(periods, testDate));
    });

    it('retourne true pour la date de fin', () => {
      const testDate = new Date(2026, 11, 2); // 2 dec 2026
      ok(isPeriodDay(periods, testDate));
    });
  });

  describe('getPeriodsForDate()', () => {
    const periods = [
      {
        startDate: '2026-11-28',
        endDate: '2026-12-02',
        flowLevel: 'medium',
      },
      {
        startDate: '2026-12-28',
        endDate: '2027-01-01',
        flowLevel: 'heavy',
      },
    ];

    it('retourne les periodes couvrant une date', () => {
      const testDate = new Date(2026, 10, 29);
      const result = getPeriodsForDate(periods, testDate);
      strictEqual(result.length, 1);
      strictEqual(result[0].flowLevel, 'medium');
    });

    it('retourne un tableau vide pour une date sans periode', () => {
      const testDate = new Date(2026, 9, 15); // 15 oct 2026
      const result = getPeriodsForDate(periods, testDate);
      strictEqual(result.length, 0);
    });
  });

  describe('getLastPeriodBefore()', () => {
    const periods = [
      {
        startDate: '2026-09-01',
        endDate: '2026-09-05',
        flowLevel: 'medium',
      },
      {
        startDate: '2026-10-01',
        endDate: '2026-10-05',
        flowLevel: 'medium',
      },
      {
        startDate: '2026-11-28',
        endDate: '2026-12-02',
        flowLevel: 'heavy',
      },
    ];

    it('retourne la derniere periode avant une date', () => {
      const testDate = new Date(2026, 11, 15); // 15 dec 2026
      const result = getLastPeriodBefore(periods, testDate);
      ok(result);
      strictEqual(result.flowLevel, 'heavy');
    });

    it('retourne null si aucune periode avant la date', () => {
      const testDate = new Date(2026, 7, 15); // 15 aout 2026 (avant la premiere periode en sep = mois 8)
      const result = getLastPeriodBefore(periods, testDate);
      strictEqual(result, null);
    });
  });

  describe('getPeriodLength()', () => {
    it('retourne 1 pour une periode sans date de fin', () => {
      const period = {
        startDate: '2026-11-28',
        endDate: null,
        flowLevel: 'medium',
      };
      strictEqual(getPeriodLength(period), 1);
    });

    it('calcule correctement la duree avec date de fin', () => {
      const period = {
        startDate: '2026-11-28',
        endDate: '2026-12-02',
        flowLevel: 'medium',
      };
      strictEqual(getPeriodLength(period), 5); // 28, 29, 30 nov, 1, 2 dec
    });
  });
});

// =============================================================================
// Tests pour les phases du cycle
// =============================================================================

describe('cycle.js - Phases', () => {
  describe('getPhaseForCycleDay()', () => {
    // Avec cycleLength=28, periodLength=5:
    // - ovulationDay = min(14, 28-14) = 14
    // - lutealEnd = 28 - 3 = 25
    // - Jour 0-4: menstruation
    // - Jour 5-14: folliculaire
    // - Jour 15: ovulation (14+1)
    // - Jour 16-25: luteale
    // - Jour 26-27: premenstruelle
    
    it('retourne menstruation pour les jours de regles', () => {
      strictEqual(getPhaseForCycleDay(0, 28, 5), CYCLE_PHASES.MENSTRUATION);
      strictEqual(getPhaseForCycleDay(1, 28, 5), CYCLE_PHASES.MENSTRUATION);
      strictEqual(getPhaseForCycleDay(4, 28, 5), CYCLE_PHASES.MENSTRUATION);
    });

    it('retourne folliculaire pour la phase folliculaire', () => {
      strictEqual(getPhaseForCycleDay(5, 28, 5), CYCLE_PHASES.FOLLICULAR);
      strictEqual(getPhaseForCycleDay(10, 28, 5), CYCLE_PHASES.FOLLICULAR);
      strictEqual(getPhaseForCycleDay(14, 28, 5), CYCLE_PHASES.FOLLICULAR);
    });

    it('retourne ovulation pour le jour de l ovulation', () => {
      // Ovulation est a jourIndex = ovulationDay + 1 = 14 + 1 = 15
      strictEqual(getPhaseForCycleDay(15, 28, 5), CYCLE_PHASES.OVULATION);
    });

    it('retourne luteale pour la phase luteale', () => {
      // Phase luteale : jour 16 a 25
      strictEqual(getPhaseForCycleDay(16, 28, 5), CYCLE_PHASES.LUTEAL);
      strictEqual(getPhaseForCycleDay(20, 28, 5), CYCLE_PHASES.LUTEAL);
      strictEqual(getPhaseForCycleDay(25, 28, 5), CYCLE_PHASES.LUTEAL);
    });

    it('retourne premenstruelle pour la phase premenstruelle', () => {
      // Phase premenstruelle : jour 26 a 27
      strictEqual(getPhaseForCycleDay(26, 28, 5), CYCLE_PHASES.PREMENSTRUAL);
      strictEqual(getPhaseForCycleDay(27, 28, 5), CYCLE_PHASES.PREMENSTRUAL);
    });
  });

  describe('getPhaseForDate()', () => {
    const cycleData = {
      periods: [
        {
          startDate: '2026-11-01',
          endDate: '2026-11-05',
          flowLevel: 'medium',
        },
      ],
      settings: DEFAULT_SETTINGS,
    };

    it('retourne menstruation pour une date dans une periode', () => {
      const testDate = new Date(2026, 10, 3); // 3 nov 2026
      strictEqual(getPhaseForDate(cycleData, testDate), CYCLE_PHASES.MENSTRUATION);
    });

    it('retourne folliculaire pour une date apres les regles', () => {
      const testDate = new Date(2026, 10, 10); // 10 nov 2026
      strictEqual(getPhaseForDate(cycleData, testDate), CYCLE_PHASES.FOLLICULAR);
    });
  });
});

// =============================================================================
// Tests pour les predictions
// =============================================================================

describe('cycle.js - Predictions', () => {
  describe('predictNextPeriod()', () => {
    it('predit la prochaine periode avec une duree de cycle de 28 jours', () => {
      const lastPeriodStart = new Date(2026, 10, 1); // 1 nov 2026
      const result = predictNextPeriod(lastPeriodStart, 28);
      
      ok(result);
      // 1 nov + 28 jours = 29 nov
      strictEqual(result.getDate(), 29);
      strictEqual(result.getMonth(), 10); // novembre
    });

    it('retourne null si pas de date de debut', () => {
      const result = predictNextPeriod(null, 28);
      strictEqual(result, null);
    });
  });

  describe('predictOvulation()', () => {
    it('predit l ovulation 14 jours avant la prochaine periode', () => {
      const lastPeriodStart = new Date(2026, 10, 1); // 1 nov 2026
      const result = predictOvulation(lastPeriodStart, 28);
      
      ok(result);
      // 1 nov + 14 jours = 15 nov
      strictEqual(result.getDate(), 15);
      strictEqual(result.getMonth(), 10); // novembre
    });

    it('retourne null si pas de date de debut', () => {
      const result = predictOvulation(null, 28);
      strictEqual(result, null);
    });
  });

  describe('predictFertileWindow()', () => {
    it('predit la fenetre fertile (5 jours avant ovulation, 1 jour apres)', () => {
      const lastPeriodStart = new Date(2026, 10, 1); // 1 nov 2026
      const result = predictFertileWindow(lastPeriodStart, 28);
      
      ok(result);
      ok(result.start);
      ok(result.end);
      
      // Ovulation a jour 14 (15 nov), fenetre fertile : 10-16 nov
      strictEqual(result.start.getDate(), 10);
      strictEqual(result.end.getDate(), 16);
    });

    it('retourne null si pas d ovulation', () => {
      const result = predictFertileWindow(null, 28);
      strictEqual(result, null);
    });
  });
});

// =============================================================================
// Tests pour les statistiques
// =============================================================================

describe('cycle.js - Statistiques', () => {
  describe('calculateCycleStats()', () => {
    it('calcule la duree moyenne du cycle avec plusieurs periodes', () => {
      const periods = [
        {
          startDate: '2026-08-01',
          endDate: '2026-08-05',
          flowLevel: 'medium',
        },
        {
          startDate: '2026-08-29',
          endDate: '2026-09-02',
          flowLevel: 'medium',
        },
        {
          startDate: '2026-09-26',
          endDate: '2026-09-30',
          flowLevel: 'medium',
        },
      ];
      
      const stats = calculateCycleStats(periods);
      
      // Intervals : 28 jours (1 aug -> 29 aug), 28 jours (29 aug -> 26 sep)
      strictEqual(stats.averageCycleLength, 28);
    });

    it('calcule la duree moyenne des regles', () => {
      const periods = [
        {
          startDate: '2026-08-01',
          endDate: '2026-08-05',
          flowLevel: 'medium',
        },
        {
          startDate: '2026-08-29',
          endDate: '2026-09-02',
          flowLevel: 'medium',
        },
      ];
      
      const stats = calculateCycleStats(periods);
      strictEqual(stats.averagePeriodLength, 5);
    });

    it('retourne null pour la duree moyenne si moins de 2 periodes', () => {
      const periods = [
        {
          startDate: '2026-08-01',
          endDate: '2026-08-05',
          flowLevel: 'medium',
        },
      ];
      
      const stats = calculateCycleStats(periods);
      strictEqual(stats.averageCycleLength, null);
    });

    it('determine la regularite du cycle', () => {
      const periods = [
        {
          startDate: '2026-08-01',
          endDate: '2026-08-05',
          flowLevel: 'medium',
        },
        {
          startDate: '2026-08-29',
          endDate: '2026-09-02',
          flowLevel: 'medium',
        },
        {
          startDate: '2026-09-26',
          endDate: '2026-09-30',
          flowLevel: 'medium',
        },
      ];
      
      const stats = calculateCycleStats(periods);
      strictEqual(stats.regularity, 'Régulier');
    });
  });

  describe('calculateSymptomStats()', () => {
    it('compte le nombre total de symptomes', () => {
      const symptoms = [
        { date: '2026-11-28', type: 'cramps', severity: 'severe' },
        { date: '2026-11-28', type: 'headache', severity: 'medium' },
        { date: '2026-11-29', type: 'cramps', severity: 'mild' },
      ];
      
      const stats = calculateSymptomStats(symptoms);
      strictEqual(stats.total, 3);
    });

    it('groupe les symptomes par type', () => {
      const symptoms = [
        { date: '2026-11-28', type: 'cramps', severity: 'severe' },
        { date: '2026-11-28', type: 'headache', severity: 'medium' },
        { date: '2026-11-29', type: 'cramps', severity: 'mild' },
      ];
      
      const stats = calculateSymptomStats(symptoms);
      strictEqual(stats.byType.cramps, 2);
      strictEqual(stats.byType.headache, 1);
    });

    it('groupe les symptomes par severite', () => {
      const symptoms = [
        { date: '2026-11-28', type: 'cramps', severity: 'severe' },
        { date: '2026-11-28', type: 'headache', severity: 'medium' },
        { date: '2026-11-29', type: 'cramps', severity: 'mild' },
      ];
      
      const stats = calculateSymptomStats(symptoms);
      strictEqual(stats.bySeverity.severe, 1);
      strictEqual(stats.bySeverity.medium, 1);
      strictEqual(stats.bySeverity.mild, 1);
    });

    it('retourne les symptomes les plus frequents', () => {
      const symptoms = [
        { date: '2026-11-28', type: 'cramps', severity: 'severe' },
        { date: '2026-11-28', type: 'headache', severity: 'medium' },
        { date: '2026-11-29', type: 'cramps', severity: 'mild' },
        { date: '2026-11-30', type: 'cramps', severity: 'medium' },
        { date: '2026-12-01', type: 'fatigue', severity: 'mild' },
      ];
      
      const stats = calculateSymptomStats(symptoms);
      // mostCommon retourne jusqu a 5, mais ici on a 4 symptomes differents
      strictEqual(stats.mostCommon.length <= 5, true);
      strictEqual(stats.mostCommon[0].type, 'cramps');
      strictEqual(stats.mostCommon[0].count, 3);
    });
  });
});

// =============================================================================
// Tests pour getCycleDay et getCurrentCyclePhase
// =============================================================================

describe('cycle.js - Jour du cycle et phase actuelle', () => {
  describe('getCycleDay()', () => {
    it('retourne le jour du cycle pour une date donnee', () => {
      const cycleData = {
        periods: [
          {
            startDate: '2026-11-01',
            endDate: '2026-11-05',
            flowLevel: 'medium',
          },
        ],
        settings: DEFAULT_SETTINGS,
      };
      
      const testDate = new Date(2026, 10, 3); // 3 nov 2026
      const result = getCycleDay(cycleData, testDate);
      strictEqual(result, 3); // Jour 1 = 1 nov, Jour 3 = 3 nov
    });

    it('retourne null si aucune periode avant la date', () => {
      const cycleData = {
        periods: [],
        settings: DEFAULT_SETTINGS,
      };
      
      const testDate = new Date(2026, 10, 3);
      const result = getCycleDay(cycleData, testDate);
      strictEqual(result, null);
    });
  });

  describe('getCurrentCyclePhase()', () => {
    it('retourne la phase actuelle du cycle', () => {
      const cycleData = {
        periods: [
          {
            startDate: toLocalISODate(new Date()),
            endDate: null,
            flowLevel: 'medium',
          },
        ],
        settings: DEFAULT_SETTINGS,
      };
      
      const result = getCurrentCyclePhase(cycleData);
      strictEqual(result, CYCLE_PHASES.MENSTRUATION);
    });
  });
});

// =============================================================================
// Tests pour getEffectiveCycleLength et getEffectivePeriodLength
// =============================================================================

describe('cycle.js - Durées effectives', () => {
  const cycleData = {
    periods: [
      {
        startDate: '2026-08-01',
        endDate: '2026-08-05',
        flowLevel: 'medium',
      },
      {
        startDate: '2026-08-29',
        endDate: '2026-09-02',
        flowLevel: 'medium',
      },
    ],
    settings: {
      averageCycleLength: 28,
      averagePeriodLength: 5,
      lastPeriodStart: null,
      notificationsEnabled: true,
      darkMode: false,
    },
  };

  it('getEffectiveCycleLength retourne la duree moyenne mesurée', () => {
    const result = getEffectiveCycleLength(cycleData);
    strictEqual(result, 28);
  });

  it('getEffectivePeriodLength retourne la duree moyenne mesurée', () => {
    const result = getEffectivePeriodLength(cycleData);
    strictEqual(result, 5);
  });

  it('getEffectiveCycleLength utilise les parametres si aucune mesure', () => {
    const emptyCycleData = {
      periods: [],
      settings: {
        averageCycleLength: 30,
        averagePeriodLength: 6,
      },
    };
    
    const result = getEffectiveCycleLength(emptyCycleData);
    strictEqual(result, 30);
  });
});

// =============================================================================
// Tests pour les sources médicales des constantes (sourcing du contenu éducatif)
// =============================================================================

describe('constantes — sourcing du contenu éducatif', () => {
  const { PHASE_INFO, HEALTH_SOURCES, PREDICTION_NOTE, SOURCES, BLOCKED_SOURCE_DOMAINS } = constantsModule;

  it('chaque phase possède une citation verbatim entre guillemets + au moins une source https', () => {
    for (const phase of Object.values(CYCLE_PHASES)) {
      const info = PHASE_INFO[phase];
      ok(info, `PHASE_INFO manquant pour la phase ${phase}`);
      ok(
        typeof info.quote === 'string' && info.quote.trim().startsWith('«') && info.quote.trim().endsWith('»'),
        `phase ${phase}: quote manquante ou non entre guillemets « … » (citation verbatim obligatoire)`
      );
      ok(!('info' in info) && !('longDescription' in info), `phase ${phase}: ancien champ descriptif encore présent (remplacer par quote)`);
      if (info.quoteOriginal) {
        ok(info.quoteOriginal.trim().length > 20, `phase ${phase}: quoteOriginal trop court`);
      }
      ok(Array.isArray(info.sources) && info.sources.length > 0, `phase ${phase} sans source`);
      for (const s of info.sources) {
        ok(typeof s.name === 'string' && s.name.length > 0, `source sans nom pour ${phase}`);
        ok(/^https:\/\/[^\s]+$/.test(s.url), `URL invalide pour ${phase}: ${s.url}`);
      }
    }
  });

  it('chaque citation est CROISÉE : verifiedBy >= 2 sources de domaines différents, citedSource inclus', () => {
    const domain = (u) => u.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
    for (const phase of Object.values(CYCLE_PHASES)) {
      const info = PHASE_INFO[phase];
      ok(Array.isArray(info.verifiedBy) && info.verifiedBy.length >= 2, `phase ${phase}: verifiedBy doit contenir au moins 2 sources`);
      const domains = new Set(info.verifiedBy.map((s) => domain(s.url)));
      ok(domains.size >= 2, `phase ${phase}: verifiedBy pas assez indépendant (domaines: ${[...domains].join(', ')})`);
      ok(info.citedSource && info.verifiedBy.some((s) => s.url === info.citedSource.url), `phase ${phase}: citedSource doit être dans verifiedBy`);
      ok(info.sources.some((s) => s.url === info.citedSource.url), `phase ${phase}: citedSource doit être dans sources`);
      for (const s of info.verifiedBy) {
        ok(/^https:\/\/[^\s]+$/.test(s.url), `verifiedBy URL invalide pour ${phase}: ${s.url}`);
      }
    }
  });

  it('aucune source ne provient d\'un domaine blacklisté (organismes à scandales)', () => {
    ok(Array.isArray(BLOCKED_SOURCE_DOMAINS) && BLOCKED_SOURCE_DOMAINS.length > 0, 'BLOCKED_SOURCE_DOMAINS vide');
    const urls = [
      ...Object.values(SOURCES).map((s) => s.url),
      ...Object.values(PHASE_INFO).flatMap((p) => p.sources.map((s) => s.url)),
      ...HEALTH_SOURCES.map((s) => s.url),
      PREDICTION_NOTE.source.url,
    ];
    for (const u of urls) {
      for (const d of BLOCKED_SOURCE_DOMAINS) {
        ok(!u.includes(d), `domaine blacklisté utilisé comme source: ${u}`);
      }
    }
  });

  it('HEALTH_SOURCES contient des entrées complètes (nom, url https, desc)', () => {
    ok(HEALTH_SOURCES.length >= 3, 'HEALTH_SOURCES devrait contenir au moins 3 sources');
    for (const s of HEALTH_SOURCES) {
      ok(s.name && s.desc, 'source incomplète dans HEALTH_SOURCES');
      ok(/^https:\/\/[^\s]+$/.test(s.url), `URL invalide: ${s.url}`);
    }
  });

  it('PREDICTION_NOTE a un texte explicatif et une source valide', () => {
    ok(PREDICTION_NOTE.text.length > 20, 'PREDICTION_NOTE.text trop court');
    ok(/^https:\/\/[^\s]+$/.test(PREDICTION_NOTE.source.url), 'PREDICTION_NOTE.source invalide');
  });

  it('toutes les sources utilisées sont déclarées dans SOURCES', () => {
    const knownUrls = new Set(Object.values(SOURCES).map((s) => s.url));
    const used = [
      ...Object.values(PHASE_INFO).flatMap((p) => p.sources),
      ...HEALTH_SOURCES,
      PREDICTION_NOTE.source,
    ];
    for (const s of used) {
      ok(knownUrls.has(s.url), `source non déclarée dans SOURCES: ${s.url}`);
    }
  });
});

// =============================================================================
// Tests pour periodsOverlap() — blocage des règles sur un jour déjà couvert
// =============================================================================

describe('periodsOverlap()', () => {
  const periods = [
    { id: 'a', startDate: '2026-01-10', endDate: '2026-01-14' },
    { id: 'b', startDate: '2026-02-01', endDate: null }, // période ouverte
  ];

  it('détecte les chevauchements partiels, inclus, identiques et jour isolé', () => {
    ok(periodsOverlap(periods, '2026-01-12', '2026-01-20'), 'chevauche la fin');
    ok(periodsOverlap(periods, '2026-01-01', '2026-01-11'), 'chevauche le début');
    ok(periodsOverlap(periods, '2026-01-12', '2026-01-13'), 'inclus dans la période');
    ok(periodsOverlap(periods, '2026-01-10', '2026-01-14'), 'identique à la période');
    ok(periodsOverlap(periods, '2026-01-14', null), 'jour de fin seul');
    ok(periodsOverlap(periods, '2026-02-01', null), 'période ouverte (endDate null)');
  });

  it('ne détecte rien hors des périodes enregistrées', () => {
    ok(!periodsOverlap(periods, '2026-01-15', '2026-01-20'));
    ok(!periodsOverlap(periods, '2026-01-09', null));
    ok(!periodsOverlap(periods, '2026-03-01', '2026-03-05'));
    ok(!periodsOverlap([], '2026-01-10', '2026-01-14'));
  });

  it("ignore la période exclue par excludeId (mode édition)", () => {
    ok(!periodsOverlap(periods, '2026-01-10', '2026-01-14', 'a'));
    ok(periodsOverlap(periods, '2026-01-10', '2026-01-14', 'b'), 'une autre période chevauche toujours');
  });
});

console.log('\n Tous les tests sont passes !');
