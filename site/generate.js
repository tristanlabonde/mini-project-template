#!/usr/bin/env node
// ============================================================
// Générateur du site annexe de métadonnées MyCycle.
// Analyse le projet EN DIRECT (fichiers, CLI, tests, git, planning)
// et produit un site statique autonome : site/index.html
// Usage : npm run site   (puis ouvrir site/index.html)
// ============================================================

import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs';
import { join, relative, basename } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SITE_DIR = join(ROOT, 'site');
const OUT = join(SITE_DIR, 'index.html');

const run = (cmd) => {
  try { return execSync(cmd, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch (e) { return (e.stdout || '') + (e.stderr || ''); }
};
const read = (p) => { try { return readFileSync(join(ROOT, p), 'utf8'); } catch { return ''; } };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- 1. Métadonnées générales ----------
const pkg = JSON.parse(read('package.json'));
const now = new Date();
const gitBranch = run('git rev-parse --abbrev-ref HEAD').trim();
const gitCommits = run('git log --oneline -8').trim().split('\n').filter(Boolean);
const gitCount = run('git rev-list --count HEAD').trim();

function countFiles(dir, exts) {
  let n = 0;
  const walk = (d) => {
    for (const e of readdirSync(d)) {
      if (e === 'node_modules' || e === '.git' || e === 'dist' || e === 'events') continue;
      const p = join(d, e);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else if (exts.some((x) => e.endsWith(x))) n++;
    }
  };
  if (existsSync(dir)) walk(dir);
  return n;
}

// ---------- 2. Arborescence du code ----------
function tree(dir, prefix = '') {
  if (!existsSync(dir)) return [];
  const out = [];
  const entries = readdirSync(dir).filter((e) => !e.startsWith('.') && e !== 'node_modules' && e !== 'dist' && e !== 'index.html')
    .sort((a, b) => (statSync(join(dir, b)).isDirectory() ? -1 : 1) - (statSync(join(dir, a)).isDirectory() ? -1 : 1) || a.localeCompare(b));
  entries.forEach((e, i) => {
    const last = i === entries.length - 1;
    const p = join(dir, e);
    const isDir = statSync(p).isDirectory();
    out.push(`${prefix}${last ? '└── ' : '├── '}${esc(e)}${isDir ? '/' : ''}`);
    if (isDir) out.push(...tree(p, prefix + (last ? '    ' : '│   ')));
  });
  return out;
}

// ---------- 3. CLI (analyse du --help réel) ----------
const help = run('node cli/mycycle.js --help');
const cliCommands = [];
{
  const m = help.match(/Commands:\n([\s\S]*?)\n\n/);
  if (m) for (const line of m[1].split('\n')) {
    // ex: "  today              Affiche..." ou "  list <type>        Liste..." / "  export [file]  ..."
    const cm = line.match(/^\s{2}([a-z][a-z0-9-]*(?:\s+[<\[][^\s]+?[>\]])?)\s{2,}(.*)$/);
    if (cm) cliCommands.push({ name: cm[1].replace(/\s+/, ' '), desc: cm[2].trim() });
  }
}
const cliGlobalOpts = [];
{
  const m = help.match(/Global Options \(avant la commande\):\n([\s\S]*?)\n\n/);
  if (m) for (const line of m[1].split('\n')) {
    // ex: "  --file <path>     Chemin..." ou "  --help, -h        Affiche..."
    const cm = line.match(/^\s{2}(--?[^\s,]+(?:,\s*-?\w+)?(?:\s+[<\[][^\s]+?[>\]])?)\s{2,}(.*)$/);
    if (cm) cliGlobalOpts.push({ opt: cm[1].replace(/\s+/g, ' '), desc: cm[2].trim() });
  }
}

// ---------- 4. Tests (exécution réelle) ----------
const testOut = run('npm test 2>&1');
// Node 18 = reporter TAP ("# pass 95"), Node 20+ = reporter spec ("ℹ pass 95")
const tnum = (k) => {
  let m = testOut.match(new RegExp(`^# ${k} (\\d+)`, 'm'));
  if (!m) m = testOut.match(new RegExp(`ℹ ${k} (\\d+)`));
  return m ? +m[1] : null;
};
const tests = { total: tnum('tests'), pass: tnum('pass'), fail: tnum('fail'), suites: tnum('suites') };
const testFiles = [];
for (const d of ['src/utils', 'cli']) {
  const dir = join(ROOT, d);
  if (existsSync(dir)) for (const f of readdirSync(dir)) if (f.endsWith('.test.js')) testFiles.push(`${d}/${f}`);
}

// ---------- 5. Planning (parse des tableaux de backlog) ----------
const planning = read('PLANNING.md');
const backlog = [];
for (const line of planning.split('\n')) {
  if (!line.startsWith('|') || line.includes('---')) continue;
  const cells = line.split('|').map((c) => c.trim()).filter((c, i, a) => !(i === 0 || i === a.length - 1));
  if (cells.length >= 3 && /^\s*(✅|🔴|🟠|🟡|⚪)/.test(cells[cells.length - 1])) {
    backlog.push({ id: cells[0], feature: cells[1], prio: cells[2], status: cells[3] });
  }
}
const done = backlog.filter((b) => b.status.startsWith('✅'));
const todo = backlog.filter((b) => !b.status.startsWith('✅'));

// ---------- 6. Sous-agents ----------
const agentsDir = join(ROOT, '.vibe', 'agents');
const agents = existsSync(agentsDir) ? readdirSync(agentsDir).filter((f) => f.endsWith('.toml')).map((f) => {
  const c = read(`.vibe/agents/${f}`);
  const d = c.match(/description\s*=\s*"([^"]+)"/);
  return { file: f, name: f.replace(/\.toml$/, ''), desc: d ? d[1] : '' };
}) : [];

// ---------- 7. Rendu HTML ----------
const statusBadge = (s) => {
  if (s.startsWith('✅')) return '<span class="badge ok">fait</span>';
  if (s.startsWith('🔴')) return '<span class="badge p0">P0</span>';
  if (s.startsWith('🟠')) return '<span class="badge p1">P1</span>';
  if (s.startsWith('🟡')) return '<span class="badge p2">P2</span>';
  return '<span class="badge p3">P3</span>';
};

const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MyCycle — Métadonnées du projet</title>
<style>
  :root { --bg:#0f1220; --card:#171b30; --fg:#e8eaf6; --muted:#9aa3c7; --accent:#e0608f; --accent2:#7aa2ff; --ok:#4caf7d; --line:#262b47; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:'Segoe UI',system-ui,sans-serif; background:var(--bg); color:var(--fg); line-height:1.55; }
  header { padding:2rem 2rem 1.2rem; background:linear-gradient(135deg,#2a1030,#1a1f3d); border-bottom:1px solid var(--line); }
  header h1 { margin:0 0 .3rem; font-size:1.7rem; }
  header h1 span { color:var(--accent); }
  header p { margin:.2rem 0; color:var(--muted); font-size:.9rem; }
  nav { position:sticky; top:0; background:var(--bg); border-bottom:1px solid var(--line); padding:.5rem 2rem; z-index:5; display:flex; flex-wrap:wrap; gap:1rem; }
  nav a { color:var(--accent2); text-decoration:none; font-size:.9rem; }
  nav a:hover { text-decoration:underline; }
  main { max-width:1100px; margin:0 auto; padding:1.5rem 2rem 3rem; display:grid; gap:1.5rem; }
  section { background:var(--card); border:1px solid var(--line); border-radius:12px; padding:1.2rem 1.4rem; }
  h2 { margin:.1rem 0 .8rem; font-size:1.2rem; color:var(--accent); border-bottom:1px solid var(--line); padding-bottom:.4rem; }
  table { border-collapse:collapse; width:100%; font-size:.9rem; }
  th, td { text-align:left; padding:.4rem .6rem; border-bottom:1px solid var(--line); vertical-align:top; }
  th { color:var(--muted); font-weight:600; }
  code, pre { font-family:'Cascadia Code',Consolas,monospace; font-size:.85rem; }
  code { background:#0d1020; padding:.1rem .35rem; border-radius:5px; color:#ffd479; }
  pre { background:#0d1020; border:1px solid var(--line); border-radius:8px; padding:.8rem; overflow-x:auto; white-space:pre; color:#c8d3f5; }
  .grid { display:grid; gap:1rem; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); }
  .stat { background:#0d1020; border:1px solid var(--line); border-radius:10px; padding:.7rem .9rem; }
  .stat b { display:block; font-size:1.4rem; color:var(--accent2); }
  .stat span { color:var(--muted); font-size:.8rem; }
  .badge { display:inline-block; padding:.1rem .5rem; border-radius:20px; font-size:.75rem; font-weight:600; }
  .badge.ok { background:#1d3a2a; color:#7ddba3; }
  .badge.p0 { background:#4a1f2e; color:#ff8fab; }
  .badge.p1 { background:#4a3a1f; color:#ffcf7d; }
  .badge.p2 { background:#3a4a1f; color:#d3ff7d; }
  .badge.p3 { background:#2a2f4a; color:#9aa3c7; }
  .ok-text { color:var(--ok); font-weight:700; }
  .fail-text { color:#ff8fab; font-weight:700; }
  footer { text-align:center; color:var(--muted); font-size:.8rem; padding:1.5rem; border-top:1px solid var(--line); }
  .two { display:grid; gap:1.5rem; grid-template-columns:1fr 1fr; }
  @media (max-width:800px){ .two { grid-template-columns:1fr; } }
</style>
</head>
<body>
<header>
  <h1>🩸 MyCycle <span>— métadonnées du projet</span></h1>
  <p>Site annexe généré automatiquement par <code>npm run site</code> (<code>site/generate.js</code>) — toutes les données ci-dessous sont analysées en direct depuis le projet.</p>
  <p>🕒 Généré le ${now.toLocaleString('fr-FR')} · 🌿 branche <code>${esc(gitBranch)}</code> · 📦 ${esc(gitCount)} commits</p>
</header>
<nav>
  <a href="#vue">Vue d'ensemble</a><a href="#archi">Architecture</a><a href="#cli">CLI</a><a href="#tests">Tests</a><a href="#planning">Planning</a><a href="#agents">Sous-agents</a><a href="#git">Git</a>
</nav>
<main>

<section id="vue">
  <h2>📋 Vue d'ensemble</h2>
  <div class="grid">
    <div class="stat"><b>${tests.pass ?? '?'}/${tests.total ?? '?'}</b><span>tests réussis</span></div>
    <div class="stat"><b>${done.length}/${backlog.length}</b><span>fonctionnalités faites (planning)</span></div>
    <div class="stat"><b>${countFiles(join(ROOT,'src'),['.js','.jsx','.css'])}</b><span>fichiers web (src/)</span></div>
    <div class="stat"><b>${countFiles(join(ROOT,'cli'),['.js'])}</b><span>fichiers CLI (cli/)</span></div>
    <div class="stat"><b>${Object.keys(pkg.dependencies||{}).length}</b><span>dépendances</div>
    <div class="stat"><b>${agents.length}</b><span>sous-agents .vibe/agents</span></div>
  </div>
  <h2 style="margin-top:1.2rem">Scripts npm</h2>
  <table><tr><th>Commande</th><th>Script</th></tr>
  ${Object.entries(pkg.scripts||{}).map(([k,v])=>`<tr><td><code>npm run ${k}</code></td><td><code>${esc(v)}</code></td></tr>`).join('')}
  </table>
</section>

<section id="archi">
  <h2>🏗️ Architecture</h2>
  <p style="color:var(--muted);font-size:.9rem">La logique métier (<code>src/utils/cycle.js</code>, <code>dates.js</code>, <code>storage.js</code>) est <b>100 % partagée</b> entre l'app web React (données en <code>localStorage</code>, clé <code>mycycle_data</code>) et la CLI Node (fichier JSON). Même schéma de données → interchangeabilité totale export/import.</p>
  <div class="two">
    <div><h3 style="margin:.2rem 0 .5rem">src/ (app web)</h3><pre>${tree(join(ROOT,'src')).join('\n')}</pre></div>
    <div><h3 style="margin:.2rem 0 .5rem">racine & outils</h3><pre>${tree(ROOT).filter(l=>!/^(├──|└──|│|\s)*(node_modules|dist|events|site|\.git)/.test(l)).join('\n')}</pre></div>
  </div>
</section>

<section id="cli">
  <h2>💻 CLI Node.js</h2>
  <p style="color:var(--muted);font-size:.9rem">Aide réelle extraite de <code>node cli/mycycle.js --help</code> (${cliCommands.length} commandes) :</p>
  <table><tr><th>Commande</th><th>Description</th></tr>
  ${cliCommands.map(c=>`<tr><td><code>${esc(c.name)}</code></td><td>${esc(c.desc)}</td></tr>`).join('')}
  </table>
  ${cliGlobalOpts.length?`<h3 style="margin:1rem 0 .4rem">Options globales</h3>
  <table><tr><th>Option</th><th>Effet</th></tr>
  ${cliGlobalOpts.map(o=>`<tr><td><code>${esc(o.opt)}</code></td><td>${esc(o.desc)}</td></tr>`).join('')}</table>`:''}
</section>

<section id="tests">
  <h2>🧪 Tests</h2>
  <div class="grid">
    <div class="stat"><b class="${(tests.fail||0)===0?'ok-text':'fail-text'}">${tests.pass ?? '?'}</b><span>pass</span></div>
    <div class="stat"><b class="${(tests.fail||0)===0?'ok-text':'fail-text'}">${tests.fail ?? '?'}</b><span>fail</span></div>
    <div class="stat"><b>${tests.suites ?? '?'}</b><span>suites</span></div>
    <div class="stat"><b>${testFiles.length}</b><span>fichiers de test</span></div>
  </div>
  <p style="margin:.8rem 0 .3rem">Lancement réel : <code>npm test</code> → <code>${esc((tests.fail||0)===0?'✅ tous les tests passent':'❌ des tests échouent')}</code></p>
  <table><tr><th>Fichier de test</th></tr>${testFiles.map(f=>`<tr><td><code>${esc(f)}</code></td></tr>`).join('')}</table>
</section>

<section id="planning">
  <h2>🗓️ Planning — fonctionnalités suivies dans PLANNING.md</h2>
  <p style="color:var(--muted);font-size:.9rem"><b class="ok-text">${done.length} faites</b> · <b>${todo.length} restantes</b> (issues du backlog parsé en direct)</p>
  <table><tr><th>#</th><th>Fonctionnalité</th><th>Priorité</th><th>Statut</th></tr>
  ${backlog.map(b=>`<tr><td>${esc(b.id)}</td><td>${esc(b.feature)}</td><td>${esc(b.prio)}</td><td>${statusBadge(b.status)} ${esc(b.status)}</td></tr>`).join('')}
  </table>
</section>

<section id="agents">
  <h2>🤖 Sous-agents de test (.vibe/agents/)</h2>
  ${agents.length?`<table><tr><th>config_name</th><th>Fichier</th><th>Description</th></tr>
  ${agents.map(a=>`<tr><td><code>${esc(a.name)}</code></td><td><code>.vibe/agents/${esc(a.file)}</code></td><td>${esc(a.desc)}</td></tr>`).join('')}</table>`
  :'<p>Aucun sous-agent défini.</p>'}
</section>

<section id="git">
  <h2>🌿 Git — derniers commits</h2>
  <pre>${gitCommits.map(esc).join('\n')||'?'}</pre>
</section>

</main>
<footer>Site généré automatiquement le ${now.toLocaleString('fr-FR')} par <code>site/generate.js</code> — relancer <code>npm run site</code> pour rafraîchir après chaque changement du projet.</footer>
</body>
</html>`;

mkdirSync(SITE_DIR, { recursive: true });
writeFileSync(OUT, html);
console.log(`✅ Site généré : ${OUT}`);
console.log(`   tests: ${tests.pass}/${tests.total} · planning: ${done.length}/${backlog.length} · commandes CLI: ${cliCommands.length}`);
