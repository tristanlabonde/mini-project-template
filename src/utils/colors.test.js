import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hexToRgb, rgbToHex, shadeColor } from './colors.js';

test('hexToRgb convertit les hex 6 digits', () => {
  assert.deepEqual(hexToRgb('#ff6b9d'), [255, 107, 157]);
  assert.deepEqual(hexToRgb('3498db'), [52, 152, 219]);
  assert.throws(() => hexToRgb('#ff6b9'), /invalide/);
  assert.throws(() => hexToRgb('noir'), /invalide/);
});

test('rgbToHex est l’inverse de hexToRgb', () => {
  assert.equal(rgbToHex([255, 107, 157]), '#ff6b9d');
  assert.equal(rgbToHex(hexToRgb('#2ecc71')), '#2ecc71');
});

test('shadeColor assombrit avec un pourcentage négatif', () => {
  const darker = shadeColor('#ff6b9d', -12);
  const [r, g, b] = hexToRgb(darker);
  assert.ok(r < 255 && g < 107 && b < 157, 'chaque composante diminue');
});

test('shadeColor éclaircit avec un pourcentage positif et borne à 255', () => {
  const lighter = shadeColor('#ff6b9d', 50);
  const [r, g, b] = hexToRgb(lighter);
  assert.equal(r, 255);
  assert.ok(g > 107 && b > 157);
  assert.equal(shadeColor('#ffffff', 50), '#ffffff');
  assert.equal(shadeColor('#000000', -50), '#000000');
});
