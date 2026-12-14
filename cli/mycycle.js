#!/usr/bin/env node

// =============================================================================
// MyCycle CLI - Interface en ligne de commande
// Utilise la même logique métier que l'application web (src/utils/)
// Stockage : fichier JSON (défaut : ~/.mycycle/data.json)
// =============================================================================

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { argv, exit } from 'node:process';

// =============================================================================
// Configuration et constants
// =============================================================================

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = resolve(__dirname, '..');

// Importer les modules ESM depuis src/utils/
let cycleUtils, datesUtils, constants;

async function loadUtils() {
  try {
    const utilsPath = resolve(PROJECT_ROOT, 'src/utils/cycle.js');
    const datesPath = resolve(PROJECT_ROOT, 'src/utils/dates.js');
    const constantsPath = resolve(PROJECT_ROOT, 'src/constants/cycle.js');
    
    const cycleModule = await import(`file://${utilsPath}`);
    const datesModule = await import(`file://${datesPath}`);
    const constantsModule = await import(`file://${constantsPath}`);
    
    cycleUtils = cycleModule;
    datesUtils = datesModule;
    constants = constantsModule;
  } catch (error) {
    console.error('Erreur : Impossible de charger les modules utils.');
    console.error('Assurez-vous que src/utils/cycle.js, src/utils/dates.js et src/constants/cycle.js existent.');
    console.error('Executez depuis la racine du projet : node cli/mycycle.js [command]');
    exit(1);
  }
}

// Structure des données (même format que l'app web)
const DEFAULT_DATA = {
  periods: [],
  symptoms: [],
  settings: {
    averageCycleLength: 28,
    averagePeriodLength: 5,
    lastPeriodStart: null,
    notificationsEnabled: true,
    darkMode: false,
  },
};

// =============================================================================
// Gestion du stockage fichier JSON
// =============================================================================

function getDefaultDataPath() {
  return join(process.env.HOME || process.env.USERPROFILE || '/', '.mycycle', 'data.json');
}

function ensureDirectory(filePath) {
  const dir = dirname(filePath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
}

function loadData(filePath) {
  if (!existsSync(filePath)) {
    ensureDirectory(filePath);
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
  try {
    const raw = readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Erreur de lecture du fichier : ${filePath}`);
    console.error(error.message);
    exit(1);
  }
}

function saveData(filePath, data) {
  ensureDirectory(filePath);
  try {
    writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error(`Erreur d ecriture du fichier : ${filePath}`);
    console.error(error.message);
    exit(1);
  }
}

// =============================================================================
// Formatage de sortie
// =============================================================================

function formatDate(date) {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatShortDate(date) {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatFlowLevel(level) {
  const labels = constants?.FLOW_LABELS || { light: 'Leger', medium: 'Normal', heavy: 'Abondant', spotting: 'Spotting' };
  return labels[level] || level;
}

function formatSeverity(level) {
  const labels = constants?.SEVERITY_LABELS || { mild: 'Leger', medium: 'Modere', severe: 'Severe' };
  return labels[level] || level;
}

function formatPhase(phase) {
  const info = constants?.PHASE_INFO || {};
  return info[phase]?.name || phase;
}

function formatSymptomName(symptomId) {
  const symptom = constants?.SYMPTOM_BY_ID?.[symptomId];
  return symptom?.name || symptomId;
}

// =============================================================================
// Parsing des arguments
// =============================================================================

// Options globales (peuvent etre n'importe ou dans argv)
const GLOBAL_OPTIONS = ['--file', '-h', '--help', '-v', '--version', '-j', '--json', '-f', '--force'];

function parseArguments(allArgs) {
  const globalOptions = {
    file: null,
    help: false,
    version: false,
    json: false,
    force: false,
  };
  let command = null;
  let commandArgs = [];
  
  // Premier passage : extraire toutes les options globales
  const remainingArgs = [];
  let i = 2; // Sauter 'node' et 'cli/mycycle.js'
  
  while (i < allArgs.length) {
    const arg = allArgs[i];
    
    if (arg === '--file' && i + 1 < allArgs.length && !allArgs[i + 1].startsWith('-')) {
      globalOptions.file = allArgs[i + 1];
      i += 2;
    } else if (arg === '-h' || arg === '--help') {
      globalOptions.help = true;
      i += 1;
    } else if (arg === '-v' || arg === '--version') {
      globalOptions.version = true;
      i += 1;
    } else if (arg === '-j' || arg === '--json') {
      globalOptions.json = true;
      i += 1;
    } else if (arg === '-f' || arg === '--force') {
      globalOptions.force = true;
      i += 1;
    } else {
      // Ce n'est pas une option globale, c'est soit la commande soit ses arguments
      remainingArgs.push(arg);
      i += 1;
    }
  }
  
  // Extraire la commande du reste des arguments
  if (remainingArgs.length > 0) {
    command = remainingArgs[0];
    commandArgs = remainingArgs.slice(1);
  }
  
  return { globalOptions, command, commandArgs };
}

function parseCommandArgs(commandArgs) {
  const options = {};
  const positional = [];
  
  let i = 0;
  while (i < commandArgs.length) {
    const arg = commandArgs[i];
    
    if (arg.startsWith('--')) {
      const flagName = arg.substring(2);
      if (i + 1 < commandArgs.length && !commandArgs[i + 1].startsWith('-')) {
        options[flagName] = commandArgs[i + 1];
        i += 2;
      } else {
        options[flagName] = true;
        i += 1;
      }
    } else {
      positional.push(arg);
      i += 1;
    }
  }
  
  return { options, positional };
}

// =============================================================================
// Commandes CLI
// =============================================================================

function printHelp() {
  console.log(`
MyCycle CLI - Outil de suivi du cycle menstruel en ligne de commande

Usage: node cli/mycycle.js [global-options] <command> [command-options]

Global Options (avant la commande):
  --file <path>     Chemin vers le fichier de donnees (defaut: ~/.mycycle/data.json)
  --help, -h        Affiche cette aide
  --version, -v     Affiche la version
  --json, -j        Sortie au format JSON
  --force, -f       Force (pour les commandes dangereuses)

Commands:
  today              Affiche la phase et le jour du cycle aujourd'hui
  predict            Affiche les predictions (prochaines regles, ovulation, fenetre fertile)
  add-period         Ajoute une periode (regles)
  add-symptom        Ajoute un symptome
  list <type>        Liste les periods ou symptomes (type: periods, symptoms)
  stats              Affiche les statistiques du cycle et des symptomes
  export [file]      Exporte les donnees vers un fichier JSON
  import <file>      Importe les donnees depuis un fichier JSON
  settings           Affiche/modifie les parametres
  clear              Supprime toutes les donnees (avec confirmation)

Command Options for add-period:
  --start <date>    Date de debut (YYYY-MM-DD)
  --end <date>      Date de fin (YYYY-MM-DD)
  --flow <level>    Niveau de flux (light, medium, heavy, spotting)

Command Options for add-symptom:
  --date <date>     Date (YYYY-MM-DD)
  --type <symptom>  Type de symptome (ex: cramps, headache)
  --severity <lev>  Severite (mild, medium, severe)
  --notes <text>    Notes optionnelles

Examples:
  node cli/mycycle.js today
  node cli/mycycle.js --json today
  node cli/mycycle.js --file ./mydata.json add-period --start 2026-11-27 --end 2026-11-30 --flow heavy
  node cli/mycycle.js add-symptom --date 2026-11-28 --type cramps --severity severe --notes "Tres fortes"
  node cli/mycycle.js list periods
  node cli/mycycle.js stats
  node cli/mycycle.js export backup.json

Donnees stockees au format : { periods: [...], symptoms: [...], settings: {...} }
Ce format est compatible avec l'export/import de l'application web.
`);
}

function printVersion() {
  console.log('MyCycle CLI v1.0.0');
  console.log('Application de suivi du cycle menstruel');
}

function parseDate(dateStr) {
  if (!dateStr) return null;
  
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split('-');
    return new Date(year, month - 1, day);
  }
  
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
    const [day, month, year] = dateStr.split('/');
    return new Date(year, month - 1, day);
  }
  
  const parsed = new Date(dateStr);
  if (!isNaN(parsed.getTime())) {
    return parsed;
  }
  
  console.error(`Format de date invalide : ${dateStr}`);
  console.log('Formats supportes : YYYY-MM-DD ou DD/MM/YYYY');
  exit(1);
}

function cmdToday(data, filePath, options) {
  const cycleDay = cycleUtils.getCycleDay(data);
  const currentPhase = cycleUtils.getCurrentCyclePhase(data);
  const predictions = cycleUtils.getPredictions(data);
  
  if (options.json) {
    console.log(JSON.stringify({
      cycleDay,
      phase: currentPhase,
      phaseName: formatPhase(currentPhase),
      predictions: predictions ? {
        nextPeriod: predictions.nextPeriod ? formatShortDate(predictions.nextPeriod) : null,
        ovulation: predictions.ovulation ? formatShortDate(predictions.ovulation) : null,
        fertileWindow: predictions.fertileWindow ? {
          start: formatShortDate(predictions.fertileWindow.start),
          end: formatShortDate(predictions.fertileWindow.end),
        } : null,
      } : null,
    }, null, 2));
    return;
  }
  
  console.log('\n AUJOURD HUI');
  console.log('='.repeat(50));
  console.log(`   Jour du cycle : ${cycleDay || 'N/A'}`);
  console.log(`   Phase          : ${formatPhase(currentPhase)}`);
  
  if (predictions) {
    console.log('\n PRDICTIONS');
    console.log('='.repeat(50));
    if (predictions.nextPeriod) {
      const days = Math.ceil((predictions.nextPeriod - new Date()) / (1000 * 60 * 60 * 24));
      console.log(`   Prochaines regles : ${formatDate(predictions.nextPeriod)} (dans ${days} jours)`);
    }
    if (predictions.ovulation) {
      const days = Math.ceil((predictions.ovulation - new Date()) / (1000 * 60 * 60 * 24));
      console.log(`   Ovulation        : ${formatDate(predictions.ovulation)} (dans ${days} jours)`);
    }
    if (predictions.fertileWindow) {
      const startDays = Math.ceil((predictions.fertileWindow.start - new Date()) / (1000 * 60 * 60 * 24));
      const endDays = Math.ceil((predictions.fertileWindow.end - new Date()) / (1000 * 60 * 60 * 24));
      console.log(`   Fenetre fertile  : ${formatShortDate(predictions.fertileWindow.start)} -> ${formatShortDate(predictions.fertileWindow.end)}`);
      console.log(`                     (${startDays} a ${endDays} jours)`);
    }
  }
  console.log('');
}

function cmdPredict(data, filePath, options) {
  const predictions = cycleUtils.getPredictions(data);
  const cycleStats = cycleUtils.calculateCycleStats(data.periods);
  
  if (options.json) {
    console.log(JSON.stringify({
      predictions: predictions ? {
        nextPeriod: predictions.nextPeriod ? formatShortDate(predictions.nextPeriod) : null,
        ovulation: predictions.ovulation ? formatShortDate(predictions.ovulation) : null,
        fertileWindow: predictions.fertileWindow ? {
          start: formatShortDate(predictions.fertileWindow.start),
          end: formatShortDate(predictions.fertileWindow.end),
        } : null,
      } : null,
      cycleStats,
    }, null, 2));
    return;
  }
  
  if (!predictions) {
    console.log('\n Aucune periode enregistree. Impossible de faire des predictions.');
    console.log('   Utilisez "add-period" pour enregistrer une periode.');
    return;
  }

  console.log('\n PRDICTIONS DU CYCLE');
  console.log('='.repeat(50));
  console.log(`   Duree moyenne du cycle : ${cycleStats.averageCycleLength || data.settings.averageCycleLength} jours`);
  console.log(`   Regularite              : ${cycleStats.regularity || 'N/A'}`);
  console.log('');
  console.log(`   Prochaines regles : ${predictions.nextPeriod ? formatDate(predictions.nextPeriod) : 'N/A'}`);
  console.log(`   Ovulation        : ${predictions.ovulation ? formatDate(predictions.ovulation) : 'N/A'}`);
  if (predictions.fertileWindow) {
    console.log(`   Fenetre fertile  : ${formatShortDate(predictions.fertileWindow.start)} -> ${formatShortDate(predictions.fertileWindow.end)}`);
  }
  console.log('');
}

function cmdAddPeriod(data, filePath, commandArgs, options) {
  const { options: flags } = parseCommandArgs(commandArgs);
  
  let startDate = flags.start ? parseDate(flags.start) : null;
  let endDate = flags.end ? parseDate(flags.end) : null;
  let flowLevel = flags.flow || 'medium';
  
  if (!startDate) {
    console.error('La date de debut est obligatoire.');
    console.log('Usage: mycycle add-period --start YYYY-MM-DD [--end YYYY-MM-DD] [--flow light|medium|heavy|spotting]');
    exit(1);
  }
  
  startDate = datesUtils.startOfDay(startDate);
  if (endDate) {
    endDate = datesUtils.startOfDay(endDate);
  }
  
  if (endDate && startDate > endDate) {
    console.error('La date de fin doit etre apres la date de debut.');
    exit(1);
  }
  
  const validFlows = ['light', 'medium', 'heavy', 'spotting'];
  if (!validFlows.includes(flowLevel)) {
    console.error(`Niveau de flux invalide : ${flowLevel}`);
    console.log(`Valides : ${validFlows.join(', ')}`);
    exit(1);
  }
  
  const newPeriod = {
    id: Date.now().toString(),
    startDate: startDate.toISOString(),
    endDate: endDate ? endDate.toISOString() : null,
    flowLevel,
    createdAt: new Date().toISOString(),
  };
  
  // BLOQUANT : aucune période ne peut chevaucher une période existante
  // (sinon les règles se cumuleraient sur un même jour et fausseraient
  // le calcul des prochaines règles).
  if (cycleUtils.periodsOverlap(data.periods, newPeriod.startDate, newPeriod.endDate)) {
    console.error('Refus : cette periode chevauche une periode existante (regles deja enregistrees sur ces jours).');
    exit(1);
  }

  data.periods.push(newPeriod);
  data.periods.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  
  saveData(filePath, data);
  
  if (options.json) {
    console.log(JSON.stringify(newPeriod, null, 2));
  } else {
    console.log('\n Periode ajoutee avec succes !');
    console.log(`   Debut     : ${formatDate(newPeriod.startDate)}`);
    console.log(`   Fin       : ${newPeriod.endDate ? formatDate(newPeriod.endDate) : 'En cours'}`);
    console.log(`   Flux      : ${formatFlowLevel(newPeriod.flowLevel)}`);
    console.log(`   ID        : ${newPeriod.id}`);
  }
}

function cmdAddSymptom(data, filePath, commandArgs, options) {
  const { options: flags } = parseCommandArgs(commandArgs);
  
  let date = flags.date ? parseDate(flags.date) : null;
  let type = flags.type || null;
  let severity = flags.severity || 'medium';
  let notes = flags.notes || '';
  
  if (!date) {
    console.error('La date est obligatoire.');
    console.log('Usage: mycycle add-symptom --date YYYY-MM-DD --type <symptom> [--severity mild|medium|severe] [--notes "..."]');
    exit(1);
  }
  if (!type) {
    console.error('Le type de symptome est obligatoire.');
    console.log('Symptomes disponibles :');
    const symptoms = constants?.ALL_SYMPTOMS || [];
    symptoms.forEach(s => console.log(`   - ${s.id} (${s.name})`));
    exit(1);
  }
  
  date = datesUtils.startOfDay(date);
  
  const validSeverities = ['mild', 'medium', 'severe'];
  if (!validSeverities.includes(severity)) {
    console.error(`Niveau de severite invalide : ${severity}`);
    console.log(`Valides : ${validSeverities.join(', ')}`);
    exit(1);
  }
  
  const newSymptom = {
    id: Date.now().toString(),
    date: date.toISOString(),
    type,
    severity,
    notes,
    createdAt: new Date().toISOString(),
  };
  
  data.symptoms.push(newSymptom);
  data.symptoms.sort((a, b) => new Date(b.date) - new Date(a.date));
  
  saveData(filePath, data);
  
  if (options.json) {
    console.log(JSON.stringify(newSymptom, null, 2));
  } else {
    console.log('\n Symptome ajoute avec succes !');
    console.log(`   Date      : ${formatDate(newSymptom.date)}`);
    console.log(`   Type      : ${formatSymptomName(newSymptom.type)} (${newSymptom.type})`);
    console.log(`   Severite  : ${formatSeverity(newSymptom.severity)}`);
    if (newSymptom.notes) {
      console.log(`   Notes     : ${newSymptom.notes}`);
    }
    console.log(`   ID        : ${newSymptom.id}`);
  }
}

function cmdList(data, filePath, commandArgs, options) {
  const type = commandArgs[0];
  
  if (!type || (type !== 'periods' && type !== 'symptoms')) {
    console.log('\nUsage: mycycle list <periods|symptoms>');
    return;
  }
  
  if (type === 'periods') {
    if (options.json) {
      console.log(JSON.stringify(data.periods, null, 2));
      return;
    }
    
    console.log('\n LISTE DES PERIODES');
    console.log('='.repeat(70));
    if (data.periods.length === 0) {
      console.log('   Aucune periode enregistree.');
      return;
    }
    
    data.periods.forEach((period, index) => {
      const start = formatDate(period.startDate);
      const end = period.endDate ? formatDate(period.endDate) : 'En cours';
      const duration = period.endDate ? datesUtils.daysBetween(period.startDate, period.endDate) + 1 : '?';
      console.log(`   ${index + 1}. ${start} -> ${end} (${duration} jours)`);
      console.log(`      Flux: ${formatFlowLevel(period.flowLevel)} | ID: ${period.id}`);
    });
  } else if (type === 'symptoms') {
    if (options.json) {
      console.log(JSON.stringify(data.symptoms, null, 2));
      return;
    }
    
    console.log('\n LISTE DES SYMPTOMES');
    console.log('='.repeat(70));
    if (data.symptoms.length === 0) {
      console.log('   Aucun symptome enregistre.');
      return;
    }
    
    data.symptoms.forEach((symptom, index) => {
      const date = formatShortDate(symptom.date);
      const name = formatSymptomName(symptom.type);
      console.log(`   ${index + 1}. ${date} - ${name} (${symptom.type})`);
      console.log(`      Severite: ${formatSeverity(symptom.severity)}`);
      if (symptom.notes) {
        console.log(`      Notes: ${symptom.notes}`);
      }
      console.log(`      ID: ${symptom.id}`);
    });
  }
  console.log('');
}

function cmdStats(data, filePath, commandArgs, options) {
  const cycleStats = cycleUtils.calculateCycleStats(data.periods);
  const symptomStats = cycleUtils.calculateSymptomStats(data.symptoms);
  
  if (options.json) {
    console.log(JSON.stringify({
      cycle: cycleStats,
      symptoms: symptomStats,
      settings: data.settings,
    }, null, 2));
    return;
  }
  
  console.log('\n STATISTIQUES');
  console.log('='.repeat(70));
  
  console.log('\n   CYCLE MENSTRUEL');
  console.log('   ' + '-'.repeat(66));
  console.log(`   Nombre de periodes enregistrees : ${data.periods.length}`);
  console.log(`   Duree moyenne du cycle          : ${cycleStats.averageCycleLength || 'N/A'} jours`);
  console.log(`   Duree moyenne des regles         : ${cycleStats.averagePeriodLength || 'N/A'} jours`);
  console.log(`   Regularite                       : ${cycleStats.regularity || 'N/A'}`);
  
  if (cycleStats.lastPeriod) {
    const lastStart = formatShortDate(cycleStats.lastPeriod.startDate);
    const lastEnd = cycleStats.lastPeriod.endDate ? formatShortDate(cycleStats.lastPeriod.endDate) : 'En cours';
    console.log(`   Derniere periode                : ${lastStart} -> ${lastEnd}`);
  }
  
  console.log('\n   SYMPTOMES');
  console.log('   ' + '-'.repeat(66));
  console.log(`   Total des symptomes              : ${symptomStats.total}`);
  console.log(`   Par severite :`);
  for (const [severity, count] of Object.entries(symptomStats.bySeverity)) {
    console.log(`      ${formatSeverity(severity)}: ${count}`);
  }
  
  if (symptomStats.mostCommon.length > 0) {
    console.log(`   Symptomes les plus frequents :`);
    symptomStats.mostCommon.forEach(({ type, count }) => {
      console.log(`      ${formatSymptomName(type)}: ${count} fois`);
    });
  }
  
  console.log('');
}

function cmdExport(data, filePath, commandArgs, options) {
  const exportPath = commandArgs[0] || filePath;
  saveData(exportPath, data);
  console.log(` Donnees exportees vers : ${resolve(exportPath)}`);
}

function cmdImport(data, filePath, commandArgs, options) {
  const importPath = commandArgs[0];
  
  if (!importPath) {
    console.error('Chemin du fichier a importer obligatoire.');
    console.log('Usage: mycycle import <file>');
    exit(1);
  }
  
  if (!existsSync(importPath)) {
    console.error(`Fichier introuvable : ${importPath}`);
    exit(1);
  }
  
  try {
    const raw = readFileSync(importPath, 'utf-8');
    const importedData = JSON.parse(raw);
    
    if (!importedData.periods || !importedData.symptoms || !importedData.settings) {
      console.error('Format de fichier invalide. Attendu : { periods: [...], symptoms: [...], settings: {...} }');
      exit(1);
    }
    
    saveData(filePath, importedData);
    console.log(` Donnees importees depuis : ${resolve(importPath)}`);
    console.log(`   Periodes: ${importedData.periods.length} | Symptomes: ${importedData.symptoms.length}`);
  } catch (error) {
    console.error(`Erreur lors de l import : ${error.message}`);
    exit(1);
  }
}

function cmdSettings(data, filePath, commandArgs, options) {
  if (options.json) {
    console.log(JSON.stringify(data.settings, null, 2));
    return;
  }
  
  console.log('\n PARAMETRES');
  console.log('='.repeat(70));
  console.log(`   Duree moyenne du cycle      : ${data.settings.averageCycleLength} jours`);
  console.log(`   Duree moyenne des regles     : ${data.settings.averagePeriodLength} jours`);
  console.log(`   Dernier debut de periode     : ${data.settings.lastPeriodStart ? formatDate(data.settings.lastPeriodStart) : 'Non defini'}`);
  console.log(`   Notifications activees       : ${data.settings.notificationsEnabled ? 'Oui' : 'Non'}`);
  console.log(`   Mode sombre                  : ${data.settings.darkMode ? 'Oui' : 'Non'}`);
  console.log('');
  
  if (commandArgs.length > 0) {
    const { options: flags } = parseCommandArgs(commandArgs);
    const setting = Object.keys(flags)[0];
    const value = flags[setting];
    
    if (setting && value !== undefined && value !== true) {
      const numValue = Number(value);
      data.settings[setting] = !isNaN(numValue) ? numValue : value === 'true' ? true : value === 'false' ? false : value;
      saveData(filePath, data);
      console.log(` Parametre "${setting}" mis a jour : ${value}`);
    } else {
      console.log('   Pour modifier un parametre : mycycle settings <key> <value>');
      console.log('   Exemple: mycycle settings averageCycleLength 30');
    }
  }
}

function cmdClear(data, filePath, commandArgs, options) {
  if (!options.force) {
    console.error(' Cette commande va supprimer toutes vos donnees !');
    console.log('   Pour confirmer, utilisez : mycycle clear --force');
    exit(1);
  }
  
  saveData(filePath, JSON.parse(JSON.stringify(DEFAULT_DATA)));
  console.log(' Toutes les donnees ont ete supprimees.');
}

// =============================================================================
// Point d'entree principal
// =============================================================================

async function main() {
  await loadUtils();
  
  const { globalOptions, command, commandArgs } = parseArguments(argv);
  
  if (globalOptions.help) {
    printHelp();
    return;
  }
  if (globalOptions.version) {
    printVersion();
    return;
  }
  
  // Si pas de commande, afficher l'aide
  if (!command) {
    printHelp();
    return;
  }
  
  // Determiner le chemin du fichier de donnees
  const filePath = globalOptions.file || getDefaultDataPath();
  let data = loadData(filePath);
  
  // Normaliser les donnees (comme dans l'app web)
  data = {
    periods: (data.periods || []).map((p) => ({
      ...p,
      flowLevel: (p.flowLevel || 'medium').toLowerCase(),
    })),
    symptoms: (data.symptoms || []).map((s) => ({
      ...s,
      severity: (s.severity || 'medium').toLowerCase(),
    })),
    settings: { ...DEFAULT_DATA.settings, ...(data.settings || {}) },
  };
  
  // Appliquer les options globales aux options de commande
  const commandOptions = { ...globalOptions };
  delete commandOptions.file;
  
  switch (command) {
    case 'today':
      cmdToday(data, filePath, commandOptions);
      break;
    case 'predict':
      cmdPredict(data, filePath, commandOptions);
      break;
    case 'add-period':
      cmdAddPeriod(data, filePath, commandArgs, commandOptions);
      break;
    case 'add-symptom':
      cmdAddSymptom(data, filePath, commandArgs, commandOptions);
      break;
    case 'list':
      cmdList(data, filePath, commandArgs, commandOptions);
      break;
    case 'stats':
      cmdStats(data, filePath, commandArgs, commandOptions);
      break;
    case 'export':
      cmdExport(data, filePath, commandArgs, commandOptions);
      break;
    case 'import':
      cmdImport(data, filePath, commandArgs, commandOptions);
      break;
    case 'settings':
      cmdSettings(data, filePath, commandArgs, commandOptions);
      break;
    case 'clear':
      cmdClear(data, filePath, commandArgs, commandOptions);
      break;
    default:
      console.error(`Commande inconnue : ${command}`);
      console.log('Tapez "node cli/mycycle.js --help" pour voir les commandes disponibles.');
      exit(1);
  }
}

main().catch((error) => {
  console.error('Erreur inattendue :', error.message);
  exit(1);
});
