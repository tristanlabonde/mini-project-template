// ============================================================
// Persistance de la CLI : fichier JSON sur disque.
// Même schéma de données que l'export de l'app web, donc les
// deux outils sont interchangeables (import/export de fichiers).
// ============================================================

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { EMPTY_DATA, normalizeData } from '../src/utils/storage.js';

/** Fichier de données par défaut : ~/.mycycle/data.json */
export function defaultDataFile() {
  return path.join(os.homedir(), '.mycycle', 'data.json');
}

/**
 * Charge les données depuis `file`.
 * Retourne EMPTY_DATA si le fichier n'existe pas.
 * Lance une erreur si le fichier existe mais est invalide.
 */
export function loadData(file) {
  if (!fs.existsSync(file)) return structuredClone(EMPTY_DATA);
  const raw = fs.readFileSync(file, 'utf8');
  if (!raw.trim()) return structuredClone(EMPTY_DATA);
  return normalizeData(JSON.parse(raw));
}

/** Écrit `data` dans `file` (JSON pretty, dossier créé si besoin). */
export function saveData(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(normalizeData(data), null, 2) + '\n', 'utf8');
}

/** Supprime le fichier de données (reset). */
export function removeDataFile(file) {
  if (fs.existsSync(file)) fs.unlinkSync(file);
}
