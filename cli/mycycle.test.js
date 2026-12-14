// Tests d'intégration de la CLI : on exécute le vrai binaire
// `node cli/mycycle.js` dans un sous-processus avec un fichier de
// données temporaire (--file), puis on vérifie stdout / code de sortie.
import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.resolve(__dirname, 'mycycle.js');

let tmpDir;
let dataFile;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mycycle-cli-'));
  dataFile = path.join(tmpDir, 'data.json');
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

/** Exécute la CLI et retourne { stdout, code } (code 0 attendu par défaut). */
function run(args, { expectFail = false } = {}) {
  try {
    const stdout = execFileSync('node', [CLI, '--file', dataFile, ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    if (expectFail) assert.fail(`attendu un échec, reçu code 0: ${args.join(' ')}`);
    return { stdout, code: 0 };
  } catch (err) {
    if (!expectFail) throw err;
    return { stdout: err.stdout?.toString() ?? '', stderr: err.stderr?.toString() ?? '', code: err.status };
  }
}

function runJson(args) {
  const { stdout } = run(['--json', ...args]);
  return JSON.parse(stdout);
}

describe('CLI - options globales', () => {
  test('--help affiche l aide et sort en 0', () => {
    const { stdout, code } = run(['--help']);
    assert.equal(code, 0);
    assert.match(stdout, /MyCycle CLI/);
    assert.match(stdout, /add-period/);
  });

  test('--version affiche la version', () => {
    const { stdout } = run(['--version']);
    assert.match(stdout, /v1\.0\.0/);
  });

  test('commande inconnue sort en erreur', () => {
    const { code, stderr } = run(['bidule'], { expectFail: true });
    assert.equal(code, 1);
    assert.match(stderr, /Commande inconnue/);
  });
});

describe('CLI - add-period', () => {
  test('ajoute une période et la persiste dans le fichier', () => {
    const { stdout } = run(['add-period', '--start', '2025-11-01', '--end', '2025-11-05', '--flow', 'heavy']);
    assert.match(stdout, /Periode ajoutee/);
    const onDisk = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    assert.equal(onDisk.periods.length, 1);
    assert.equal(onDisk.periods[0].flowLevel, 'heavy');
    // startOfDay en local puis toISOString : comparer en re-parsant en local
    const start = new Date(onDisk.periods[0].startDate);
    const end = new Date(onDisk.periods[0].endDate);
    assert.equal(start.getFullYear(), 2025);
    assert.equal(start.getMonth(), 10); // novembre
    assert.equal(start.getDate(), 1);
    assert.equal(end.getDate(), 5);
  });

  test('refuse une période qui chevauche une existante (exit 1, aucun cumul)', () => {
    run(['add-period', '--start', '2025-11-01', '--end', '2025-11-05']);
    const { code, stderr } = run(['add-period', '--start', '2025-11-03', '--end', '2025-11-07'], { expectFail: true });
    assert.equal(code, 1);
    assert.match(stderr, /chevauche/);
    const onDisk = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    assert.equal(onDisk.periods.length, 1, 'la période qui chevauche ne doit pas être ajoutée');
  });

  test('refuse aussi un jour isolé déjà couvert par une période', () => {
    run(['add-period', '--start', '2025-11-01', '--end', '2025-11-05']);
    const { code } = run(['add-period', '--start', '2025-11-03'], { expectFail: true });
    assert.equal(code, 1);
  });

  test('--json retourne la période créée en JSON', () => {
    const period = runJson(['add-period', '--start', '2025-11-01']);
    assert.equal(period.flowLevel, 'medium'); // défaut
    assert.equal(period.endDate, null);
    assert.ok(period.id);
  });

  test('échoue sans --start', () => {
    const { code, stderr } = run(['add-period'], { expectFail: true });
    assert.equal(code, 1);
    assert.match(stderr, /date de debut est obligatoire/);
  });

  test('échoue si fin < début', () => {
    const { code, stderr } = run(['add-period', '--start', '2025-11-10', '--end', '2025-11-05'], { expectFail: true });
    assert.equal(code, 1);
    assert.match(stderr, /apres la date de debut/);
  });

  test('échoue avec un flux invalide', () => {
    const { code, stderr } = run(['add-period', '--start', '2025-11-01', '--flow', 'tsunami'], { expectFail: true });
    assert.equal(code, 1);
    assert.match(stderr, /Niveau de flux invalide/);
  });

  test('échoue avec un format de date invalide', () => {
    const { code, stderr } = run(['add-period', '--start', '32/13/2025abc'], { expectFail: true });
    assert.equal(code, 1);
    assert.match(stderr, /Format de date invalide/);
  });
});

describe('CLI - add-symptom', () => {
  test('ajoute un symptôme valide', () => {
    run(['add-symptom', '--date', '2025-11-02', '--type', 'cramps', '--severity', 'severe', '--notes', 'fortes']);
    const onDisk = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    assert.equal(onDisk.symptoms.length, 1);
    assert.equal(onDisk.symptoms[0].type, 'cramps');
    assert.equal(onDisk.symptoms[0].severity, 'severe');
    assert.equal(onDisk.symptoms[0].notes, 'fortes');
  });

  test('échoue sans --date', () => {
    const { code, stderr } = run(['add-symptom', '--type', 'cramps'], { expectFail: true });
    assert.equal(code, 1);
    assert.match(stderr, /date est obligatoire/);
  });

  test('échoue sans --type', () => {
    const { code, stderr } = run(['add-symptom', '--date', '2025-11-02'], { expectFail: true });
    assert.equal(code, 1);
    assert.match(stderr, /type de symptome est obligatoire/);
  });

  test('échoue avec une sévérité invalide', () => {
    const { code, stderr } = run(['add-symptom', '--date', '2025-11-02', '--type', 'cramps', '--severity', '3'], { expectFail: true });
    assert.equal(code, 1);
    assert.match(stderr, /Niveau de severite invalide/);
  });
});

describe('CLI - list', () => {
  test('list periods vide', () => {
    const { stdout } = run(['list', 'periods']);
    assert.match(stdout, /Aucune periode/);
  });

  test('list periods --json retourne le tableau des périodes', () => {
    run(['add-period', '--start', '2025-11-01', '--end', '2025-11-05']);
    const periods = runJson(['list', 'periods']);
    assert.equal(periods.length, 1);
  });

  test('list symptoms --json après ajout', () => {
    run(['add-symptom', '--date', '2025-11-02', '--type', 'headache']);
    const symptoms = runJson(['list', 'symptoms']);
    assert.equal(symptoms.length, 1);
    assert.equal(symptoms[0].type, 'headache');
    assert.equal(symptoms[0].severity, 'medium'); // défaut
  });

  test('list avec un type invalide affiche l usage', () => {
    const { stdout } = run(['list', 'bidule']);
    assert.match(stdout, /Usage: mycycle list/);
  });
});

describe('CLI - stats / predict / today', () => {
  test('stats --json sur données vides', () => {
    const stats = runJson(['stats']);
    assert.equal(stats.cycle.totalPeriods ?? stats.cycle.periods?.length ?? 0, 0);
    assert.equal(stats.symptoms.total, 0);
    assert.ok(stats.settings);
  });

  test('predict --json avec une période calcule ovulation et fenêtre fertile', () => {
    run(['add-period', '--start', '2025-11-01', '--end', '2025-11-05']);
    const out = runJson(['predict']);
    assert.ok(out.predictions.nextPeriod);
    assert.ok(out.predictions.ovulation);
    assert.ok(out.predictions.fertileWindow.start);
    assert.ok(out.predictions.fertileWindow.end);
  });

  test('predict sans période exporte predictions à null', () => {
    const out = runJson(['predict']);
    assert.equal(out.predictions, null);
  });

  test('today --json retourne un jour de cycle et une phase', () => {
    run(['add-period', '--start', '2025-11-01', '--end', '2025-11-05']);
    const out = runJson(['today']);
    assert.equal(typeof out.cycleDay, 'number');
    assert.ok(out.phase);
  });
});

describe('CLI - settings', () => {
  test('affiche les paramètres par défaut en JSON', () => {
    const settings = runJson(['settings']);
    assert.equal(settings.averageCycleLength, 28);
    assert.equal(settings.averagePeriodLength, 5);
  });

  test('modifie un paramètre et le persiste', () => {
    run(['settings', '--averageCycleLength', '30']);
    const settings = runJson(['settings']);
    assert.equal(settings.averageCycleLength, 30);
  });
});

describe('CLI - export / import', () => {
  test('export écrit un fichier rechargeable, import le restaure ailleurs', () => {
    run(['add-period', '--start', '2025-11-01', '--end', '2025-11-05']);
    run(['add-symptom', '--date', '2025-11-02', '--type', 'cramps']);
    const exportPath = path.join(tmpDir, 'backup.json');
    run(['export', exportPath]);
    assert.ok(fs.existsSync(exportPath));

    // Nouveau fichier de données vide, puis import
    const otherFile = path.join(tmpDir, 'other.json');
    execFileSync('node', [CLI, '--file', otherFile, 'import', exportPath], { encoding: 'utf8' });
    const other = JSON.parse(fs.readFileSync(otherFile, 'utf8'));
    assert.equal(other.periods.length, 1);
    assert.equal(other.symptoms.length, 1);
  });

  test('import échoue si le fichier n existe pas', () => {
    const { code, stderr } = run(['import', path.join(tmpDir, 'nope.json')], { expectFail: true });
    assert.equal(code, 1);
    assert.match(stderr, /Fichier introuvable/);
  });

  test('import échoue sur un format invalide', () => {
    const bad = path.join(tmpDir, 'bad.json');
    fs.writeFileSync(bad, JSON.stringify({ hello: 'world' }));
    const { code, stderr } = run(['import', bad], { expectFail: true });
    assert.equal(code, 1);
    assert.match(stderr, /Format de fichier invalide/);
  });
});

describe('CLI - clear', () => {
  test('refuse sans --force', () => {
    const { code, stderr } = run(['clear'], { expectFail: true });
    assert.equal(code, 1);
    assert.match(stderr, /supprimer toutes vos donnees/);
  });

  test('--force remet les données à zéro', () => {
    run(['add-period', '--start', '2025-11-01']);
    run(['clear', '--force']);
    const onDisk = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    assert.equal(onDisk.periods.length, 0);
    assert.equal(onDisk.symptoms.length, 0);
    assert.equal(onDisk.settings.averageCycleLength, 28);
  });
});
