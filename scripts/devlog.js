#!/usr/bin/env node
// ============================================================
// devlog — système de feedback développeur pour MyCycle.
//
// Commandes :
//   node scripts/devlog.js log <message>            # append dans devlog/LOG.md
//   node scripts/devlog.js check <name> <cmd...>     # exécute cmd, sauve le résultat
//                                                    # dans devlog/checks/<ts>-<name>.txt
//   node scripts/devlog.js shot <name> <url> [w] [h] # screenshot headless -> devlog/screenshots/
//   node scripts/devlog.js report                    # génère devlog/index.html (galerie + logs + checks)
//   node scripts/devlog.js status                    # résumé affiché dans le terminal
//
// Tout est committé : devlog/ est le "carnet de bord" visible du projet.
// ============================================================

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execSync, execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DEVLOG = path.join(ROOT, 'devlog');
const SHOTS = path.join(DEVLOG, 'screenshots');
const CHECKS = path.join(DEVLOG, 'checks');
const LOG = path.join(DEVLOG, 'LOG.md');

for (const d of [DEVLOG, SHOTS, CHECKS]) fs.mkdirSync(d, { recursive: true });

const slug = (s) =>
  String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'x';

const ts = () => new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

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
  const header = fs.existsSync(LOG)
    ? ''
    : '# Devlog MyCycle\n\nJournal de bord du développement (généré par `scripts/devlog.js`).\n\n';
  fs.appendFileSync(LOG, `${header}${line}\n`);
}

function logCmd(message) {
  const line = `- [${ts()}] \`${gitInfo()}\` ${message}`;
  appendLog(line);
  console.log(`📝 ${line}`);
}

function checkCmd(name, cmdParts) {
  const cmd = cmdParts.join(' ');
  const label = slug(name);
  let code = 0;
  let output = '';
  const start = Date.now();
  try {
    output = execSync(cmd, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000 }).toString();
  } catch (err) {
    code = err.status ?? 1;
    output = `${err.stdout || ''}${err.stderr || ''}`;
  }
  const secs = ((Date.now() - start) / 1000).toFixed(1);
  const tail = output.trim().split('\n').slice(-60).join('\n');
  const file = path.join(CHECKS, `${ts()}-${label}.txt`);
  fs.writeFileSync(
    file,
    `# check: ${name}\n# cmd: ${cmd}\n# exit: ${code} (${secs}s)\n# date: ${new Date().toISOString()}\n# branche: ${gitInfo()}\n\n${tail}\n`
  );
  const status = code === 0 ? '✅' : '❌';
  const line = `- [${ts()}] \`${gitInfo()}\` ${status} **check \`${label}\`** (exit ${code}, ${secs}s) — [détail](checks/${path.basename(file)})`;
  appendLog(line);
  console.log(`${status} check ${label}: exit ${code} en ${secs}s -> ${path.relative(ROOT, file)}`);
}

// Firefox headless de ce sandbox ne joint pas le loopback : on réécrit
// localhost/127.0.0.1 en IP du conteneur (le serveur doit écouter sur 0.0.0.0).
function hostIp() {
  try {
    const out = execSync('hostname -I', { encoding: 'utf8' }).trim().split(/\s+/);
    return out[0] || null;
  } catch { return null; }
}
function resolveShotUrl(url) {
  const ip = hostIp();
  if (!ip) return url;
  return url.replace(/^(https?:\/\/)(localhost|127\.0\.0\.1)/i, `$1${ip}`);
}

function shotCmd(name, url, width = '390', height = '844') {
  url = resolveShotUrl(url);
  const label = slug(name);
  const file = path.join(SHOTS, `${ts()}-${label}.png`);
  const lock = path.join(DEVLOG, '.shot-lock');

  // --- Lock anti-concurrence, stale-proof : un lock est valide seulement si
  // son PID est vivant ET jeune (< 150s), sinon on le vole (crash précédent) ---
  if (fs.existsSync(lock)) {
    try {
      const content = fs.readFileSync(lock, 'utf8').trim();
      const m = content.match(/^(\d+):(\d+)$/);
      const stale = !m || Date.now() - Number(m[2]) > 150000 || !fs.existsSync(`/proc/${m[1]}`);
      if (!stale) {
        console.log(`🔒 shot ${label} ignoré : un autre shot est en cours (pid ${m[1]})`);
        return;
      }
    } catch { /* lock illisible -> on le remplace */ }
  }
  fs.writeFileSync(lock, `${process.pid}:${Date.now()}`);

  // --- Timeout adaptatif : pages hautes = rendu plus lent ---
  const h = parseInt(height, 10) || 844;
  const secs = h <= 900 ? 60 : 100;

  // --- Kill des firefox headless orphelins (pkill -x = match exact, ne tue pas ce script) ---
  try { execFileSync('pkill', ['-f', '/usr/lib/firefox/firefox'], { stdio: 'ignore' }); } catch { /* aucun firefox */ }

  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'devlog-ff-'));
  let ok = false;
  let errMsg = '';
  try {
    execFileSync(
      'timeout', // borne dure externe : -k force le KILL après le TERM
      ['-k', '5', `${secs}`, 'firefox', '--headless', `--profile`, profile, '--screenshot', file, `--window-size=${width},${height}`, url],
      { stdio: ['ignore', 'ignore', 'pipe'], timeout: (secs + 15) * 1000 }
    );
    ok = fs.existsSync(file) && fs.statSync(file).size > 1000;
    if (!ok) errMsg = 'fichier absent ou vide';
  } catch (err) {
    errMsg = (err.killed || err.signal) ? `timeout ${secs}s dépassé` : String(err.message || err).slice(0, 200);
  } finally {
    fs.rmSync(profile, { recursive: true, force: true });
    try { fs.rmSync(lock, { force: true }); } catch { /* lock déjà parti */ }
    try { execFileSync('pkill', ['-f', '/usr/lib/firefox/firefox'], { stdio: 'ignore' }); } catch { /* ok */ }
  }

  if (ok) {
    const line = `- [${ts()}] \`${gitInfo()}\` 📸 **screenshot \`${label}\`** (${width}×${height}, ${url}) — [voir](screenshots/${path.basename(file)})`;
    appendLog(line);
    console.log(`📸 screenshot ${label} -> ${path.relative(ROOT, file)}`);
  } else {
    try { fs.rmSync(file, { force: true }); } catch { /* rien à supprimer */ }
    const line = `- [${ts()}] \`${gitInfo()}\` ❌ **screenshot \`${label}\` échoué** (${errMsg}) — ${url}`;
    appendLog(line);
    console.log(`❌ screenshot ${label} échoué: ${errMsg}`);
  }
}

function listDir(dir) {
  return fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
}

function reportCmd() {
  const shots = listDir(SHOTS).filter((f) => f.endsWith('.png'));
  const checks = listDir(CHECKS).filter((f) => f.endsWith('.txt'));
  const logContent = fs.existsSync(LOG) ? fs.readFileSync(LOG, 'utf8') : '';
  const logTail = logContent.split('\n').slice(-80).join('\n');

  const shotHtml = shots
    .map((f) => {
      const name = f.replace(/^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-/, '').replace(/\.png$/, '');
      return `<figure><a href="screenshots/${f}" target="_blank"><img src="screenshots/${f}" loading="lazy"></a><figcaption>${name}<br><small>${f.slice(0, 19)}</small></figcaption></figure>`;
    })
    .join('\n');

  const checkRows = checks
    .slice(-30)
    .reverse()
    .map((f) => {
      const content = fs.readFileSync(path.join(CHECKS, f), 'utf8');
      const exit = /# exit: (\d+)/.exec(content)?.[1] ?? '?';
      const cmd = /# cmd: (.*)/.exec(content)?.[1] ?? '';
      const icon = exit === '0' ? '✅' : '❌';
      return `<tr><td>${f.slice(0, 19)}</td><td>${icon}</td><td><code>${cmd}</code></td><td><a href="checks/${f}">détail</a></td></tr>`;
    })
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MyCycle — Devlog</title>
<style>
  :root { --bg:#14161c; --card:#1f232e; --text:#eceff4; --muted:#9aa3b2; --accent:#ff6b9d; --border:#333a48; }
  * { box-sizing: border-box; }
  body { margin:0; font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; background:var(--bg); color:var(--text); line-height:1.5; }
  header { padding: 24px; border-bottom: 1px solid var(--border); }
  header h1 { margin:0 0 4px; font-size: 22px; }
  header p { margin:0; color:var(--muted); font-size: 14px; }
  main { padding: 24px; max-width: 1100px; margin: 0 auto; }
  section { margin-bottom: 32px; }
  h2 { font-size: 18px; border-left: 4px solid var(--accent); padding-left: 10px; }
  .grid { display:grid; grid-template-columns: repeat(auto-fill, minmax(240px,1fr)); gap:16px; }
  figure { margin:0; background:var(--card); border:1px solid var(--border); border-radius:12px; overflow:hidden; }
  figure img { width:100%; display:block; }
  figcaption { padding:8px 10px; font-size:13px; }
  figcaption small { color:var(--muted); }
  table { width:100%; border-collapse:collapse; font-size:14px; background:var(--card); border-radius:12px; overflow:hidden; }
  td, th { padding:8px 12px; border-bottom:1px solid var(--border); text-align:left; }
  th { color:var(--muted); font-weight:600; }
  code { background:var(--bg); padding:2px 6px; border-radius:6px; font-size:12px; }
  pre { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:16px; overflow:auto; font-size:13px; }
  a { color:var(--accent); }
</style>
</head>
<body>
<header>
  <h1>🌸 MyCycle — Devlog</h1>
  <p>branche <code>${gitInfo()}</code> · généré le ${new Date().toISOString()} · <a href="LOG.md">LOG.md complet</a></p>
</header>
<main>
<section>
  <h2>📸 Captures d'écran (${shots.length})</h2>
  <div class="grid">
${shotHtml || '<p>Aucune capture pour le moment.</p>'}
  </div>
</section>
<section>
  <h2>🧪 Derniers checks (${checks.length})</h2>
  <table>
    <tr><th>date</th><th>statut</th><th>commande</th><th></th></tr>
${checkRows || '<tr><td colspan="4">Aucun check.</td></tr>'}
  </table>
</section>
<section>
  <h2>📝 Journal (80 dernières lignes)</h2>
  <pre>${escapeHtml(logTail)}</pre>
</section>
</main>
</body>
</html>`;

  const out = path.join(DEVLOG, 'index.html');
  fs.writeFileSync(out, html);
  appendLog(`- [${ts()}] \`${gitInfo()}\` 📊 **rapport regénéré** — [devlog/index.html](index.html) (${shots.length} screenshots, ${checks.length} checks)`);
  console.log(`📊 rapport -> ${path.relative(ROOT, out)} (${shots.length} shots, ${checks.length} checks)`);
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function cleanCmd(keepShots = 15, keepChecks = 20) {
  const removed = [];
  for (const [dir, keep] of [
    [SHOTS, keepShots],
    [CHECKS, keepChecks],
  ]) {
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir).sort();
    for (const f of files.slice(0, Math.max(0, files.length - keep))) {
      fs.unlinkSync(path.join(dir, f));
      removed.push(path.join(path.basename(dir), f));
    }
  }
  appendLog(`- [${ts()}] \`${gitInfo()}\` 🧹 **clean devlog** : ${removed.length} vieux fichiers supprimés (garde ${keepShots} shots / ${keepChecks} checks)`);
  console.log(`🧹 clean: ${removed.length} supprimés (garde ${keepShots} screenshots, ${keepChecks} checks)`);
  if (removed.length) reportCmd();
}

function statusCmd() {
  const shots = listDir(SHOTS).filter((f) => f.endsWith('.png')).length;
  const checks = listDir(CHECKS).filter((f) => f.endsWith('.txt')).length;
  const logLines = fs.existsSync(LOG) ? fs.readFileSync(LOG, 'utf8').split('\n').filter(Boolean).length : 0;
  console.log(`🌸 devlog @ ${gitInfo()}`);
  console.log(`  📝 ${logLines} lignes de log (devlog/LOG.md)`);
  console.log(`  📸 ${shots} screenshots (devlog/screenshots/)`);
  console.log(`  🧪 ${checks} checks (devlog/checks/)`);
  console.log(`  📊 rapport: devlog/index.html (regénérer: npm run devlog -- report)`);
}

// ------------------------------------------------------------

const [cmd, ...args] = process.argv.slice(2);
switch (cmd) {
  case 'log':
    logCmd(args.join(' '));
    break;
  case 'check':
    checkCmd(args[0], args.slice(1));
    break;
  case 'shot':
    shotCmd(args[0], args[1], args[2], args[3]);
    break;
  case 'report':
    reportCmd();
    break;
  case 'clean':
    cleanCmd(Number(args[0]) || 15, Number(args[1]) || 20);
    break;
  case 'status':
    statusCmd();
    break;
  default:
    console.log(`Usage:
  node scripts/devlog.js log <message>
  node scripts/devlog.js check <name> <commande...>
  node scripts/devlog.js shot <name> <url> [largeur] [hauteur]
  node scripts/devlog.js report
  node scripts/devlog.js clean [keepShots] [keepChecks]   # purge les vieux fichiers devlog
  node scripts/devlog.js status`);
}
