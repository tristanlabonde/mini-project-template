#!/usr/bin/env node
// ============================================================
// MyCycle CLI — interface en ligne de commande (utilisable par
// un agent) pour suivre le cycle menstruel.
//
// Usage :
//   node cli/mycycle.js <commande> [options]
//   npm run cli -- <commande> [options]
//
// Options globales (toutes commandes) :
//   --file <chemin>   fichier de données JSON (défaut: ~/.mycycle/data.json)
//   --json            sortie JSON brute (pour scripts / agents)
//
// Le fichier de données a le même format que l'export de l'app web :
// il suffit d'importer l'export web avec `mycycle import <fichier>`.
// ============================================================

import fs from 'node:fs';
import {
  PHASE_INFO,
  FLOW_LEVELS,
  FLOW_LABELS,
  SEVERITY_LEVELS,
  SEVERITY_LABELS,
  SYMPTOM_BY_ID,
  SYMPTOM_CATEGORIES,
} from '../src/constants/cycle.js';
import {
  calculateCycleStats,
  calculateSymptomStats,
  getCurrentCyclePhase,
  getCycleDay,
  getPredictions,
  isPeriodDay,
  getPeriodLength,
} from '../src/utils/cycle.js';
import {
  formatDate,
  formatShortDate,
  toLocalISODate,
  daysBetween,
  startOfDay,
} from '../src/utils/dates.js';
import {
  normalizeData,
  createPeriod,
  createSymptom,
  sortPeriods,
  sortSymptoms,
} from '../src/utils/storage.js';
import { defaultDataFile, loadData, saveData, removeDataFile } from './store.js';

// ------------------------------------------------------------
// Mini parseur d'arguments : positionnels + --options
// ------------------------------------------------------------

function parseArgs(args) {
  const positional = [];
  const options = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const body = a.slice(2);
      const eq = body.indexOf('=');
      if (eq !== -1) {
        options[body.slice(0, eq)] = body.slice(eq + 1);
      } else if (i + 1 < args.length && !args[i + 1].startsWith('--')) {
        options[body] = args[++i];
      } else {
        options[body] = true;
      }
    } else {
      positional.push(a);
    }
  }
  return { positional, options };
}

class CliError extends Error {}

function requireOption(options, name) {
  const v = options[name];
  if (v === undefined || v === true || v === '') {
    throw new CliError(`Option --${name} requise (ex: --${name} 2026-11-27)`);
  }
  return v;
}

/** Valide une date au format strict YYYY-MM-DD (heure locale). */
function parseISODate(str, optName = 'date') {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    throw new CliError(`--${optName} invalide : "${str}" (format attendu : YYYY-MM-DD)`);
  }
  const d = new Date(`${str}T00:00:00`);
  if (Number.isNaN(d.getTime()) || toLocalISODate(d) !== str) {
    throw new CliError(`--${optName} invalide : "${str}" n'est pas une date réelle`);
  }
  return str;
}

function parseFlow(flow) {
  const f = String(flow || 'medium').toLowerCase();
  if (!FLOW_LEVELS.some((l) => l.id === f)) {
    throw new CliError(
      `Niveau de flux invalide : "${flow}". Valeurs : ${FLOW_LEVELS.map((l) => l.id).join(', ')}`
    );
  }
  return f;
}

function parseSeverity(sev) {
  const s = String(sev || 'medium').toLowerCase();
  if (!SEVERITY_LEVELS.some((l) => l.id === s)) {
    throw new CliError(
      `Sévérité invalide : "${sev}". Valeurs : ${SEVERITY_LEVELS.map((l) => l.id).join(', ')}`
    );
  }
  return s;
}

function parseSymptomType(type) {
  const t = String(type || '').toLowerCase();
  if (!SYMPTOM_BY_ID[t]) {
    throw new CliError(
      `Type de symptôme inconnu : "${type}". Voir la liste avec : mycycle list symptom-types`
    );
  }
  return t;
}

// ------------------------------------------------------------
// Sortie : texte lisible ou JSON (--json)
// ------------------------------------------------------------

const useColor = process.stdout.isTTY;
const c = {
  bold: (s) => (useColor ? `\x1b[1m${s}\x1b[0m` : s),
  dim: (s) => (useColor ? `\x1b[2m${s}\x1b[0m` : s),
  red: (s) => (useColor ? `\x1b[31m${s}\x1b[0m` : s),
  green: (s) => (useColor ? `\x1b[32m${s}\x1b[0m` : s),
  cyan: (s) => (useColor ? `\x1b[36m${s}\x1b[0m` : s),
};

function output(options, text, jsonData) {
  if (options.json) {
    process.stdout.write(JSON.stringify(jsonData, null, 2) + '\n');
  } else {
    process.stdout.write(text + '\n');
  }
}

// ------------------------------------------------------------
// Commandes
// ------------------------------------------------------------

const commands = {
  help: {
    usage: 'help',
    description: 'Affiche cette aide',
    run() {
      process.stdout.write(HELP_TEXT);
    },
  },

  today: {
    usage: 'today [--file F] [--json]',
    description: "Résumé du jour : jour du cycle, phase, périodes en cours, symptômes du jour, prédictions",
    run({ options, data }) {
      const today = new Date();
      const phase = getCurrentCyclePhase(data);
      const info = PHASE_INFO[phase];
      const cycleDay = getCycleDay(data);
      const predictions = getPredictions(data);
      const todayPeriod = isPeriodDay(data.periods, today);
      const todaySymptoms = data.symptoms.filter(
        (s) => toLocalISODate(s.date) === toLocalISODate(today)
      );

      const json = {
        date: toLocalISODate(today),
        cycleDay,
        phase,
        phaseName: info.name,
        isPeriodDay: todayPeriod,
        symptoms: todaySymptoms,
        predictions: predictions
          ? {
              nextPeriod: predictions.nextPeriod ? toLocalISODate(predictions.nextPeriod) : null,
              daysUntilNextPeriod: predictions.nextPeriod
                ? daysBetween(today, predictions.nextPeriod)
                : null,
              ovulation: predictions.ovulation ? toLocalISODate(predictions.ovulation) : null,
              daysUntilOvulation: predictions.ovulation
                ? daysBetween(today, predictions.ovulation)
                : null,
              fertileWindow: predictions.fertileWindow
                ? {
                    start: toLocalISODate(predictions.fertileWindow.start),
                    end: toLocalISODate(predictions.fertileWindow.end),
                  }
                : null,
            }
          : null,
      };

      const lines = [
        c.bold(`📅 ${formatDate(today)}`),
        cycleDay ? `Jour du cycle : ${c.bold(String(cycleDay))}` : 'Aucun cycle en cours (aucune période enregistrée)',
        `Phase : ${info.icon} ${c.bold(info.name)} — ${info.description}`,
        todayPeriod ? c.red('🩸 Règles en cours aujourd\'hui') : 'Pas de règles aujourd\'hui',
      ];
      if (todaySymptoms.length) {
        lines.push('Symptômes du jour :');
        for (const s of todaySymptoms) {
          lines.push(
            `  • ${SYMPTOM_BY_ID[s.type]?.name || s.type} (${SEVERITY_LABELS[s.severity] || s.severity})${s.notes ? ` — ${s.notes}` : ''}`
          );
        }
      }
      if (predictions?.nextPeriod) {
        const d = daysBetween(today, predictions.nextPeriod);
        lines.push(
          `Prochaines règles prévues : ${formatShortDate(predictions.nextPeriod)} (${d === 0 ? "aujourd'hui" : d === 1 ? 'demain' : `dans ${d} jours`})`
        );
      }
      if (predictions?.ovulation) {
        const d = daysBetween(today, predictions.ovulation);
        lines.push(
          `Ovulation prévue : ${formatShortDate(predictions.ovulation)} (${d === 0 ? "aujourd'hui" : d < 0 ? `il y a ${-d} j` : d === 1 ? 'demain' : `dans ${d} jours`})`
        );
      }
      output(options, lines.join('\n'), json);
    },
  },

  predict: {
    usage: 'predict [--file F] [--json]',
    description: 'Prédictions : prochaines règles, ovulation, fenêtre fertile',
    run({ options, data }) {
      const predictions = getPredictions(data);
      if (!predictions) {
        throw new CliError('Aucune période enregistrée : impossible de prédire. Ajoutez-en une avec `add-period`.');
      }
      const today = new Date();
      const json = {
        nextPeriod: toLocalISODate(predictions.nextPeriod),
        daysUntilNextPeriod: daysBetween(today, predictions.nextPeriod),
        ovulation: toLocalISODate(predictions.ovulation),
        daysUntilOvulation: daysBetween(today, predictions.ovulation),
        fertileWindow: {
          start: toLocalISODate(predictions.fertileWindow.start),
          end: toLocalISODate(predictions.fertileWindow.end),
        },
      };
      const lines = [
        c.bold('🔮 Prédictions'),
        `Prochaines règles : ${c.bold(formatDate(predictions.nextPeriod, { weekday: 'long', day: 'numeric', month: 'long' }))} (dans ${json.daysUntilNextPeriod} j)`,
        `Ovulation : ${formatDate(predictions.ovulation, { weekday: 'long', day: 'numeric', month: 'long' })} (dans ${json.daysUntilOvulation} j)`,
        `Fenêtre fertile : du ${formatShortDate(predictions.fertileWindow.start)} au ${formatShortDate(predictions.fertileWindow.end)}`,
      ];
      output(options, lines.join('\n'), json);
    },
  },

  'add-period': {
    usage: 'add-period --start YYYY-MM-DD [--end YYYY-MM-DD] [--flow light|medium|heavy|spotting] [--file F] [--json]',
    description: 'Enregistre une période menstruelle',
    run({ options, data }) {
      const startDate = parseISODate(requireOption(options, 'start'), 'start');
      const endDate = options.end ? parseISODate(options.end, 'end') : null;
      const flowLevel = parseFlow(options.flow);
      if (endDate && endDate < startDate) {
        throw new CliError(`--end (${endDate}) doit être après --start (${startDate})`);
      }
      if (startDate > toLocalISODate(new Date())) {
        throw new CliError(`--start (${startDate}) ne peut pas être dans le futur`);
      }
      const period = createPeriod({ startDate, endDate, flowLevel });
      data.periods = sortPeriods([...data.periods, period]);

      // avertissement de chevauchement (non bloquant)
      const newStart = startOfDay(startDate);
      const newEnd = endDate ? startOfDay(endDate) : newStart;
      const overlap = data.periods.some((p) => {
        if (p.id === period.id) return false;
        const s = startOfDay(p.startDate);
        const e = p.endDate ? startOfDay(p.endDate) : s;
        return newStart <= e && newEnd >= s;
      });

      const json = { period, overlap };
      const lines = [
        `${c.green('✓')} Période enregistrée : du ${c.bold(formatShortDate(startDate))}${endDate ? ` au ${formatShortDate(endDate)}` : ''} — flux ${FLOW_LABELS[flowLevel]}${endDate ? ` (${getPeriodLength(period)} j)` : ''}`,
        overlap ? c.red('⚠ cette période chevauche une période existante') : '',
      ].filter(Boolean);
      output(options, lines.join('\n'), json);
      return { data };
    },
  },

  'edit-period': {
    usage: 'edit-period <id> [--start ...] [--end ...] [--flow ...] [--file F] [--json]',
    description: 'Modifie une période existante (id affiché par `list periods`)',
    run({ options, positional, data }) {
      const id = positional[0];
      if (!id) throw new CliError('Id de période requis (voir `list periods`)');
      const period = data.periods.find((p) => p.id === id);
      if (!period) throw new CliError(`Période "${id}" introuvable`);
      if (options.start) period.startDate = parseISODate(options.start, 'start');
      if (options.end) period.endDate = parseISODate(options.end, 'end');
      if (options.end === '') period.endDate = null;
      if (options.flow) period.flowLevel = parseFlow(options.flow);
      if (period.endDate && period.endDate < period.startDate) {
        throw new CliError('La date de fin doit être après la date de début');
      }
      data.periods = sortPeriods(data.periods);
      const json = { period };
      output(
        options,
        `${c.green('✓')} Période ${id} mise à jour : du ${formatShortDate(period.startDate)}${period.endDate ? ` au ${formatShortDate(period.endDate)}` : ''} — flux ${FLOW_LABELS[period.flowLevel]}`,
        json
      );
      return { data };
    },
  },

  'delete-period': {
    usage: 'delete-period <id> [--file F] [--json]',
    description: 'Supprime une période',
    run({ options, positional, data }) {
      const id = positional[0];
      if (!id) throw new CliError('Id de période requis');
      const before = data.periods.length;
      data.periods = data.periods.filter((p) => p.id !== id);
      if (data.periods.length === before) throw new CliError(`Période "${id}" introuvable`);
      output(options, `${c.green('✓')} Période ${id} supprimée`, { deleted: id });
      return { data };
    },
  },

  'add-symptom': {
    usage: 'add-symptom --date YYYY-MM-DD --type <id> [--severity mild|medium|severe] [--notes "..."] [--file F] [--json]',
    description: 'Enregistre un symptôme (types : voir `list symptom-types`)',
    run({ options, data }) {
      const date = parseISODate(requireOption(options, 'date'), 'date');
      const type = parseSymptomType(requireOption(options, 'type'));
      const severity = parseSeverity(options.severity);
      const notes = typeof options.notes === 'string' ? options.notes : '';
      const symptom = createSymptom({ date, type, severity, notes });
      data.symptoms = sortSymptoms([...data.symptoms, symptom]);
      const json = { symptom };
      const lines = [
        `${c.green('✓')} Symptôme ajouté le ${formatShortDate(date)} : ${SYMPTOM_BY_ID[type].name} (${SEVERITY_LABELS[severity]})${notes ? ` — ${notes}` : ''}`,
      ];
      output(options, lines.join('\n'), json);
      return { data };
    },
  },

  'delete-symptom': {
    usage: 'delete-symptom <id> [--file F] [--json]',
    description: 'Supprime un symptôme',
    run({ options, positional, data }) {
      const id = positional[0];
      if (!id) throw new CliError('Id de symptôme requis');
      const before = data.symptoms.length;
      data.symptoms = data.symptoms.filter((s) => s.id !== id);
      if (data.symptoms.length === before) throw new CliError(`Symptôme "${id}" introuvable`);
      output(options, `${c.green('✓')} Symptôme ${id} supprimé`, { deleted: id });
      return { data };
    },
  },

  list: {
    usage: 'list periods|symptoms|symptom-types [--file F] [--json]',
    description: 'Liste les périodes, les symptômes, ou les types de symptômes connus',
    run({ options, positional, data }) {
      const what = positional[0];
      if (what === 'periods') {
        const periods = sortPeriods(data.periods);
        const json = { periods };
        const lines = [c.bold(`🩸 ${periods.length} période(s) enregistrée(s)`)];
        for (const p of periods) {
          lines.push(
            `  [${p.id}] du ${formatShortDate(p.startDate)}${p.endDate ? ` au ${formatShortDate(p.endDate)} (${getPeriodLength(p)} j)` : ' (en cours)'} — flux ${FLOW_LABELS[p.flowLevel] || p.flowLevel}`
          );
        }
        output(options, lines.join('\n'), json);
      } else if (what === 'symptoms') {
        const symptoms = sortSymptoms(data.symptoms);
        const json = { symptoms };
        const lines = [c.bold(`💭 ${symptoms.length} symptôme(s) enregistré(s)`)];
        for (const s of symptoms) {
          lines.push(
            `  [${s.id}] ${formatShortDate(s.date)} — ${SYMPTOM_BY_ID[s.type]?.name || s.type} (${SEVERITY_LABELS[s.severity] || s.severity})${s.notes ? ` — ${s.notes}` : ''}`
          );
        }
        output(options, lines.join('\n'), json);
      } else if (what === 'symptom-types') {
        const lines = [c.bold('Types de symptômes connus :')];
        const json = { categories: SYMPTOM_CATEGORIES };
        for (const cat of SYMPTOM_CATEGORIES) {
          lines.push(`${cat.name} :`);
          for (const s of cat.symptoms) lines.push(`  ${s.id} — ${s.name}`);
        }
        output(options, lines.join('\n'), json);
      } else {
        throw new CliError('Précisez quoi lister : periods | symptoms | symptom-types');
      }
    },
  },

  stats: {
    usage: 'stats [--file F] [--json]',
    description: 'Statistiques du cycle et des symptômes',
    run({ options, data }) {
      const cycleStats = calculateCycleStats(data.periods);
      const symptomStats = calculateSymptomStats(data.symptoms);
      const phase = getCurrentCyclePhase(data);
      const json = {
        currentPhase: phase,
        currentCycleDay: getCycleDay(data),
        periodsCount: data.periods.length,
        averageCycleLength: cycleStats.averageCycleLength,
        averagePeriodLength: cycleStats.averagePeriodLength,
        regularity: cycleStats.regularity,
        cycleIntervals: cycleStats.intervals,
        symptoms: symptomStats,
      };
      const lines = [
        c.bold('📊 Statistiques'),
        `Périodes enregistrées : ${data.periods.length}`,
        `Durée moyenne du cycle : ${cycleStats.averageCycleLength ? cycleStats.averageCycleLength + ' j' : 'N/A'}`,
        `Durée moyenne des règles : ${cycleStats.averagePeriodLength ? cycleStats.averagePeriodLength + ' j' : 'N/A'}`,
        `Régularité : ${cycleStats.regularity || 'N/A'}`,
        `Symptômes enregistrés : ${symptomStats.total}`,
      ];
      if (symptomStats.mostCommon.length) {
        lines.push('Symptômes les plus fréquents :');
        for (const m of symptomStats.mostCommon) {
          lines.push(`  • ${SYMPTOM_BY_ID[m.type]?.name || m.type} : ${m.count}×`);
        }
      }
      output(options, lines.join('\n'), json);
    },
  },

  export: {
    usage: 'export [--out fichier.json] [--file F]',
    description: "Exporte les données en JSON (stdout si --out absent). Même format que l'export web.",
    run({ options, data }) {
      const json = JSON.stringify(normalizeData(data), null, 2);
      if (options.out && options.out !== true) {
        fs.writeFileSync(options.out, json + '\n', 'utf8');
        if (!options.json) process.stdout.write(`${c.green('✓')} Données exportées dans ${options.out}\n`);
        else process.stdout.write(JSON.stringify({ exported: options.out }) + '\n');
      } else {
        process.stdout.write(json + '\n');
      }
    },
  },

  import: {
    usage: 'import <fichier.json> [--file F] [--json]',
    description: "Importe des données JSON (remplace les données actuelles). Accepte un export web ou CLI.",
    run({ options, positional, data }) {
      const file = positional[0];
      if (!file) throw new CliError('Chemin du fichier JSON requis');
      if (!fs.existsSync(file)) throw new CliError(`Fichier introuvable : ${file}`);
      let parsed;
      try {
        parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
      } catch {
        throw new CliError(`Fichier invalide (JSON attendu) : ${file}`);
      }
      const imported = normalizeData(parsed);
      output(
        options,
        `${c.green('✓')} Données importées : ${imported.periods.length} période(s), ${imported.symptoms.length} symptôme(s)`,
        { periods: imported.periods.length, symptoms: imported.symptoms.length }
      );
      return { data: imported };
    },
  },

  reset: {
    usage: 'reset --yes [--file F]',
    description: 'Supprime toutes les données (demande --yes pour confirmer)',
    run({ options, file }) {
      if (!options.yes) {
        throw new CliError('Confirmation requise : relancez avec `reset --yes`');
      }
      removeDataFile(file);
      if (options.json) process.stdout.write(JSON.stringify({ reset: true }) + '\n');
      else process.stdout.write(`${c.green('✓')} Toutes les données ont été supprimées (${file})\n`);
    },
  },
};

// ------------------------------------------------------------
// Aide
// ------------------------------------------------------------

const HELP_TEXT = `
${c.bold('MyCycle CLI')} — suivi de cycle menstruel en ligne de commande

${c.bold('Commandes')}
  today                          Résumé du jour (phase, jour du cycle, symptômes, prédictions)
  predict                        Prochaines règles, ovulation, fenêtre fertile
  add-period --start YYYY-MM-DD [--end YYYY-MM-DD] [--flow light|medium|heavy|spotting]
  edit-period <id> [--start ...] [--end ...] [--flow ...]
  delete-period <id>
  add-symptom --date YYYY-MM-DD --type <id> [--severity mild|medium|severe] [--notes "..."]
  delete-symptom <id>
  list periods|symptoms|symptom-types
  stats                          Moyennes, régularité, symptômes fréquents
  export [--out fichier.json]    Export JSON (stdout si --out absent)
  import <fichier.json>          Import JSON (remplace les données)
  reset --yes                    Supprime toutes les données
  help                           Cette aide

${c.bold('Options globales')}
  --file <chemin>   Fichier de données (défaut : ~/.mycycle/data.json)
  --json            Sortie JSON brute (pour agents / scripts)

${c.bold('Exemples')}
  npm run cli -- today
  npm run cli -- add-period --start 2026-11-24 --end 2026-11-28 --flow medium
  npm run cli -- add-symptom --date 2026-11-27 --type cramps --severity severe --notes "douleurs fortes"
  npm run cli -- list periods --json
  npm run cli -- stats --file ./export-web.json

${c.dim("Le fichier de données a le même format que l'export de l'app web (Paramètres > Données).")}
`;

// ------------------------------------------------------------
// Point d'entrée
// ------------------------------------------------------------

function main() {
  const argv = process.argv.slice(2);
  if (argv.length === 0 || argv[0] === 'help' || argv[0] === '--help' || argv[0] === '-h') {
    commands.help.run({ options: {} });
    process.exit(0);
  }

  const commandName = argv[0];
  const command = commands[commandName];
  if (!command) {
    process.stderr.write(`Commande inconnue : "${commandName}". Lancez \`mycycle help\`.\n`);
    process.exit(1);
  }

  const { positional, options } = parseArgs(argv.slice(1));
  const file = typeof options.file === 'string' ? options.file : defaultDataFile();

  try {
    const data = loadData(file);
    const result = command.run({ options, positional, data, file });
    // Les commandes qui modifient les données renvoient { data }
    if (result && result.data) {
      saveData(file, result.data);
    }
  } catch (err) {
    if (err instanceof CliError) {
      process.stderr.write(`Erreur : ${err.message}\n`);
      process.exit(2);
    }
    throw err;
  }
}

main();
