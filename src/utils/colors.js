// ============================================================
// Utilitaires couleur (pur, testables) : assombrir/éclaircir un hex.
// ============================================================

/** Convertit '#rrggbb' en [r, g, b]. Lance une erreur si le format est invalide. */
export function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) throw new Error(`Couleur hex invalide: ${hex}`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Convertit [r, g, b] en '#rrggbb'. */
export function rgbToHex([r, g, b]) {
  const to = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

/**
 * Assombrit (percent < 0) ou éclaircit (percent > 0) une couleur hex.
 * Ex: shadeColor('#ff6b9d', -12) -> version plus foncée pour --primary-dark.
 */
export function shadeColor(hex, percent) {
  const [r, g, b] = hexToRgb(hex);
  const t = percent < 0 ? 0 : 255;
  const p = Math.abs(percent) / 100;
  return rgbToHex([r + (t - r) * p, g + (t - g) * p, b + (t - b) * p]);
}
