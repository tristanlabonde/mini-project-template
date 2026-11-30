import { test } from 'node:test';
import assert from 'node:assert/strict';
import { csvCell, toCsv, periodsToCsv, symptomsToCsv } from './csv.js';

test('csvCell échappe guillemets, virgules et retours à la ligne', () => {
  assert.equal(csvCell('abc'), 'abc');
  assert.equal(csvCell('a,b'), '"a,b"');
  assert.equal(csvCell('il dit "oui"'), '"il dit ""oui"""');
  assert.equal(csvCell('ligne1\nligne2'), '"ligne1\nligne2"');
  assert.equal(csvCell(null), '');
  assert.equal(csvCell(undefined), '');
  assert.equal(csvCell(42), '42');
});

test('toCsv produit un en-tête + des lignes séparées par CRLF', () => {
  const csv = toCsv(['a', 'b'], [[1, 2], [3, 'x,y']]);
  const lines = csv.replace(/^﻿/, '').split('\r\n');
  assert.equal(lines[0], 'a,b');
  assert.equal(lines[1], '1,2');
  assert.equal(lines[2], '3,"x,y"');
});

test('periodsToCsv trie par date et calcule la durée', () => {
  const csv = periodsToCsv([
    { id: '2', startDate: '2026-11-25', endDate: '2026-11-29', flowLevel: 'heavy' },
    { id: '1', startDate: '2026-10-28', endDate: '2026-11-01', flowLevel: 'light' },
  ]);
  const lines = csv.replace(/^﻿/, '').trim().split('\r\n');
  assert.equal(lines[0], 'id,date_debut,date_fin,duree_jours,flux');
  assert.equal(lines[1], '1,2026-10-28,2026-11-01,5,Léger');
  assert.equal(lines[2], '2,2026-11-25,2026-11-29,5,Abondant');
});

test('symptomsToCsv résout les noms français et trie par date décroissante', () => {
  const csv = symptomsToCsv([
    { id: 's1', date: '2026-11-20', type: 'cramps', severity: 'severe', notes: 'fortes, "oui"' },
    { id: 's2', date: '2026-11-27', type: 'fatigue', severity: 'mild', notes: '' },
  ]);
  const lines = csv.replace(/^﻿/, '').trim().split('\r\n');
  assert.equal(lines[0], 'id,date,symptome,categorie,intensite,notes');
  assert.equal(lines[1], 's2,2026-11-27,Fatigue,physical,Léger,');
  assert.equal(lines[2], 's1,2026-11-20,Douleurs abdominales,physical,Sévère,"fortes, ""oui"""');
});
