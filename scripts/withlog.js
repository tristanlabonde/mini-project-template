#!/usr/bin/env node
// ============================================================
// withlog — wrapper qui loggue AUTOMATIQUEMENT une commande dans
// devlog/checks/ + devlog/LOG.md, quoi qu'il arrive.
//
//   node scripts/withlog.js <label> <commande...>
//
// Utilisé dans package.json pour build/test/cli/preview :
// chaque `npm run build` alimente donc devlog/ sans action manuelle.
// ============================================================

import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DEVLOG = path.join(ROOT, 'devlog');
const CHECKS = path.join(DEVLOG, 'checks');
const LOG = path.join(DEVLOG, 'LOG.md');
fs.mkdirSync(CHECKS, { recursive: true });

const ts = () => new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const slug = (s) =>
  String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'x';

function gitInfo() {
  try {
    const branch = execSync('git branch --show-current', { cwd: ROOT }).toString().trim();
    const sha = execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim();
    return `${branch || 'detached'}@${sha}`;
  } catch {
    return 'no-git';
  }
}

function appendLog(line) {
  const header = fs.existsSync(LOG) ? '' : '# Devlog MyCycle\n\n';
  fs.appendFileSync(LOG, `${header}${line}\n`);
}

const label = slug(process.argv[2] || 'cmd');
const cmd = process.argv.slice(3);
if (cmd.length === 0) {
  console.error('usage: node scripts/withlog.js <label> <commande...>');
  process.exit(2);
}

const start = Date.now();
const res = spawnSync(cmd[0], cmd.slice(1), { cwd: ROOT, encoding: 'utf8' });
const secs = ((Date.now() - start) / 1000).toFixed(1);
const code = res.status ?? 1;
const output = `${res.stdout || ''}${res.stderr || ''}`;

// affiche la sortie en live (comportement normal de la commande)
process.stdout.write(res.stdout || '');
process.stderr.write(res.stderr || '');

// sauvegarde le check + log
const file = path.join(CHECKS, `${ts()}-${label}.txt`);
fs.writeFileSync(
  file,
  `# check(auto): ${label}\n# cmd: ${cmd.join(' ')}\n# exit: ${code} (${secs}s)\n# date: ${new Date().toISOString()}\n# branche: ${gitInfo()}\n\n${output.trim().split('\n').slice(-80).join('\n')}\n`
);
const status = code === 0 ? '✅' : '❌';
appendLog(`- [${ts()}] \`${gitInfo()}\` ${status} **check auto \`${label}\`** \`${cmd.join(' ')}\` (exit ${code}, ${secs}s) — [détail](checks/${path.basename(file)})`);

process.exit(code);
