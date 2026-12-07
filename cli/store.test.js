// Tests unitaires de la persistance CLI (cli/store.js)
import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { defaultDataFile, loadData, saveData, removeDataFile } from './store.js';
import { EMPTY_DATA as EMPTY } from '../src/utils/storage.js';

let tmpDir;
let dataFile;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mycycle-store-'));
  dataFile = path.join(tmpDir, 'data.json');
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe('store.js - defaultDataFile()', () => {
  test('retourne un chemin dans le dossier .mycycle du HOME', () => {
    const file = defaultDataFile();
    assert.ok(file.includes('.mycycle'));
    assert.ok(file.endsWith('data.json'));
  });
});

describe('store.js - loadData()', () => {
  test('retourne EMPTY_DATA si le fichier n existe pas', () => {
    const data = loadData(dataFile);
    assert.deepEqual(data, EMPTY);
  });

  test('retourne EMPTY_DATA si le fichier est vide', () => {
    fs.writeFileSync(dataFile, '   \n');
    const data = loadData(dataFile);
    assert.deepEqual(data, EMPTY);
  });

  test('charge et normalise un fichier valide', () => {
    fs.writeFileSync(dataFile, JSON.stringify({
      periods: [{ id: '1', startDate: '2025-11-01T00:00:00.000Z' }],
      symptoms: [],
    }));
    const data = loadData(dataFile);
    assert.equal(data.periods.length, 1);
    assert.equal(data.periods[0].id, '1');
    // settings par défaut fusionnés par normalizeData
    assert.ok(data.settings);
    assert.equal(typeof data.settings.averageCycleLength, 'number');
  });

  test('lance une erreur si le JSON est invalide', () => {
    fs.writeFileSync(dataFile, '{ pas du json');
    assert.throws(() => loadData(dataFile), SyntaxError);
  });
});

describe('store.js - saveData()', () => {
  test('écrit le fichier en créant le dossier si besoin', () => {
    const nested = path.join(tmpDir, 'sous', 'dossier', 'data.json');
    saveData(nested, { periods: [], symptoms: [], settings: { averageCycleLength: 30 } });
    assert.ok(fs.existsSync(nested));
    const written = JSON.parse(fs.readFileSync(nested, 'utf8'));
    assert.equal(written.settings.averageCycleLength, 30);
  });

  test('le fichier écrit est rechargeable via loadData (aller-retour)', () => {
    const data = { periods: [{ id: 'p1', startDate: '2025-11-01T00:00:00.000Z', flowLevel: 'heavy' }], symptoms: [] };
    saveData(dataFile, data);
    const reloaded = loadData(dataFile);
    assert.equal(reloaded.periods.length, 1);
    assert.equal(reloaded.periods[0].flowLevel, 'heavy');
  });
});

describe('store.js - removeDataFile()', () => {
  test('supprime un fichier existant', () => {
    saveData(dataFile, EMPTY);
    assert.ok(fs.existsSync(dataFile));
    removeDataFile(dataFile);
    assert.ok(!fs.existsSync(dataFile));
  });

  test('ne plante pas si le fichier n existe pas', () => {
    assert.doesNotThrow(() => removeDataFile(path.join(tmpDir, 'inexistant.json')));
  });
});
