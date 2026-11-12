#!/usr/bin/env bun
/**
 * MyTravelExpert AI Development Command Center
 *
 * A single-dashboard hub for monitoring all registered AI agent worktrees,
 * their live previews, git activity, build status, and integration readiness.
 *
 * Run:  bun scripts/monitor.mjs
 * URL:  http://127.0.0.1:4311
 *
 * All state is derived from live git and HTTP inspection. Nothing is
 * hardcoded, nothing is merged, nothing is deployed to production.
 */

import { createServer } from 'node:http';
import { execSync, execFileSync } from 'node:child_process';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';

const MAIN_PROJECT = '/Volumes/AI/Projects/mytravelexpert website';
const WORKTREES_DIR = '/Volumes/AI/Projects/mytravelexpert-worktrees';
const MONITOR_PORT = 4311;
const POLL_INTERVAL_MS = 5000;
const BUILD_CACHE_TTL_MS = 30000;

// Port registry: agent name -> dev server port.
// coordination-system is infrastructure (not a coding agent).
// combined is not a registry entry; COMBINED_PORT points to the main dev server.
const PORT_REGISTRY = {
  qoder: 4312,
  antigravity: 4313,
  zcode: 4302,
  opencode: 4303,
  cline: 4304,
  gemini: 4307,
  devin: 4309,
  'coordination-system': 4301,
};

// Agents that are infrastructure (not coding agents) - displayed separately
const INFRASTRUCTURE_AGENTS = ['coordination-system'];

// Combined development branch preview port (main project dev server on `development` branch)
const COMBINED_PORT = 4300;

// Feature map: path patterns -> feature label + likely owner
const FEATURE_MAP = [
  { pattern: 'src/pages/HomePage.tsx', feature: 'Homepage / Landing', owner: 'ZCode' },
  { pattern: 'src/pages/DestinationsPage.tsx', feature: 'Destinations', owner: 'ZCode' },
  { pattern: 'src/pages/PackagesPage.tsx', feature: 'Tour Packages', owner: 'ZCode / OpenCode' },
  { pattern: 'src/pages/HotelsPage.tsx', feature: 'Hotels / Stays', owner: 'ZCode' },
  { pattern: 'src/pages/TaxiPage.tsx', feature: 'Mountain Taxi / Transport', owner: 'ZCode' },
  { pattern: 'src/pages/PlannerPage.tsx', feature: 'Trip Planner', owner: 'ZCode / Cline' },
  { pattern: 'src/pages/MagazinePage.tsx', feature: 'Travel Magazine', owner: 'ZCode' },
  { pattern: 'src/pages/ContactAndLegalPages.tsx', feature: 'Contact & Legal', owner: 'Qoder / OpenCode' },
  { pattern: 'src/pages/NotFoundPage.tsx', feature: '404 Page', owner: 'Qoder' },
  { pattern: 'src/components/layout/AtlasNavbar.tsx', feature: 'Navigation / Navbar', owner: 'Antigravity / Qoder' },
  { pattern: 'src/components/layout/MonolithFooter.tsx', feature: 'Footer', owner: 'Antigravity' },
  { pattern: 'src/components/booking/QuickEnquiryModal.tsx', feature: 'Booking / Enquiry Modal', owner: 'Qoder' },
  { pattern: 'src/components/seo/', feature: 'SEO', owner: 'Qoder' },
  { pattern: 'src/components/motionsites/', feature: 'Motion / Animation', owner: 'ZCode / Antigravity' },
  { pattern: 'src/index.css', feature: 'Design Tokens / Visual', owner: 'Antigravity' },
  { pattern: 'src/data/', feature: 'Business Data / Content', owner: 'Gemini' },
  { pattern: 'vite.config.ts', feature: 'Build Config / Vite', owner: 'Cline / Qoder' },
  { pattern: 'scripts/', feature: 'Build / Deploy Scripts', owner: 'Cline / OpenCode' },
  { pattern: 'src/App.tsx', feature: 'Routing / App Shell', owner: 'Qoder' },
  { pattern: 'src/main.tsx', feature: 'Entry Point', owner: 'Antigravity' },
];

function matchFeature(filePath) {
  for (var i = 0; i < FEATURE_MAP.length; i++) {
    var m = FEATURE_MAP[i];
    if (filePath.startsWith(m.pattern) || filePath === m.pattern) {
      return { feature: m.feature, owner: m.owner };
    }
  }
  return null;
}

// Git helpers
function runGit(cwd, args) {
  try {
    return execSync('git ' + args.join(' '), {
      cwd: cwd,
      encoding: 'utf8',
      timeout: 10000,
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim();
  } catch (e) {
    return '';
  }
}

function runGitRaw(cwd, args) {
  try {
    return execFileSync('git', args, { cwd: cwd, timeout: 10000 });
  } catch (e) {
    return Buffer.from('');
  }
}

// Server health
async function checkServer(port) {
  if (!port) return { online: false, status: null };
  try {
    var controller = new AbortController();
    var timeout = setTimeout(function() { controller.abort(); }, 2000);
    var res = await fetch('http://127.0.0.1:' + port + '/', { signal: controller.signal });
    clearTimeout(timeout);
    return { online: true, status: res.status };
  } catch (e) {
    return { online: false, status: null };
  }
}

// Git state per worktree
function getGitState(worktreePath) {
  var branch = runGit(worktreePath, ['branch', '--show-current']);
  var porcelain = runGit(worktreePath, ['status', '--porcelain', '--v']);
  var files = [];
  var staged = 0, unstaged = 0, untracked = 0;

  if (porcelain) {
    for (var i = 0; i < porcelain.split('\n').length; i++) {
      var line = porcelain.split('\n')[i];
      if (!line.trim()) continue;
      var xy = line.substring(0, 2);
      var rest = line.substring(2).trim();
      var path = rest.split(' -> ')[0];
      var stagedCode = xy[0];
      var unstagedCode = xy[1];
      var isStaged = stagedCode !== ' ' && stagedCode !== '?';
      files.push({ path: path, status: xy, staged: isStaged });
      if (path.startsWith('??')) { untracked++; }
      else if (isStaged) { staged++; }
      else { unstaged++; }
    }
  }

  var lastCommit = runGit(worktreePath, ['log', '-1', '--format=%H']);
  var lastCommitShort = runGit(worktreePath, ['log', '-1', '--format=%h']);
  var lastCommitMsg = runGit(worktreePath, ['log', '-1', '--format=%s']);
  var lastCommitDate = runGit(worktreePath, ['log', '-1', '--format=%ci']);

  var commitsAheadOfDev = 0;
  var commitsBehindDev = 0;
  var divergedFromDev = null;
  var ahead = runGit(worktreePath, ['log', '--oneline', 'development..HEAD']);
  var behind = runGit(worktreePath, ['log', '--oneline', 'HEAD..development']);
  if (ahead) commitsAheadOfDev = ahead.split('\n').filter(Boolean).length;
  if (behind) commitsBehindDev = behind.split('\n').filter(Boolean).length;

  var mergeBase = runGit(worktreePath, ['merge-base', 'HEAD', 'development']);
  if (mergeBase) divergedFromDev = mergeBase.substring(0, 7);

  return {
    branch: branch,
    uncommitted: files,
    stagedCount: staged,
    unstagedCount: unstaged,
    untrackedCount: untracked,
    lastCommit: lastCommit,
    lastCommitShort: lastCommitShort,
    lastCommitMsg: lastCommitMsg,
    lastCommitDate: lastCommitDate,
    commitsAheadOfDev: commitsAheadOfDev,
    commitsBehindDev: commitsBehindDev,
    divergedFromDev: divergedFromDev,
  };
}

// Diff & change summary
function getChangeSummary(worktreePath, gitState) {
  var filesChanged = gitState.uncommitted.map(function(f) { return f.path; });

  var recentCommitFiles = runGit(worktreePath, [
    'log', '--name-only', '--pretty=format:', 'development..HEAD',
  ]);
  if (recentCommitFiles) {
    for (var i = 0; i < recentCommitFiles.split('\n').length; i++) {
      var f = recentCommitFiles.split('\n')[i];
      if (f && filesChanged.indexOf(f) === -1) filesChanged.push(f);
    }
  }

  var featureMap = {};
  var hasSourceChanges = false;
  var hasConfigChanges = false;
  var hasDataChanges = false;

  for (var i = 0; i < filesChanged.length; i++) {
    var fp = filesChanged[i];
    var m = matchFeature(fp);
    if (m) {
      var key = m.feature;
      if (!featureMap[key]) featureMap[key] = { feature: m.feature, owner: m.owner, files: [] };
      featureMap[key].files.push(fp);
    }
    if (fp.indexOf('src/') === 0) hasSourceChanges = true;
    if (fp.indexOf('vite.config') !== -1 || fp.indexOf('tsconfig') !== -1 || fp.indexOf('package.json') !== -1) hasConfigChanges = true;
    if (fp.indexOf('src/data/') === 0) hasDataChanges = true;
  }

  var diffStat = runGit(worktreePath, ['diff', '--stat', 'development..HEAD']);

  var featuresArr = [];
  for (var k in featureMap) {
    featuresArr.push(featureMap[k]);
  }

  return {
    filesChanged: filesChanged,
    features: featuresArr,
    diffStat: diffStat,
    hasSourceChanges: hasSourceChanges,
    hasConfigChanges: hasConfigChanges,
    hasDataChanges: hasDataChanges,
  };
}

// Build & type check results (cached by commit hash)
var buildCache = {};

function runBuildChecks(worktreePath, commit) {
  var cached = buildCache[commit];
  var now = Date.now();
  if (cached && now - cached.timestamp < BUILD_CACHE_TTL_MS) {
    return cached;
  }

  var tscPass = false, tscOutput = '', tscDuration = 0;
  var buildPass = false, buildOutput = '', buildDuration = 0;

  var tscStart = Date.now();
  try {
    var tscResult = execFileSync('bunx', ['tsc', '--noEmit'], {
      cwd: worktreePath,
      encoding: 'utf8',
      timeout: 60000,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    tscPass = true;
    tscOutput = tscResult;
  } catch (e) {
    tscPass = false;
    tscOutput = (e.stdout && e.stdout.toString ? e.stdout.toString() : '') +
      (e.stderr && e.stderr.toString ? e.stderr.toString() : '') + String(e);
  }
  tscDuration = Date.now() - tscStart;

  var buildStart = Date.now();
  try {
    buildOutput = execFileSync('bun', ['run', 'build'], {
      cwd: worktreePath,
      encoding: 'utf8',
      timeout: 120000,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    buildPass = true;
  } catch (e) {
    buildPass = false;
    buildOutput = (e.stdout && e.stdout.toString ? e.stdout.toString() : '') +
      (e.stderr && e.stderr.toString ? e.stderr.toString() : '') + String(e);
  }
  buildDuration = Date.now() - buildStart;

  var result = {
    commit: commit,
    tsc: { pass: tscPass, output: tscOutput, durationMs: tscDuration },
    build: { pass: buildPass, output: buildOutput, durationMs: buildDuration },
    timestamp: now,
  };
  buildCache[commit] = result;
  return result;
}

// Agent discovery
function discoverAgents() {
  var output = runGit(MAIN_PROJECT, ['worktree', 'list']);
  var found = [];

  for (var i = 0; i < output.split('\n').length; i++) {
    var line = output.split('\n')[i];
    var match = line.match(/^(\S+)\s+\S+\s+\[(.+)\]/);
    if (!match) continue;
    var worktreePath = match[1];
    var branch = match[2];
    if (branch.indexOf('agent/') !== 0) continue;

    var name = branch.replace('agent/', '');
    // Only discover agents that are currently registered in PORT_REGISTRY.
    // Removed agents (zed, kiro) must not reappear from stale branches/dirs.
    if (!(name in PORT_REGISTRY)) continue;
    var port = PORT_REGISTRY[name];

    var isInfrastructure = INFRASTRUCTURE_AGENTS.indexOf(name) !== -1;

    var gitState = getGitState(worktreePath);
    var changes = getChangeSummary(worktreePath, gitState);

    var taskStatus = 'idle';
    if (gitState.uncommitted.length > 0) {
      taskStatus = 'active';
    }
    if (gitState.commitsAheadOfDev > 0) {
      taskStatus = 'active';
    }
    if (gitState.commitsBehindDev > 0 && gitState.commitsAheadOfDev === 0 && gitState.uncommitted.length === 0) {
      taskStatus = 'idle';
    }

    found.push({
      name: name,
      branch: branch,
      path: worktreePath,
      port: port,
      infrastructure: isInfrastructure,
      server: { online: false, status: null },
      git: gitState,
      changes: changes,
      build: null,
      taskStatus: taskStatus,
      lastUpdated: new Date().toISOString(),
    });
  }

  found.sort(function(a, b) { return a.port - b.port; });
  return found;
}

// Global state
var agents = [];
var combinedServer = { online: false, status: null };
var lastPoll = 0;
var buildQueue = [];
var building = false;

async function pollAll() {
  var now = Date.now();
  if (now - lastPoll < 1000) return;
  lastPoll = now;

  agents = discoverAgents();
  // Restore build results from cache keyed by commit hash
  for (var i = 0; i < agents.length; i++) {
    var a = agents[i];
    var cached = buildCache[a.git.lastCommit];
    if (cached) a.build = cached;
  }
  combinedServer = await checkServer(COMBINED_PORT);

  await Promise.all(
    agents.map(function(a) {
      return checkServer(a.port).then(function(s) { a.server = s; });
    })
  );

  for (var i = 0; i < agents.length; i++) {
    var a = agents[i];
    if (a.git.commitsAheadOfDev > 0 || a.git.uncommitted.length > 0) {
      if (buildQueue.indexOf(a.name) === -1) buildQueue.push(a.name);
    }
  }

  processBuildQueue();
}

async function processBuildQueue() {
  if (building || buildQueue.length === 0) return;
  building = true;
  var name = buildQueue.shift();
  var agent = null;
  for (var i = 0; i < agents.length; i++) {
    if (agents[i].name === name) { agent = agents[i]; break; }
  }
  if (agent) {
    try {
      agent.build = runBuildChecks(agent.path, agent.git.lastCommit);
    } catch (e) {
      // skip
    }
  }
  building = false;
  if (buildQueue.length > 0) {
    setTimeout(processBuildQueue, 2000);
  }
}

function computeIntegration() {
  var items = [];
  for (var i = 0; i < agents.length; i++) {
    var a = agents[i];
    var build = a.build;
    var tscPass = build ? build.tsc.pass : null;
    var buildPass = build ? build.build.pass : null;
    var buildReady = build ? (build.tsc.pass && build.build.pass) : false;

    var conflicts = [];
    if (a.git.divergedFromDev) {
      var devFiles = runGit(MAIN_PROJECT, [
        'diff', '--name-only', a.git.divergedFromDev + '..development',
      ]);
      var agentFileSet = {};
      for (var j = 0; j < a.changes.filesChanged.length; j++) {
        agentFileSet[a.changes.filesChanged[j]] = true;
      }
      for (var k = 0; k < devFiles.split('\n').length; k++) {
        var f = devFiles.split('\n')[k];
        if (f && agentFileSet[f]) conflicts.push(f);
      }
    }

    var status = 'clean';
    if (a.git.commitsAheadOfDev > 0 || a.git.uncommitted.length > 0) {
      if (!buildReady) status = 'blocked';
      else if (conflicts.length > 0) status = 'blocked';
      else status = 'ready';
    }
    if (a.git.commitsBehindDev > 0 && a.git.commitsAheadOfDev === 0 && a.git.uncommitted.length === 0) {
      status = 'behind';
    }

    items.push({
      agent: a.name,
      branch: a.branch,
      commitsAhead: a.git.commitsAheadOfDev,
      commitsBehind: a.git.commitsBehindDev,
      uncommitted: a.git.uncommitted.length,
      filesChanged: a.changes.filesChanged,
      features: a.changes.features.map(function(f) { return f.feature; }),
      buildReady: buildReady,
      tscPass: tscPass,
      buildPass: buildPass,
      conflicts: conflicts,
      status: status,
    });
  }
  items.sort(function(a, b) {
    return b.commitsAhead - a.commitsAhead || b.uncommitted - a.uncommitted;
  });
  return items;
}

// HTML rendering
function escapeHtml(t) {
  return String(t).replace(/[&<>"']/g, function(c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

const CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
:root {
  --bg: #0b0f19;
  --card: #141c2b;
  --card-hover: #1e2a40;
  --border: #2d3a52;
  --text: #e8eaf2;
  --muted: #8b97a8;
  --accent: #38bdf8;
  --success: #4ade80;
  --warning: #fbbf24;
  --danger: #f87171;
  --radius: 10px;
}
html, body { background: var(--bg); color: var(--text); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; font-size: 14px; height: 100%; overflow-x: hidden; }
body { line-height: 1.5; -webkit-font-smoothing: antialiased; }
.header { background: #0b0f19; border-bottom: 1px solid var(--border); padding: 16px 24px; position: sticky; top: 0; z-index: 100; display: flex; flex-direction: column; gap: 8px; }
.header h1 { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; display: flex; align-items: center; gap: 10px; }
.header .subtitle { color: var(--muted); font-size: 13px; }
.header .meta { margin-top: 6px; font-size: 12px; color: var(--muted); font-family: monospace; }
.header .meta .dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--success); margin-right: 6px; }
.header .meta .dot.offline { background: var(--danger); }

.stats { display: flex; gap: 14px; padding: 14px 24px; background: #0b0f19; border-bottom: 1px solid var(--border); flex-wrap: wrap; }
.stat { flex: 1; min-width: 140px; background: var(--card); border: 1px solid var(--border); border-radius: var(--radius); padding: 14px 16px; }
.stat .label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px; display: block; }
.stat .value { font-size: 26px; font-weight: 800; letter-spacing: -0.03em; }
.stat .value.ok { color: var(--success); }
.stat .value.warn { color: var(--warning); }
.stat .value.danger { color: var(--danger); }
.stat .value.muted { color: var(--muted); }

.nav { display: flex; gap: 4px; padding: 6px 24px; background: #0b0f19; border-bottom: 1px solid var(--border); }
.nav-tab { padding: 10px 16px; font-size: 13px; font-weight: 600; color: var(--muted); background: transparent; border: none; border-bottom: 2px solid transparent; cursor: pointer; border-radius: 6px 6px 0 0; transition: all 0.2s; }
.nav-tab:hover { color: var(--accent); background: var(--card); }
.nav-tab.active { color: var(--accent); border-bottom-color: var(--accent); }

.container { padding: 24px; max-width: 1600px; margin: 0 auto; display: none; }
.container.active { display: block; }
.section { margin-bottom: 30px; }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.section h2 { font-size: 16px; font-weight: 700; letter-spacing: -0.01em; }
.section p.subtitle { font-size: 12px; color: var(--muted); margin-top: 4px; }

.agents-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 18px; }
.card { background: var(--card); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; display: flex; flex-direction: column; gap: 16px; transition: all 0.2s; }
.card:hover { border-color: var(--card-hover); transform: translateY(-2px); }
.card.online { border-left: 4px solid var(--success); }
.card.offline { border-left: 4px solid var(--danger); }
.card.blocked { border-left: 4px solid var(--warning); }
.card.active { border-left: 4px solid var(--accent); }

.card-header { display: flex; justify-content: space-between; align-items: start; gap: 10px; }
.agent-identity { flex: 1; }
.agent-name { font-size: 17px; font-weight: 700; }
.agent-meta { display: flex; gap: 10px; align-items: center; margin-top: 6px; font-size: 12px; color: var(--muted); font-family: monospace; }
.status-badge { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; padding: 3px 10px; border-radius: 12px; white-space: nowrap; }
.status-online { background: rgba(74, 222, 128, 0.12); color: var(--success); border: 1px solid rgba(74, 222, 128, 0.3); }
.status-offline { background: rgba(248, 113, 113, 0.12); color: var(--danger); border: 1px solid rgba(248, 113, 113, 0.3); }
.status-active { background: rgba(56, 189, 248, 0.12); color: var(--accent); border: 1px solid rgba(56, 189, 248, 0.3); }
.status-blocked { background: rgba(251, 191, 36, 0.12); color: var(--warning); border: 1px solid rgba(251, 191, 36, 0.3); }

.port-chip { font-size: 11px; font-family: monospace; color: var(--muted); background: #0b0f19; padding: 3px 8px; border-radius: 6px; border: 1px solid var(--border); }

.task-box { font-size: 13px; padding: 10px 12px; background: #0b0f19; border: 1px solid var(--border); border-radius: 8px; }
.task-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); margin-bottom: 4px; display: block; }
.task-desc { font-size: 13px; color: var(--text); }

.git-stats { display: flex; gap: 14px; font-size: 11px; color: var(--muted); border-top: 1px solid var(--border); padding-top: 12px; }
.git-stat { display: flex; align-items: center; gap: 5px; }
.git-stat .num { color: var(--text); font-weight: 700; font-family: monospace; }
.git-stat .num.warn { color: var(--warning); }
.git-stat .num.danger { color: var(--danger); }
.git-stat .num.ok { color: var(--success); }

.preview-wrap { border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; background: #000; aspect-ratio: 16 / 9; display: flex; align-items: center; justify-content: center; color: var(--muted); font-size: 12px; position: relative; }
.preview-wrap iframe { width: 100%; height: 100%; border: none; display: block; }
.preview-label { position: absolute; top: 8px; left: 8px; font-size: 11px; font-weight: 700; padding: 3px 8px; background: rgba(0,0,0,0.6); border-radius: 4px; color: var(--accent); border: 1px solid var(--accent); z-index: 2; }
.preview-unavailable { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: var(--muted); text-align: center; padding: 30px; }
.preview-unavailable .icon { font-size: 40px; margin-bottom: 10px; }

.changes-box { font-size: 12px; }
.changes-box .feature { margin-bottom: 8px; }
.changes-box .feature-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--accent); margin-bottom: 2px; }
.changes-box .feature-files { font-size: 11px; color: var(--muted); font-family: monospace; }
.changes-box .feature-files span { margin-right: 6px; }

.empty { text-align: center; color: var(--muted); padding: 50px; }

.actions { display: flex; gap: 8px; margin-top: 8px; flex-wrap: wrap; }
.actions a { font-size: 12px; color: var(--accent); text-decoration: none; border: 1px solid var(--accent); padding: 5px 10px; border-radius: 6px; font-weight: 600; transition: all 0.2s; white-space: nowrap; }
.actions a:hover { background: var(--accent); color: #0b0f19; }
.actions a.secondary { color: var(--muted); border-color: var(--border); }
.actions a.secondary:hover { background: var(--card-hover); border-color: var(--card-hover); }

.build-status { display: flex; gap: 10px; font-size: 11px; margin-top: 8px; }
.build-item { flex: 1; padding: 6px 10px; background: #0b0f19; border: 1px solid var(--border); border-radius: 6px; text-align: center; }
.build-item .label { font-size: 9px; color: var(--muted); text-transform: uppercase; display: block; margin-bottom: 2px; }
.build-item .result { font-weight: 700; font-family: monospace; }

.table-wrap { background: var(--card); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
table { width: 100%; border-collapse: collapse; font-size: 12px; }
th, td { padding: 12px 14px; text-align: left; border-bottom: 1px solid var(--border); }
th { background: #0b0f19; color: var(--muted); font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 700; }
tr:hover { background: var(--card-hover); }
tr.empty-row td { text-align: center; color: var(--muted); padding: 30px; }
.status-chip { font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 8px; text-transform: uppercase; letter-spacing: 0.05em; }
.status-ready { background: rgba(74, 222, 128, 0.12); color: var(--success); }
.status-blocked { background: rgba(248, 113, 113, 0.12); color: var(--danger); }
.status-behind { background: rgba(251, 191, 36, 0.12); color: var(--warning); }
.status-clean { background: rgba(56, 189, 248, 0.12); color: var(--accent); }
.status-active { background: rgba(56, 189, 248, 0.12); color: var(--accent); }

.conflict-list { font-size: 10px; color: var(--danger); font-family: monospace; margin-top: 4px; }

.refresh-info { font-size: 11px; color: var(--muted); margin-top: 20px; text-align: center; border-top: 1px solid var(--border); padding-top: 16px; }
.badge { display: inline-block; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.05em; margin-left: 6px; }
.badge-tsc-pass { background: rgba(74, 222, 128, 0.12); color: var(--success); border: 1px solid rgba(74, 222, 128, 0.3); }
.badge-tsc-fail { background: rgba(248, 113, 113, 0.12); color: var(--danger); border: 1px solid rgba(248, 113, 113, 0.3); }
.badge-build-pass { background: rgba(74, 222, 128, 0.12); color: var(--success); border: 1px solid rgba(74, 222, 128, 0.3); }
.badge-build-fail { background: rgba(248, 113, 113, 0.12); color: var(--danger); border: 1px solid rgba(248, 113, 113, 0.3); }
.badge-build-none { background: rgba(139, 151, 168, 0.12); color: var(--muted); border: 1px solid rgba(139, 151, 168, 0.3); }

.feature-chip { display: inline-block; font-size: 10px; background: rgba(56, 189, 248, 0.1); color: var(--accent); border: 1px solid rgba(56, 189, 248, 0.3); padding: 2px 8px; border-radius: 6px; margin: 2px 4px 2px 0; }
.owner-chip { font-size: 9px; color: var(--muted); background: #0b0f19; border: 1px solid var(--border); padding: 1px 6px; border-radius: 4px; margin-left: 4px; }
`;

const JS_TEMPLATE = `
(function() {
  var currentTab = 'overview';
  var interval = POLL_MS;
  var PORT_FOR_AGENT = PORT_REGISTRY_DATA;

  function showTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.nav-tab').forEach(function(el) {
      el.classList.toggle('active', el.dataset.tab === tab);
    });
    document.querySelectorAll('.container').forEach(function(el) {
      el.classList.toggle('active', el.id === tab + '-view');
    });
  }

  function fetchState() {
    fetch('/api/state')
      .then(function(r) { return r.json(); })
      .then(function(state) {
        document.getElementById('updated').textContent = new Date(state.updated).toLocaleTimeString();
        document.getElementById('stat-total').textContent = state.summary.totalAgents;
        document.getElementById('stat-online').textContent = state.summary.online;
        document.getElementById('stat-offline').textContent = state.summary.offline;
        document.getElementById('stat-changes').textContent = state.summary.totalChanges;
        renderOverview(state);
        renderIntegration(state);
      })
      .catch(function(err) { console.error('Fetch error', err); });
  }

  function escapeHtml(t) { return String(t).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function renderOverview(state) {
    var container = document.getElementById('agents-container');
    container.innerHTML = '';
    state.agents.forEach(function(a) {
      var cardClass = 'card';
      if (!a.server.online) cardClass += ' offline';
      else if (a.taskStatus === 'blocked') cardClass += ' blocked';
      else if (a.taskStatus === 'active') cardClass += ' active';
      else cardClass += ' online';

      var badgeClass = a.server.online ? 'status-online' : 'status-offline';
      if (a.taskStatus === 'active') badgeClass = 'status-active';
      if (a.taskStatus === 'blocked') badgeClass = 'status-blocked';

      var taskDesc = a.taskStatus === 'idle' ? 'No detected changes' :
        (a.git.uncommitted.length > 0 ? a.git.uncommitted.length + ' uncommitted file(s)' : a.git.commitsAheadOfDev + ' commit(s) ahead');

      var previewHtml = a.server.online
        ? '<div class="preview-label">' + escapeHtml(a.name) + '</div><iframe src="http://127.0.0.1:' + a.port + '/" title="' + escapeHtml(a.name) + ' preview" referrerpolicy="no-referrer"></iframe>'
        : '<div class="preview-unavailable"><div class="icon">&#9888;</div><div style="font-weight:600">Server unavailable</div><div style="font-size:11px; margin-top:6px">Port ' + a.port + ' not responding</div></div>';

      var featuresHtml = '';
      if (a.changes.features.length > 0) {
        featuresHtml = a.changes.features.map(function(f) {
          return '<span class="feature-chip">' + escapeHtml(f.feature) + '</span><span class="owner-chip">' + escapeHtml(f.owner) + '</span>';
        }).join('');
      } else {
        featuresHtml = '<span style="color:var(--muted); font-size:11px">No feature changes detected</span>';
      }

      var tscBadge = '<span class="badge badge-build-none">tsc: —</span>';
      var buildBadge = '<span class="badge badge-build-none">build: —</span>';
      if (a.build) {
        tscBadge = '<span class="badge ' + (a.build.tsc.pass ? 'badge-tsc-pass' : 'badge-tsc-fail') + '">tsc: ' + (a.build.tsc.pass ? 'pass' : 'fail') + '</span>';
        buildBadge = '<span class="badge ' + (a.build.build.pass ? 'badge-build-pass' : 'badge-build-fail') + '">build: ' + (a.build.build.pass ? 'pass' : 'fail') + '</span>';
      }

      var filesHtml = '';
      if (a.changes.filesChanged.length > 0) {
        filesHtml = '<div style="font-size:10px; color:var(--muted); margin-top:8px; font-family:monospace; max-height:60px; overflow:hidden;">' +
          a.changes.filesChanged.slice(0, 6).map(function(f) { return '&#9654; ' + escapeHtml(f); }).join('<br>') +
          (a.changes.filesChanged.length > 6 ? '<br><span style="color:var(--muted)">&#8230;and ' + (a.changes.filesChanged.length - 6) + ' more</span>' : '') +
          '</div>';
      }

      var commitsAhead = a.git.commitsAheadOfDev > 0 ? '<span class="git-stat"><span class="num warn">' + a.git.commitsAheadOfDev + '</span> ahead</span>' : '';
      var commitsBehind = a.git.commitsBehindDev > 0 ? '<span class="git-stat"><span class="num warn">' + a.git.commitsBehindDev + '</span> behind</span>' : '';

      var html = [
        '<div class="' + cardClass + '">',
        '<div class="card-header">',
        '<div class="agent-identity">',
        '<div class="agent-name">' + escapeHtml(a.name) + '</div>',
        '<div class="agent-meta"><span class="agent-branch">' + escapeHtml(a.branch) + '</span><span class="port-chip">:' + a.port + '</span></div>',
        '</div>',
        '<span class="status-badge ' + badgeClass + '">' + (a.server.online ? 'ONLINE' : 'OFFLINE') + '</span>',
        '</div>',
        '<div class="task-box">',
        '<span class="task-label">' + a.taskStatus.toUpperCase() + '</span>',
        '<div class="task-desc">' + escapeHtml(taskDesc) + '</div>',
        '</div>',
        '<div class="git-stats">',
        '<span class="git-stat"><span class="num ' + (a.git.uncommitted.length > 0 ? 'warn' : 'ok') + '">' + a.git.uncommitted.length + '</span> changes</span>',
        '<span class="git-stat"><span class="num ' + (a.git.stagedCount > 0 ? 'warn' : 'ok') + '">' + a.git.stagedCount + '</span> staged</span>',
        '<span class="git-stat"><span class="num ' + (a.git.untrackedCount > 0 ? 'warn' : 'ok') + '">' + a.git.untrackedCount + '</span> untracked</span>',
        commitsAhead, commitsBehind,
        '</div>',
        '<div class="preview-wrap">' + previewHtml + '</div>',
        '<div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:var(--muted); margin-top:8px;">Features modified</div>',
        '<div style="margin-bottom:8px;">' + featuresHtml + '</div>',
        '<div class="build-status">' + tscBadge + ' ' + buildBadge + '</div>',
        filesHtml,
        '<div class="actions">',
        '<a href="http://127.0.0.1:' + a.port + '" target="_blank" rel="noopener">Open Preview</a>',
        '<a href="#" class="secondary" onclick="alert(\'' + escapeHtml(a.path) + '\')">Path</a>',
        '</div>',
        '</div>'
      ].join('');
      container.innerHTML += html;
    });
  }

  function renderIntegration(state) {
    var container = document.getElementById('integration-container');
    container.innerHTML = '';
    if (!state.integration || state.integration.length === 0) {
      container.innerHTML = '<div class="empty">No integration data available.</div>';
      return;
    }
    var rows = state.integration.map(function(item) {
      var statusClass = 'status-' + item.status;
      var statusLabel = item.status.charAt(0).toUpperCase() + item.status.slice(1);
      var conflictHtml = '';
      if (item.conflicts.length > 0) {
        conflictHtml = '<div class="conflict-list">&#9888; Conflicts: ' + item.conflicts.slice(0,3).join(', ') + (item.conflicts.length > 3 ? '...' : '') + '</div>';
      }
      var tscBadge = item.tscPass === null ? '<span class="badge badge-build-none">tsc: —</span>' :
        '<span class="badge ' + (item.tscPass ? 'badge-tsc-pass' : 'badge-tsc-fail') + '">tsc: ' + (item.tscPass ? 'pass' : 'fail') + '</span>';
      var buildBadge = item.buildPass === null ? '<span class="badge badge-build-none">build: —</span>' :
        '<span class="badge ' + (item.buildPass ? 'badge-build-pass' : 'badge-build-fail') + '">build: ' + (item.buildPass ? 'pass' : 'fail') + '</span>';
      var featuresHtml = item.features.length > 0 ? item.features.map(function(f){return '<span class="feature-chip">'+escapeHtml(f)+'</span>'}).join('') : '<span style="color:var(--muted);font-size:10px">none</span>';
      var port = PORT_FOR_AGENT[item.agent] || 0;
      return [
        '<tr>',
        '<td><strong>' + escapeHtml(item.agent) + '</strong><br><span style="font-size:10px;color:var(--muted);font-family:monospace">' + escapeHtml(item.branch) + '</span></td>',
        '<td>' + item.commitsAhead + '<br><span style="font-size:10px;color:var(--muted)">+' + item.commitsBehind + ' behind</span></td>',
        '<td>' + item.uncommitted + '</td>',
        '<td>' + featuresHtml + '</td>',
        '<td>' + tscBadge + '<br>' + buildBadge + '</td>',
        '<td><span class="status-chip ' + statusClass + '">' + statusLabel + '</span>' + conflictHtml + '</td>',
        '<td><a href="http://127.0.0.1:' + port + '" target="_blank" rel="noopener">Preview</a></td>',
        '</tr>'
      ].join('');
    });
    container.innerHTML = [
      '<div class="table-wrap">',
      '<table>',
      '<thead><tr>',
      '<th>Agent</th>',
      '<th>Commits ahead / behind</th>',
      '<th>Uncommitted</th>',
      '<th>Features</th>',
      '<th>Build Status</th>',
      '<th>Integration Status</th>',
      '<th>Preview</th>',
      '</tr></thead>',
      '<tbody>' + rows.join('') + '</tbody>',
      '</table>',
      '</div>',
      '<p style="font-size:11px;color:var(--muted);margin-top:10px;">Integration status is derived from live git state and build checks. "Ready" means commits exist ahead of development, tsc and build pass, and no file conflicts with development are detected. No merges are performed automatically.</p>',
      '</div>'
    ].join('');
  }

  showTab(currentTab);
  fetchState();
  setInterval(fetchState, interval);
  document.querySelectorAll('.nav-tab').forEach(function(el) {
    el.addEventListener('click', function() { showTab(el.dataset.tab); });
  });
})();
`;

function renderDashboard(state) {
  var codingAgents = state.agents;
  var infraAgents = state.infrastructure || [];
  var summary = state.summary;
  var combined = state.combinedServer;

  var statOnlineClass = summary.online === summary.totalAgents ? 'ok' : (summary.online > 0 ? 'warn' : 'danger');
  var statOfflineClass = summary.offline > 0 ? 'danger' : 'ok';

  var combinedPreview = combined.online
    ? '<iframe src="http://127.0.0.1:' + COMBINED_PORT + '/" title="Combined development branch" referrerpolicy="no-referrer"></iframe>'
    : '<div class="preview-unavailable"><div class="icon">&#9888;</div><div style="font-weight:600">Development server unavailable</div><div style="font-size:11px; margin-top:6px">Port ' + COMBINED_PORT + ' not responding</div></div>';

  var infraCards = '';
  if (infraAgents.length > 0) {
    infraCards = infraAgents.map(function(a) {
      var badgeClass = a.server.online ? 'status-online' : 'status-offline';
      var previewHtml = a.server.online
        ? '<div class="preview-label">' + escapeHtml(a.name) + '</div><iframe src="http://127.0.0.1:' + a.port + '/" title="' + escapeHtml(a.name) + ' preview" referrerpolicy="no-referrer"></iframe>'
        : '<div class="preview-unavailable"><div class="icon">&#9888;</div><div style="font-weight:600">Server unavailable</div><div style="font-size:11px; margin-top:6px">Port ' + a.port + ' not responding</div></div>';
      return [
        '<div class="card ' + (a.server.online ? 'online' : 'offline') + '">',
        '<div class="card-header">',
        '<div class="agent-identity">',
        '<div class="agent-name">' + escapeHtml(a.name) + '</div>',
        '<div class="agent-meta"><span class="agent-branch">' + escapeHtml(a.branch) + '</span><span class="port-chip">:' + a.port + '</span></div>',
        '</div>',
        '<span class="status-badge ' + badgeClass + '">' + (a.server.online ? 'ONLINE' : 'OFFLINE') + '</span>',
        '</div>',
        '<div class="task-box">',
        '<span class="task-label">INFRASTRUCTURE</span>',
        '<div class="task-desc">System coordination worktree</div>',
        '</div>',
        '<div class="preview-wrap">' + previewHtml + '</div>',
        '<div class="actions">',
        '<a href="http://127.0.0.1:' + a.port + '" target="_blank" rel="noopener">Open Preview</a>',
        '<a href="#" class="secondary" onclick="alert(\'' + escapeHtml(a.path) + '\')">Path</a>',
        '</div>',
        '</div>'
      ].join('');
    }).join('');
  }

  var js = JS_TEMPLATE
    .replace('POLL_MS', POLL_INTERVAL_MS)
    .replace('PORT_REGISTRY_DATA', JSON.stringify(PORT_REGISTRY));

  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>MyTravelExpert — AI Development Command Center</title>\n<style>' + CSS + '</style>\n</head>\n<body>\n  <div class="header">\n    <h1>&#128187; MyTravelExpert — AI Development Command Center</h1>\n    <div class="subtitle">Agent worktree monitoring · Live previews · Git change detection · Build status · Integration tracking</div>\n    <div class="meta"><span class="dot"></span>Live · Updated <span id="updated">' + new Date(state.updated).toLocaleTimeString() + '</span> · Auto-refresh every ' + (POLL_INTERVAL_MS / 1000) + 's · <a href="#" style="color:var(--accent)" onclick="location.reload()">Refresh</a></div>\n  </div>\n\n  <div class="stats">\n    <div class="stat"><span class="label">Coding Agents</span><span class="value muted" id="stat-total">' + summary.totalAgents + '</span></div>\n    <div class="stat"><span class="label">Online Servers</span><span class="value ' + statOnlineClass + '" id="stat-online">' + summary.online + '</span></div>\n    <div class="stat"><span class="label">Offline Servers</span><span class="value ' + statOfflineClass + '" id="stat-offline">' + summary.offline + '</span></div>\n    <div class="stat"><span class="label">Total Changes</span><span class="value warn" id="stat-changes">' + summary.totalChanges + '</span></div>\n  </div>\n\n  <div class="nav">\n    <button class="nav-tab active" data-tab="overview">Overview</button>\n    <button class="nav-tab" data-tab="integration">Integration</button>\n  </div>\n\n  <div class="container active" id="overview-view">\n    <div class="section">\n      <div class="section-header">\n        <div>\n          <h2>&#128101; Coding Agents &amp; Live Previews</h2>\n          <p class="subtitle">Each iframe shows that agent\'s own Vite dev server — changes appear live via hot-reload.</p>\n        </div>\n      </div>\n      <div class="agents-grid" id="agents-container"></div>\n    </div>\n' + (infraCards ? '\n    <div class="section">\n      <div class="section-header">\n        <div>\n          <h2>&#128204; Infrastructure</h2>\n          <p class="subtitle">Shared system worktrees (not coding agents).</p>\n        </div>\n      </div>\n      <div class="agents-grid">' + infraCards + '</div>\n    </div>' : '') + '\n  </div>\n\n  <div class="container" id="integration-view">\n    <div class="section">\n      <div class="section-header">\n        <div>\n          <h2>&#128204; Integration Tracking</h2>\n          <p class="subtitle">Derived from git state and build checks. No merges are performed automatically.</p>\n        </div>\n      </div>\n      <div id="integration-container"></div>\n    </div>\n\n    <div class="section">\n      <div class="section-header">\n        <div>\n          <h2>&#128279; Combined Development Branch</h2>\n          <p class="subtitle">Integrated preview of the <code>development</code> branch — distinct from individual agent previews and from production.</p>\n        </div>\n        <span class="status-badge ' + (combined.online ? 'status-online' : 'status-offline') + '">' + (combined.online ? 'ONLINE (port ' + COMBINED_PORT + ')' : 'OFFLINE') + '</span>\n      </div>\n      <div class="preview-wrap">' + combinedPreview + '</div>\n      <div class="actions" style="margin-top:12px;">\n        <a href="http://127.0.0.1:' + COMBINED_PORT + '" target="_blank" rel="noopener">Open Integrated Preview</a>\n      </div>\n    </div>\n  </div>\n\n  <div class="refresh-info">\n    All state is read live from git worktrees and HTTP server checks. Individual agent previews use each agent\'s existing Vite hot-reload server. Build results are cached per commit for 30 seconds. Production (<code>https://mytravelexpert.me</code>) is never accessed or modified.\n  </div>\n\n  <script>' + js + '</script>\n</body>\n</html>';
}

// HTTP server
const server = createServer(async function(req, res) {
  var url = new URL(req.url || '/', 'http://localhost:' + MONITOR_PORT);
  var path = url.pathname;
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (path === '/') {
    await pollAll();
    var codingAgents = agents.filter(function(a) { return !a.infrastructure; });
    var infraAgents = agents.filter(function(a) { return a.infrastructure; });
    var state = {
      agents: codingAgents,
      infrastructure: infraAgents,
      combinedServer: combinedServer,
      integration: computeIntegration(),
      summary: {
        totalAgents: codingAgents.length,
        online: codingAgents.filter(function(a) { return a.server.online; }).length,
        offline: codingAgents.filter(function(a) { return !a.server.online; }).length,
        totalChanges: codingAgents.reduce(function(sum, a) { return sum + a.git.uncommitted.length; }, 0),
      },
      updated: new Date().toISOString(),
    };
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(renderDashboard(state));
    return;
  }

  if (path === '/api/state') {
    await pollAll();
    var codingAgents = agents.filter(function(a) { return !a.infrastructure; });
    var infraAgents = agents.filter(function(a) { return a.infrastructure; });
    var state = {
      agents: codingAgents,
      infrastructure: infraAgents,
      combinedServer: combinedServer,
      integration: computeIntegration(),
      summary: {
        totalAgents: codingAgents.length,
        online: codingAgents.filter(function(a) { return a.server.online; }).length,
        offline: codingAgents.filter(function(a) { return !a.server.online; }).length,
        totalChanges: codingAgents.reduce(function(sum, a) { return sum + a.git.uncommitted.length; }, 0),
      },
      updated: new Date().toISOString(),
    };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(state));
    return;
  }

  var m = path.match(/^\/api\/agent\/([^\/]+)\/diff$/);
  if (m) {
    var name = m[1];
    var agent = null;
    for (var i = 0; i < agents.length; i++) {
      if (agents[i].name === name) { agent = agents[i]; break; }
    }
    if (!agent) { res.writeHead(404); res.end('Agent not found'); return; }
    var diff = runGit(agent.path, ['diff', 'development..HEAD']);
    var stat = runGit(agent.path, ['diff', '--stat', 'development..HEAD']);
    var log = runGit(agent.path, ['log', '--oneline', 'development..HEAD']);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      agent: name,
      branch: agent.branch,
      commitsAhead: agent.git.commitsAheadOfDev,
      diffStat: stat,
      diff: diff.substring(0, 50000),
      log: log,
    }));
    return;
  }

  var m2 = path.match(/^\/api\/agent\/([^\/]+)\/build$/);
  if (m2) {
    var name2 = m2[1];
    var agent2 = null;
    for (var i = 0; i < agents.length; i++) {
      if (agents[i].name === name2) { agent2 = agents[i]; break; }
    }
    if (!agent2) { res.writeHead(404); res.end('Agent not found'); return; }
    var build = agent2.build;
    if (!build) {
      buildQueue.push(name2);
      processBuildQueue();
      res.writeHead(202, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ agent: name2, status: 'build_queued' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(build));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

server.listen(MONITOR_PORT, '127.0.0.1', function() {
  console.log('[command-center] MyTravelExpert AI Development Command Center running at http://127.0.0.1:' + MONITOR_PORT);
  console.log('[command-center] Monitoring agent worktrees from ' + WORKTREES_DIR);
  console.log('[command-center] Combined development branch on port ' + COMBINED_PORT);
  pollAll();
});
