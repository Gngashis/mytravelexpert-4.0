#!/usr/bin/env node
/**
 * MyTravelExpert — Six-Agent Coordination Control Plane (Hardened v2)
 *
 * Guarantees:
 * - OS-level atomic directory lock for registry mutations (.coordination/.registry.lock)
 * - OS-level atomic directory lock for serialized integration (.coordination/.integration.lock)
 * - Atomic registry writes (temp file + fsync + rename)
 * - Canonical POSIX path normalization + directory/file overlap conflict detection
 * - Lock extension, heartbeat, interrupt, stale-lock inspection, safe recovery & safe release
 * - Shared dependency/lockfile/config protection & node_modules symlink isolation
 * - Multi-gate integration acceptance (explicit authorization, scope/ownership, clean canonical tree,
 *   base-commit & merge-tree conflict check, TypeScript, regression tests, production build,
 *   and browser verification for visual assignments) with automatic merge-abort rollback.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const DEFAULT_SOURCE_DIR = '/Users/agng/Projects/MyTravelExpert-Primary-Cinematic/source';
const DEFAULT_WORKTREES_ROOT = '/Users/agng/Projects/MyTravelExpert-Primary-Cinematic/worktrees';

const SOURCE_DIR = path.resolve(process.env.COORD_SOURCE_DIR || DEFAULT_SOURCE_DIR);
const WORKTREES_ROOT = path.resolve(process.env.COORD_WORKTREES_ROOT || DEFAULT_WORKTREES_ROOT);
const TARGET_BRANCH = process.env.COORD_TARGET_BRANCH || 'development';
const COORD_DIR = path.join(SOURCE_DIR, '.coordination');
const REGISTRY_PATH = path.join(COORD_DIR, 'REGISTRY.json');
const REGISTRY_LOCK_DIR = path.join(COORD_DIR, '.registry.lock');
const INTEGRATION_LOCK_DIR = path.join(COORD_DIR, '.integration.lock');
const INTEGRATION_LOG_PATH = path.join(COORD_DIR, 'integration-log.jsonl');

const LOCK_TIMEOUT_MS = Number(process.env.COORD_LOCK_TIMEOUT_MS || 15000);
const INTEGRATION_LOCK_TIMEOUT_MS = Number(process.env.COORD_INTEGRATION_LOCK_TIMEOUT_MS || 20000);
const STALE_FS_LOCK_MS = Number(process.env.COORD_STALE_FS_LOCK_MS || 30000);
const DEFAULT_TTL_MINUTES = 120;

const SHARED_DEPENDENCY_FILES = new Set([
  'package.json',
  'bun.lock',
  'tsconfig.json',
  'vite.config.ts',
  'vercel.json',
  'index.html',
]);

const FORBIDDEN_LOCKFILES = new Set([
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
]);

const BUILD_REQUIRED_PREFIXES = ['src/', 'api/'];
const BUILD_REQUIRED_EXACT = new Set(['index.html', 'vite.config.ts', 'tsconfig.json', 'package.json']);

const VISUAL_PREFIXES = ['src/components/', 'src/pages/', 'src/styles/', 'public/'];
const VISUAL_EXACT = new Set(['index.html']);

const PATH_ENV = [
  '/opt/homebrew/bin',
  '/usr/local/bin',
  path.join(os.homedir(), '.bun', 'bin'),
  process.env.PATH || '/usr/bin:/bin:/usr/sbin:/sbin',
].join(':');

function nowIso() {
  return new Date().toISOString();
}

function sleepSync(ms) {
  const sab = new SharedArrayBuffer(4);
  const ia = new Int32Array(sab);
  Atomics.wait(ia, 0, 0, Math.max(1, Math.floor(ms)));
}

function runCmd(cmd, args, opts = {}) {
  const { cwd = SOURCE_DIR, capture = true, allowFail = false } = opts;
  try {
    const out = execFileSync(cmd, args, {
      cwd,
      env: { ...process.env, PATH: PATH_ENV },
      encoding: 'utf8',
      stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    });
    return { ok: true, stdout: typeof out === 'string' ? out : '', stderr: '', code: 0 };
  } catch (err) {
    if (!allowFail) throw err;
    return {
      ok: false,
      stdout: err.stdout ? String(err.stdout) : '',
      stderr: err.stderr ? String(err.stderr) : (err.message || ''),
      code: typeof err.status === 'number' ? err.status : 1,
    };
  }
}

function git(cwd, args, opts = {}) {
  return runCmd('git', args, { cwd, ...opts });
}

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err && err.code === 'EPERM';
  }
}

/**
 * OS-level exclusive lock using atomic mkdirSync.
 */
function acquireFsLock(lockDir, label, timeoutMs = LOCK_TIMEOUT_MS) {
  fs.mkdirSync(COORD_DIR, { recursive: true });
  const deadline = Date.now() + timeoutMs;
  const nonce = crypto.randomBytes(6).toString('hex');
  const metaPath = path.join(lockDir, 'owner.json');

  while (true) {
    try {
      fs.mkdirSync(lockDir);
      const meta = {
        label,
        pid: process.pid,
        host: os.hostname(),
        nonce,
        acquiredAt: nowIso(),
        acquiredAtMs: Date.now(),
      };
      fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');
      return () => releaseFsLock(lockDir, nonce);
    } catch (err) {
      if (!err || err.code !== 'EEXIST') throw err;

      // Check if lock is stale (dead PID AND older than STALE_FS_LOCK_MS)
      try {
        if (fs.existsSync(metaPath)) {
          const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
          const ageMs = Date.now() - (meta.acquiredAtMs || 0);
          if (ageMs > STALE_FS_LOCK_MS && !isPidAlive(meta.pid)) {
            fs.rmSync(lockDir, { recursive: true, force: true });
            continue;
          }
        } else {
          const st = fs.statSync(lockDir);
          if (Date.now() - st.mtimeMs > STALE_FS_LOCK_MS) {
            fs.rmSync(lockDir, { recursive: true, force: true });
            continue;
          }
        }
      } catch {
        // Lock disappeared or unreadable while checking; retry immediately.
      }

      if (Date.now() >= deadline) {
        let holder = 'unknown';
        try {
          if (fs.existsSync(metaPath)) holder = fs.readFileSync(metaPath, 'utf8').trim();
        } catch {}
        throw new Error(`Timed out waiting for ${label} lock (${lockDir}). Current holder: ${holder}`);
      }

      sleepSync(15 + Math.floor(Math.random() * 30));
    }
  }
}

function releaseFsLock(lockDir, expectedNonce) {
  try {
    const metaPath = path.join(lockDir, 'owner.json');
    if (fs.existsSync(metaPath)) {
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      if (meta.nonce && meta.nonce !== expectedNonce) return;
    }
    fs.rmSync(lockDir, { recursive: true, force: true });
  } catch {
    // Best-effort cleanup
  }
}

function withRegistryLock(label, fn) {
  const release = acquireFsLock(REGISTRY_LOCK_DIR, `registry:${label}`, LOCK_TIMEOUT_MS);
  try {
    return fn();
  } finally {
    release();
  }
}

function withIntegrationLock(label, fn, timeoutMs = INTEGRATION_LOCK_TIMEOUT_MS) {
  const release = acquireFsLock(INTEGRATION_LOCK_DIR, `integration:${label}`, timeoutMs);
  try {
    return fn();
  } finally {
    release();
  }
}

function loadRegistry() {
  if (!fs.existsSync(REGISTRY_PATH)) {
    throw new Error(`Registry not found at ${REGISTRY_PATH}`);
  }
  const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
  return JSON.parse(raw);
}

/**
 * Atomic write: temp file -> fsync -> rename.
 */
function saveRegistryAtomic(reg) {
  fs.mkdirSync(COORD_DIR, { recursive: true });
  const tmpPath = path.join(
    COORD_DIR,
    `.REGISTRY.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`
  );
  const payload = JSON.stringify(reg, null, 2) + '\n';
  const fd = fs.openSync(tmpPath, 'wx', 0o644);
  try {
    fs.writeSync(fd, payload, 0, 'utf8');
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmpPath, REGISTRY_PATH);
}

function appendIntegrationLog(entry) {
  fs.mkdirSync(COORD_DIR, { recursive: true });
  fs.appendFileSync(INTEGRATION_LOG_PATH, JSON.stringify(entry) + '\n', 'utf8');
}

/**
 * Canonical POSIX repo-relative path normalization.
 * Rejects path traversal outside SOURCE_DIR.
 */
function normalizeRepoPath(rawPath) {
  if (typeof rawPath !== 'string' || !rawPath.trim()) {
    throw new Error('Empty file path is not allowed.');
  }
  let p = rawPath.trim().replace(/\\/g, '/');

  if (path.isAbsolute(p)) {
    const resolved = path.resolve(p);
    const rel = path.relative(SOURCE_DIR, resolved);
    if (rel.startsWith('..') || path.isAbsolute(rel)) {
      throw new Error(`Path "${rawPath}" escapes repository root (${SOURCE_DIR}).`);
    }
    p = rel.replace(/\\/g, '/');
  }

  p = path.posix.normalize(p);
  if (p.startsWith('./')) p = p.slice(2);
  p = p.replace(/\/+$/, '');

  if (!p || p === '.' || p === '..' || p.startsWith('../')) {
    throw new Error(`Invalid or root-level path "${rawPath}" is not permitted for file ownership.`);
  }
  return p;
}

function normalizePathList(files) {
  const seen = new Set();
  const out = [];
  for (const f of files) {
    const norm = normalizeRepoPath(f);
    if (!seen.has(norm)) {
      seen.add(norm);
      out.push(norm);
    }
  }
  return out;
}

/**
 * True if two normalized paths are identical or one is an ancestor directory of the other.
 */
function pathsOverlap(a, b) {
  return a === b || a.startsWith(b + '/') || b.startsWith(a + '/');
}

function isPathCoveredByOwned(filePath, ownedFiles) {
  const normFile = normalizeRepoPath(filePath);
  for (const owned of ownedFiles) {
    const normOwned = normalizeRepoPath(owned);
    if (normFile === normOwned || normFile.startsWith(normOwned + '/')) {
      return true;
    }
  }
  return false;
}

function checkConflicts(reg, agentId, normalizedFiles) {
  const conflicts = [];
  for (const [otherAgent, info] of Object.entries(reg.agents)) {
    if (otherAgent === agentId) continue;
    // Protect both active AND interrupted agents' locks!
    if (info.status !== 'active' && info.status !== 'interrupted') continue;
    const otherFiles = (info.ownedFiles || []).map((f) => {
      try {
        return normalizeRepoPath(f);
      } catch {
        return f;
      }
    });
    for (const reqFile of normalizedFiles) {
      for (const owned of otherFiles) {
        if (pathsOverlap(reqFile, owned)) {
          conflicts.push({
            requested: reqFile,
            owned,
            owner: otherAgent,
            ownerStatus: info.status,
            task: info.task,
          });
        }
      }
    }
  }
  return conflicts;
}

function checkDependencyPolicy(normalizedFiles, allowSharedDeps) {
  const forbidden = [];
  const sharedDeps = [];
  for (const f of normalizedFiles) {
    const base = path.posix.basename(f);
    if (FORBIDDEN_LOCKFILES.has(base)) {
      forbidden.push(f);
    }
    if (SHARED_DEPENDENCY_FILES.has(f) || f.startsWith('node_modules')) {
      sharedDeps.push(f);
    }
  }
  if (forbidden.length > 0) {
    return {
      ok: false,
      error: `Forbidden non-bun lockfile(s): ${forbidden.join(', ')}. This project uses bun (bun.lock) exclusively.`,
    };
  }
  if (sharedDeps.length > 0 && !allowSharedDeps) {
    return {
      ok: false,
      error: `Shared dependency/config file(s) require explicit coordination (--allow-shared-deps): ${sharedDeps.join(', ')}.`,
    };
  }
  return { ok: true, sharedDeps };
}

function getHeadSha(repoDir, ref = 'HEAD') {
  const res = git(repoDir, ['rev-parse', ref], { allowFail: true });
  return res.ok ? res.stdout.trim() : null;
}

function parsePorcelain(porcelainOut) {
  const trackedDirty = [];
  const untracked = [];
  for (const line of porcelainOut.split('\n')) {
    if (!line) continue;
    const xy = line.slice(0, 2);
    let filePath = line.slice(3).trim();
    if (filePath.includes(' -> ')) {
      filePath = filePath.split(' -> ').pop().trim();
    }
    filePath = filePath.replace(/^"|"$/g, '');
    if (xy === '??') {
      untracked.push(filePath);
    } else {
      trackedDirty.push({ status: xy, path: filePath });
    }
  }
  return { trackedDirty, untracked };
}

function getWorktreeDirtyInfo(worktreePath, ownedFiles = []) {
  if (!worktreePath || !fs.existsSync(worktreePath)) {
    return { exists: false, trackedDirty: [], untracked: [], relevantDirty: [] };
  }
  const res = git(worktreePath, ['status', '--porcelain'], { allowFail: true });
  if (!res.ok) {
    return { exists: true, error: res.stderr, trackedDirty: [], untracked: [], relevantDirty: [] };
  }
  const parsed = parsePorcelain(res.stdout);
  const trackedDirty = parsed.trackedDirty;
  // Ignore coord-managed read-only node_modules symlink if .gitignore uses trailing slash
  const untracked = parsed.untracked.filter((p) => {
    if (p === 'node_modules') {
      try {
        if (fs.lstatSync(path.join(worktreePath, 'node_modules')).isSymbolicLink()) return false;
      } catch {}
    }
    return true;
  });
  const allPaths = [...trackedDirty.map((d) => d.path), ...untracked];
  const relevantDirty =
    path.resolve(worktreePath) === SOURCE_DIR && ownedFiles.length > 0
      ? allPaths.filter((p) => {
          try {
            return isPathCoveredByOwned(p, ownedFiles);
          } catch {
            return false;
          }
        })
      : allPaths;
  return { exists: true, trackedDirty, untracked, relevantDirty };
}

function parseFlags(args) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = args[i + 1];
      if (key === 'desc') {
        flags.desc = args.slice(i + 1).join(' ');
        break;
      }
      if (next !== undefined && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(a);
    }
  }
  return { positional, flags };
}

function computeFileHash(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const h = crypto.createHash('sha256');
  h.update(fs.readFileSync(filePath));
  return h.digest('hex').slice(0, 16);
}

function requiresBuild(changedFiles) {
  return changedFiles.some(
    (f) => BUILD_REQUIRED_EXACT.has(f) || BUILD_REQUIRED_PREFIXES.some((p) => f.startsWith(p))
  );
}

function requiresBrowserVerification(changedFiles) {
  return changedFiles.some(
    (f) =>
      VISUAL_EXACT.has(f) ||
      f.endsWith('.css') ||
      VISUAL_PREFIXES.some((p) => f.startsWith(p))
  );
}

function evaluateIntegrationGates(agentId, info, options = {}) {
  const gates = [];
  const addGate = (name, status, detail) => gates.push({ name, status, detail });

  // Gate 1: Explicit Integration Authorization
  if (options.authorize && typeof options.authorize === 'string' && options.authorize.trim().length > 0) {
    addGate('explicit-authorization', 'PASS', `Authorized: ${options.authorize}`);
  } else {
    addGate(
      'explicit-authorization',
      'FAIL',
      'Missing explicit authorization (--authorize "<approver/reason>"). Passing tsc alone never authorizes integration.'
    );
  }

  // Basic metadata presence
  if (!info || !info.branch || !info.worktree) {
    addGate('assignment-state', 'FAIL', `No active branch/worktree found for ${agentId}.`);
    return { passed: false, gates, changedFiles: [] };
  }
  if (info.status !== 'active') {
    addGate('assignment-state', 'FAIL', `Agent status is "${info.status}" (must be "active"; run recover --resume first if interrupted).`);
  } else if (path.resolve(info.worktree) === SOURCE_DIR) {
    addGate('assignment-state', 'FAIL', 'Agent is working directly in canonical source instead of an isolated worktree.');
  } else if (!fs.existsSync(info.worktree)) {
    addGate('assignment-state', 'FAIL', `Worktree does not exist: ${info.worktree}`);
  } else {
    addGate('assignment-state', 'PASS', `Isolated worktree ${info.worktree} on branch ${info.branch}`);
  }

  // Gate 2: Agent worktree cleanliness + Scope & File Ownership
  let changedFiles = [];
  const wtDirty = getWorktreeDirtyInfo(info.worktree);
  if (wtDirty.exists && (wtDirty.trackedDirty.length > 0 || wtDirty.untracked.length > 0)) {
    addGate(
      'agent-worktree-clean',
      'FAIL',
      `Uncommitted files in agent worktree (${wtDirty.trackedDirty.length} tracked, ${wtDirty.untracked.length} untracked). Commit all changes first.`
    );
  } else if (wtDirty.exists) {
    addGate('agent-worktree-clean', 'PASS', 'Agent worktree is clean.');
  }

  const targetHead = getHeadSha(SOURCE_DIR, TARGET_BRANCH);
  const branchHead = getHeadSha(SOURCE_DIR, info.branch);
  const mergeBaseRes = git(SOURCE_DIR, ['merge-base', TARGET_BRANCH, info.branch], { allowFail: true });
  const mergeBase = mergeBaseRes.ok ? mergeBaseRes.stdout.trim() : null;

  if (!targetHead || !branchHead || !mergeBase) {
    addGate('scope-and-ownership', 'FAIL', `Unable to resolve git commits for ${TARGET_BRANCH} / ${info.branch}.`);
  } else {
    const diffRes = git(SOURCE_DIR, ['diff', '--name-only', `${mergeBase}..${info.branch}`], { allowFail: true });
    changedFiles = diffRes.ok
      ? diffRes.stdout
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
          .map((f) => normalizeRepoPath(f))
      : [];

    if (changedFiles.length === 0) {
      addGate('scope-and-ownership', 'FAIL', `Branch ${info.branch} has no committed changes relative to ${TARGET_BRANCH}.`);
    } else {
      const owned = info.ownedFiles || [];
      const outOfScope = changedFiles.filter((f) => !isPathCoveredByOwned(f, owned));
      const depCheck = checkDependencyPolicy(changedFiles, Boolean(info.allowSharedDeps));
      if (outOfScope.length > 0) {
        addGate(
          'scope-and-ownership',
          'FAIL',
          `Edits outside declared ownership: ${outOfScope.join(', ')}`
        );
      } else if (!depCheck.ok) {
        addGate('scope-and-ownership', 'FAIL', depCheck.error);
      } else {
        addGate(
          'scope-and-ownership',
          'PASS',
          `All ${changedFiles.length} changed file(s) are within declared ownership (${owned.join(', ')}).`
        );
      }
    }
  }

  // Gate 3: Canonical Git State (dirty canonical tree protection + uncommitted user change preservation)
  const curBranchRes = git(SOURCE_DIR, ['rev-parse', '--abbrev-ref', 'HEAD'], { allowFail: true });
  const curBranch = curBranchRes.ok ? curBranchRes.stdout.trim() : '';
  const canonDirty = getWorktreeDirtyInfo(SOURCE_DIR);
  if (curBranch !== TARGET_BRANCH) {
    addGate('canonical-git-state', 'FAIL', `Canonical source is on branch "${curBranch}", expected "${TARGET_BRANCH}".`);
  } else if (canonDirty.trackedDirty.length > 0) {
    addGate(
      'canonical-git-state',
      'FAIL',
      `Canonical working tree has ${canonDirty.trackedDirty.length} uncommitted tracked modification(s): ${canonDirty.trackedDirty
        .slice(0, 5)
        .map((d) => d.path)
        .join(', ')}. Refusing merge to protect uncommitted work.`
    );
  } else {
    // Check if any untracked file in canonical source collides with incoming changed files
    const untrackedSet = new Set(
      canonDirty.untracked.map((u) => {
        try {
          return normalizeRepoPath(u);
        } catch {
          return u;
        }
      })
    );
    const collisions = changedFiles.filter((f) => untrackedSet.has(f));
    if (collisions.length > 0) {
      addGate(
        'canonical-git-state',
        'FAIL',
        `Untracked file collision in canonical source: ${collisions.join(', ')}.`
      );
    } else {
      const note =
        canonDirty.untracked.length > 0
          ? `Clean tracked tree on ${TARGET_BRANCH} (${canonDirty.untracked.length} unrelated untracked file(s) will be preserved).`
          : `Clean working tree on ${TARGET_BRANCH}.`;
      addGate('canonical-git-state', 'PASS', note);
    }
  }

  // Gate 4: Base Commit Currency & Dry-Run Merge Conflict Check (git merge-tree)
  if (targetHead && branchHead) {
    const baseOutdated = info.baseCommit && info.baseCommit !== targetHead;
    if (baseOutdated && options.strictBase) {
      addGate(
        'base-commit-and-conflicts',
        'FAIL',
        `Base commit outdated (claimed at ${info.baseCommit.slice(0, 7)}, ${TARGET_BRANCH} is now ${targetHead.slice(0, 7)}) and --strict-base is set.`
      );
    } else {
      const mt = git(SOURCE_DIR, ['merge-tree', '--write-tree', TARGET_BRANCH, info.branch], { allowFail: true });
      if (!mt.ok) {
        addGate(
          'base-commit-and-conflicts',
          'FAIL',
          `Merge conflict detected by git merge-tree between ${TARGET_BRANCH} and ${info.branch}: ${(mt.stdout || mt.stderr).trim().slice(0, 240)}`
        );
      } else {
        const baseNote = baseOutdated
          ? `${TARGET_BRANCH} advanced (${info.baseCommit.slice(0, 7)} -> ${targetHead.slice(0, 7)}), but dry-run 3-way merge is conflict-free.`
          : `Base commit current (${targetHead.slice(0, 7)}) and merge-tree is conflict-free.`;
        addGate('base-commit-and-conflicts', 'PASS', baseNote);
      }
    }
  }

  // Gate 5: TypeScript Check (when tsconfig.json exists in worktree)
  const hasTsConfig = info.worktree && fs.existsSync(path.join(info.worktree, 'tsconfig.json'));
  if (hasTsConfig && !options.skipTsc) {
    const tsc = runCmd('bun', ['x', 'tsc', '--noEmit'], { cwd: info.worktree, allowFail: true });
    if (tsc.ok) {
      addGate('typescript', 'PASS', 'bun x tsc --noEmit passed with 0 errors.');
    } else {
      addGate('typescript', 'FAIL', `TypeScript failed: ${(tsc.stdout || tsc.stderr).trim().slice(0, 240)}`);
    }
  } else {
    addGate('typescript', 'SKIPPED', hasTsConfig ? 'Skipped by flag' : 'No tsconfig.json in worktree');
  }

  // Gate 6: Regression Tests
  const pkgPath = info.worktree ? path.join(info.worktree, 'package.json') : null;
  let hasTestScript = false;
  let hasBuildScript = false;
  if (pkgPath && fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      hasTestScript = Boolean(pkg.scripts && pkg.scripts.test);
      hasBuildScript = Boolean(pkg.scripts && pkg.scripts.build);
    } catch {}
  }

  if (options.testCmd) {
    const t = runCmd('sh', ['-c', options.testCmd], { cwd: info.worktree, allowFail: true });
    addGate('regression-tests', t.ok ? 'PASS' : 'FAIL', t.ok ? `Custom test passed: ${options.testCmd}` : (t.stderr || t.stdout).trim().slice(0, 240));
  } else if (hasTestScript) {
    if (options.skipTests) {
      addGate('regression-tests', 'SKIPPED', `Explicitly skipped: ${options.skipTests}`);
    } else {
      const t = runCmd('bun', ['run', 'test'], { cwd: info.worktree, allowFail: true });
      addGate('regression-tests', t.ok ? 'PASS' : 'FAIL', t.ok ? 'bun run test passed.' : `Regression tests failed: ${(t.stderr || t.stdout).trim().slice(0, 240)}`);
    }
  } else {
    addGate('regression-tests', 'SKIPPED', 'No test script in package.json');
  }

  // Gate 7: Production Build (when required)
  const buildNeeded = Boolean(options.requireBuild) || requiresBuild(changedFiles);
  if (buildNeeded && hasBuildScript) {
    if (options.skipBuild) {
      addGate('production-build', 'SKIPPED', `Explicitly skipped: ${options.skipBuild}`);
    } else {
      const b = runCmd('bun', ['run', 'build'], { cwd: info.worktree, allowFail: true });
      addGate('production-build', b.ok ? 'PASS' : 'FAIL', b.ok ? 'bun run build passed.' : `Build failed: ${(b.stderr || b.stdout).trim().slice(0, 240)}`);
    }
  } else {
    addGate('production-build', 'SKIPPED', buildNeeded ? 'No build script in package.json' : 'No app/build-impacting files changed');
  }

  // Gate 8: Browser Verification for Visual Assignments
  const visualNeeded = requiresBrowserVerification(changedFiles);
  if (visualNeeded) {
    if (options.browserVerified && typeof options.browserVerified === 'string' && options.browserVerified.trim().length > 0) {
      addGate('browser-verification', 'PASS', `Attested: ${options.browserVerified}`);
    } else {
      addGate(
        'browser-verification',
        'FAIL',
        'Visual/UI files changed. Provide --browser-verified "<evidence/notes>" after verifying on http://127.0.0.1:4560/.'
      );
    }
  } else {
    addGate('browser-verification', 'SKIPPED', 'No customer-facing visual files changed');
  }

  const passed = gates.every((g) => g.status === 'PASS' || g.status === 'SKIPPED');
  return { passed, gates, changedFiles };
}

// ============================================================================
// CLI COMMANDS
// ============================================================================

const [, , cmd, ...rawArgs] = process.argv;

try {
  if (!cmd || cmd === 'status') {
    const reg = loadRegistry();
    console.log('\n=== MYTRAVELEXPERT FIVE-AGENT COORDINATION CONTROL PLANE (v2.1) ===');
    console.log(`Primary URL: ${reg.primaryUrl} | Reference URL: ${reg.referenceUrl}`);
    console.log(`Canonical Source: ${SOURCE_DIR} | Target Branch: ${TARGET_BRANCH}\n`);
    for (const [agent, info] of Object.entries(reg.agents)) {
      const icon = info.status === 'active' ? '🟢' : info.status === 'interrupted' ? '🟡' : '⚪';
      console.log(`${icon} ${agent.padEnd(15)} | ${info.status.toUpperCase().padEnd(11)} | ${info.task || '(idle)'}`);
      if (info.ownedFiles && info.ownedFiles.length > 0) {
        console.log(`   Owned: ${info.ownedFiles.join(', ')}`);
      }
      if (info.worktree) {
        console.log(`   Worktree: ${info.worktree} (${info.branch || 'n/a'})${info.baseCommit ? ` [base ${info.baseCommit.slice(0, 7)}]` : ''}`);
      }
      if (info.sessionNote) {
        console.log(`   Note: ${info.sessionNote}`);
      }
    }
    console.log('');
    process.exit(0);
  }

  if (cmd === 'check') {
    const { positional } = parseFlags(rawArgs);
    if (positional.length === 0) {
      console.error('Usage: node scripts/coord.mjs check <file1> [file2 ...]');
      process.exit(1);
    }
    const normalized = normalizePathList(positional);
    const reg = loadRegistry();
    const conflicts = checkConflicts(reg, '__none__', normalized);
    if (conflicts.length > 0) {
      console.error('❌ CONFLICT DETECTED:');
      for (const c of conflicts) {
        console.error(`  - "${c.requested}" overlaps "${c.owned}" owned by ${c.owner} [${c.ownerStatus}] ("${c.task}")`);
      }
      process.exit(1);
    }
    console.log(`✅ All ${normalized.length} normalized path(s) are available: ${normalized.join(', ')}`);
    process.exit(0);
  }

  if (cmd === 'claim') {
    const [agentId, taskSlug, ...rest] = rawArgs;
    if (!agentId || !taskSlug) {
      console.error('Usage: node scripts/coord.mjs claim <agent-id> <task-slug> <file1> [file2 ...] [--allow-shared-deps] [--desc "<task>"]');
      process.exit(1);
    }
    const { positional: rawFiles, flags } = parseFlags(rest);
    if (rawFiles.length === 0) {
      console.error('❌ Must specify at least one file or directory to claim.');
      process.exit(1);
    }
    const files = normalizePathList(rawFiles);
    const allowSharedDeps = Boolean(flags['allow-shared-deps']);
    const desc = typeof flags.desc === 'string' && flags.desc.trim() ? flags.desc.trim() : taskSlug;

    const depCheck = checkDependencyPolicy(files, allowSharedDeps);
    if (!depCheck.ok) {
      console.error(`❌ DEPENDENCY POLICY BLOCK: ${depCheck.error}`);
      process.exit(1);
    }

    const branch = `agent/${agentId}/${taskSlug}`;
    const worktree = path.join(WORKTREES_ROOT, `${agentId}-${taskSlug}`);

    // Atomic claim: validate, provision isolated git worktree, and save registry under exclusive lock
    // Holding the lock across git worktree add prevents .git lock contention on simultaneous different-file claims
    let baseCommit = null;
    withRegistryLock(`claim:${agentId}`, () => {
      const reg = loadRegistry();
      if (!reg.agents[agentId]) {
        throw new Error(`Unknown agent: ${agentId}. Valid: ${Object.keys(reg.agents).join(', ')}`);
      }
      const existing = reg.agents[agentId];
      if (existing.status === 'active' || existing.status === 'interrupted') {
        throw new Error(
          `Agent ${agentId} already has a ${existing.status} assignment ("${existing.task}"). Use "extend" to add files, "recover" to resume, or "release" first.`
        );
      }

      const conflicts = checkConflicts(reg, agentId, files);
      if (conflicts.length > 0) {
        const lines = conflicts.map(
          (c) => `  - "${c.requested}" overlaps "${c.owned}" owned by ${c.owner} [${c.ownerStatus}] ("${c.task}")`
        );
        throw new Error(`CLAIM BLOCKED — FILE OWNERSHIP CONFLICT:\n${lines.join('\n')}`);
      }

      baseCommit = getHeadSha(SOURCE_DIR, TARGET_BRANCH);
      if (!baseCommit) {
        throw new Error(`Target branch "${TARGET_BRANCH}" not found in ${SOURCE_DIR}`);
      }

      fs.mkdirSync(WORKTREES_ROOT, { recursive: true });
      if (!fs.existsSync(worktree)) {
        const branchExists = git(SOURCE_DIR, ['show-ref', '--verify', '--quiet', `refs/heads/${branch}`], {
          allowFail: true,
        }).ok;
        if (branchExists) {
          git(SOURCE_DIR, ['worktree', 'add', worktree, branch], { capture: true });
        } else {
          git(SOURCE_DIR, ['worktree', 'add', '-b', branch, worktree, TARGET_BRANCH], { capture: true });
        }
      }

      // Shared dependency safety: NEVER symlink node_modules when allowSharedDeps is true!
      const nmSource = path.join(SOURCE_DIR, 'node_modules');
      const nmTarget = path.join(worktree, 'node_modules');
      if (allowSharedDeps) {
        if (fs.existsSync(nmTarget) && fs.lstatSync(nmTarget).isSymbolicLink()) {
          fs.unlinkSync(nmTarget);
        }
        console.log('⚠️  Shared dependency mode active: node_modules NOT symlinked to canonical source. Install isolated dependencies in this worktree.');
      } else if (fs.existsSync(nmSource) && !fs.existsSync(nmTarget)) {
        fs.symlinkSync(nmSource, nmTarget);
      }

      reg.agents[agentId] = {
        status: 'active',
        task: desc,
        branch,
        worktree,
        baseCommit,
        ownedFiles: files,
        allowSharedDeps,
        pid: process.pid,
        sessionNote: null,
        updatedAt: nowIso(),
      };
      saveRegistryAtomic(reg);
    });

    console.log(`✅ Claimed for ${agentId} (${files.length} path(s)) in worktree: ${worktree} [base ${baseCommit.slice(0, 7)}]`);
    process.exit(0);
  }

  if (cmd === 'extend') {
    const [agentId, ...rest] = rawArgs;
    if (!agentId) {
      console.error('Usage: node scripts/coord.mjs extend <agent-id> <file1> [file2 ...] [--allow-shared-deps]');
      process.exit(1);
    }
    const { positional: rawFiles, flags } = parseFlags(rest);
    if (rawFiles.length === 0) {
      console.error('❌ Must specify at least one file or directory to add.');
      process.exit(1);
    }
    const addFiles = normalizePathList(rawFiles);
    const allowSharedDepsFlag = Boolean(flags['allow-shared-deps']);

    const merged = withRegistryLock(`extend:${agentId}`, () => {
      const reg = loadRegistry();
      const info = reg.agents[agentId];
      if (!info) throw new Error(`Unknown agent: ${agentId}`);
      if (info.status !== 'active') {
        throw new Error(`Agent ${agentId} is not active (status: ${info.status}). Cannot extend lock.`);
      }
      const effectiveAllowDeps = Boolean(info.allowSharedDeps) || allowSharedDepsFlag;
      const depCheck = checkDependencyPolicy(addFiles, effectiveAllowDeps);
      if (!depCheck.ok) throw new Error(`DEPENDENCY POLICY BLOCK: ${depCheck.error}`);

      const conflicts = checkConflicts(reg, agentId, addFiles);
      if (conflicts.length > 0) {
        const lines = conflicts.map(
          (c) => `  - "${c.requested}" overlaps "${c.owned}" owned by ${c.owner} [${c.ownerStatus}] ("${c.task}")`
        );
        throw new Error(`EXTEND BLOCKED — FILE OWNERSHIP CONFLICT:\n${lines.join('\n')}`);
      }

      const combined = normalizePathList([...(info.ownedFiles || []), ...addFiles]);
      info.ownedFiles = combined;
      info.allowSharedDeps = effectiveAllowDeps;
      info.updatedAt = nowIso();
      saveRegistryAtomic(reg);
      return combined;
    });

    console.log(`✅ Extended lock for ${agentId}. Owned paths (${merged.length}): ${merged.join(', ')}`);
    process.exit(0);
  }

  if (cmd === 'heartbeat') {
    const [agentId, ...rest] = rawArgs;
    const { flags } = parseFlags(rest);
    if (!agentId) {
      console.error('Usage: node scripts/coord.mjs heartbeat <agent-id> [--note "..."]');
      process.exit(1);
    }
    withRegistryLock(`heartbeat:${agentId}`, () => {
      const reg = loadRegistry();
      const info = reg.agents[agentId];
      if (!info) throw new Error(`Unknown agent: ${agentId}`);
      if (info.status !== 'active') {
        throw new Error(`Agent ${agentId} is not active (status: ${info.status}).`);
      }
      info.updatedAt = nowIso();
      info.pid = process.pid;
      if (typeof flags.note === 'string') info.sessionNote = flags.note;
      saveRegistryAtomic(reg);
    });
    console.log(`✅ Heartbeat recorded for ${agentId} at ${nowIso()}.`);
    process.exit(0);
  }

  if (cmd === 'interrupt') {
    const [agentId, ...rest] = rawArgs;
    const { flags } = parseFlags(rest);
    if (!agentId) {
      console.error('Usage: node scripts/coord.mjs interrupt <agent-id> [--reason "..."]');
      process.exit(1);
    }
    withRegistryLock(`interrupt:${agentId}`, () => {
      const reg = loadRegistry();
      const info = reg.agents[agentId];
      if (!info) throw new Error(`Unknown agent: ${agentId}`);
      if (info.status !== 'active') {
        throw new Error(`Agent ${agentId} is not active (status: ${info.status}).`);
      }
      info.status = 'interrupted';
      info.sessionNote = typeof flags.reason === 'string' ? flags.reason : 'Session interrupted; locks retained for safe recovery';
      info.updatedAt = nowIso();
      saveRegistryAtomic(reg);
    });
    console.log(`🟡 Marked ${agentId} as INTERRUPTED. File locks remain protected until recovered or explicitly released.`);
    process.exit(0);
  }

  if (cmd === 'stale') {
    const { flags } = parseFlags(rawArgs);
    const reg = loadRegistry();
    const ttlMinutes = Number(flags.ttl || reg.lockTtlMinutes || DEFAULT_TTL_MINUTES);
    const now = Date.now();
    const staleList = [];

    for (const [agent, info] of Object.entries(reg.agents)) {
      if (info.status !== 'active' && info.status !== 'interrupted') continue;
      const updatedMs = info.updatedAt ? Date.parse(info.updatedAt) : 0;
      const ageMin = updatedMs ? Math.round((now - updatedMs) / 60000) : Infinity;
      const dirty = getWorktreeDirtyInfo(info.worktree, info.ownedFiles || []);
      const reasons = [];
      if (info.status === 'interrupted') reasons.push('status=interrupted');
      if (ageMin > ttlMinutes) reasons.push(`age=${ageMin}m > ttl=${ttlMinutes}m`);
      if (info.worktree && !dirty.exists) reasons.push('worktree-missing');
      if (reasons.length > 0) {
        staleList.push({
          agent,
          status: info.status,
          ageMin,
          reasons,
          uncommittedFiles: dirty.relevantDirty.length,
        });
      }
    }

    if (staleList.length === 0) {
      console.log(`✅ No stale or interrupted locks found (TTL: ${ttlMinutes}m).`);
    } else {
      console.log(`⚠️  Stale / interrupted locks detected (read-only; none auto-released):`);
      for (const s of staleList) {
        console.log(
          `  - ${s.agent} [${s.status}] (${s.reasons.join(', ')}) | uncommitted=${s.uncommittedFiles}`
        );
      }
    }
    process.exit(0);
  }

  if (cmd === 'recover') {
    const [agentId, ...rest] = rawArgs;
    const { flags } = parseFlags(rest);
    if (!agentId) {
      console.error('Usage: node scripts/coord.mjs recover <agent-id> [--resume | --release-safe]');
      process.exit(1);
    }

    if (flags.resume) {
      withRegistryLock(`recover-resume:${agentId}`, () => {
        const reg = loadRegistry();
        const info = reg.agents[agentId];
        if (!info) throw new Error(`Unknown agent: ${agentId}`);
        if (info.status !== 'interrupted' && info.status !== 'active') {
          throw new Error(`Agent ${agentId} is idle; nothing to resume.`);
        }
        if (info.worktree && !fs.existsSync(info.worktree)) {
          throw new Error(`Cannot resume: worktree is missing at ${info.worktree}`);
        }
        info.status = 'active';
        info.pid = process.pid;
        info.sessionNote = 'Resumed via coord.mjs recover --resume';
        info.updatedAt = nowIso();
        saveRegistryAtomic(reg);
      });
      console.log(`✅ Resumed ${agentId} assignment safely.`);
      process.exit(0);
    }

    if (flags['release-safe']) {
      withRegistryLock(`recover-release:${agentId}`, () => {
        const reg = loadRegistry();
        const info = reg.agents[agentId];
        if (!info) throw new Error(`Unknown agent: ${agentId}`);
        const dirty = getWorktreeDirtyInfo(info.worktree, info.ownedFiles || []);
        if (dirty.relevantDirty.length > 0) {
          throw new Error(
            `SAFE RELEASE BLOCKED: ${agentId} still has ${dirty.relevantDirty.length} uncommitted file(s): ${dirty.relevantDirty.join(', ')}`
          );
        }
        if (info.branch && info.branch !== TARGET_BRANCH) {
          const unmerged = git(SOURCE_DIR, ['rev-list', '--count', `${TARGET_BRANCH}..${info.branch}`], {
            allowFail: true,
          });
          const count = unmerged.ok ? Number(unmerged.stdout.trim()) : 0;
          if (count > 0) {
            throw new Error(
              `SAFE RELEASE BLOCKED: branch ${info.branch} has ${count} unmerged commit(s). Integrate or inspect before releasing.`
            );
          }
        }
        reg.agents[agentId] = {
          status: 'idle',
          task: null,
          branch: null,
          worktree: null,
          baseCommit: null,
          ownedFiles: [],
          allowSharedDeps: false,
          pid: null,
          sessionNote: null,
          updatedAt: nowIso(),
        };
        saveRegistryAtomic(reg);
      });
      console.log(`✅ Safely released clean assignment for ${agentId}.`);
      process.exit(0);
    }

    // Default read-only inspection
    const reg = loadRegistry();
    const info = reg.agents[agentId];
    if (!info) throw new Error(`Unknown agent: ${agentId}`);
    const dirty = getWorktreeDirtyInfo(info.worktree, info.ownedFiles || []);
    let unmergedCommits = 0;
    if (info.branch && info.branch !== TARGET_BRANCH) {
      const r = git(SOURCE_DIR, ['rev-list', '--count', `${TARGET_BRANCH}..${info.branch}`], { allowFail: true });
      if (r.ok) unmergedCommits = Number(r.stdout.trim());
    }
    console.log(`\n=== RECOVERY INFO FOR ${agentId} ===`);
    console.log(JSON.stringify(info, null, 2));
    console.log(`Worktree exists: ${dirty.exists}`);
    console.log(`Relevant uncommitted files: ${dirty.relevantDirty.length}${dirty.relevantDirty.length ? ` (${dirty.relevantDirty.join(', ')})` : ''}`);
    console.log(`Unmerged commits on branch: ${unmergedCommits}`);
    process.exit(0);
  }

  if (cmd === 'release') {
    const [agentId, ...rest] = rawArgs;
    const { flags } = parseFlags(rest);
    if (!agentId) {
      console.error('Usage: node scripts/coord.mjs release <agent-id> [--force]');
      process.exit(1);
    }
    const force = Boolean(flags.force);

    withRegistryLock(`release:${agentId}`, () => {
      const reg = loadRegistry();
      const info = reg.agents[agentId];
      if (!info) throw new Error(`Unknown agent: ${agentId}`);
      if (!force) {
        const dirty = getWorktreeDirtyInfo(info.worktree, info.ownedFiles || []);
        if (dirty.relevantDirty.length > 0) {
          throw new Error(
            `SAFE RELEASE BLOCKED: ${agentId} has ${dirty.relevantDirty.length} uncommitted file(s) (${dirty.relevantDirty.join(', ')}). Commit or pass --force explicitly.`
          );
        }
        if (info.branch && info.branch !== TARGET_BRANCH) {
          const r = git(SOURCE_DIR, ['rev-list', '--count', `${TARGET_BRANCH}..${info.branch}`], { allowFail: true });
          const unmerged = r.ok ? Number(r.stdout.trim()) : 0;
          if (unmerged > 0) {
            throw new Error(
              `SAFE RELEASE BLOCKED: branch ${info.branch} has ${unmerged} unmerged commit(s). Integrate first or pass --force explicitly.`
            );
          }
        }
      }
      reg.agents[agentId] = {
        status: 'idle',
        task: null,
        branch: null,
        worktree: null,
        baseCommit: null,
        ownedFiles: [],
        allowSharedDeps: false,
        pid: null,
        sessionNote: null,
        updatedAt: nowIso(),
      };
      saveRegistryAtomic(reg);
    });
    console.log(`✅ Released lock for ${agentId}${force ? ' (--force)' : ''}.`);
    process.exit(0);
  }

  if (cmd === 'deps-check') {
    const reg = loadRegistry();
    const pkgHash = computeFileHash(path.join(SOURCE_DIR, 'package.json'));
    const lockHash = computeFileHash(path.join(SOURCE_DIR, 'bun.lock'));
    const issues = [];

    for (const f of FORBIDDEN_LOCKFILES) {
      if (fs.existsSync(path.join(SOURCE_DIR, f))) {
        issues.push(`Forbidden lockfile found in canonical source: ${f}`);
      }
    }

    for (const [agent, info] of Object.entries(reg.agents)) {
      if (!info.worktree || !fs.existsSync(info.worktree) || path.resolve(info.worktree) === SOURCE_DIR) continue;
      const nmPath = path.join(info.worktree, 'node_modules');
      const isSymlink = fs.existsSync(nmPath) && fs.lstatSync(nmPath).isSymbolicLink();
      if (info.allowSharedDeps && isSymlink) {
        issues.push(`Agent ${agent} has allowSharedDeps=true but node_modules is still symlinked to canonical source!`);
      }
      const wtPkgHash = computeFileHash(path.join(info.worktree, 'package.json'));
      const wtLockHash = computeFileHash(path.join(info.worktree, 'bun.lock'));
      if (!info.allowSharedDeps && ((wtPkgHash && wtPkgHash !== pkgHash) || (wtLockHash && wtLockHash !== lockHash))) {
        issues.push(`Agent ${agent} worktree has uncoordinated package.json/bun.lock drift without allowSharedDeps=true.`);
      }
    }

    console.log(`Canonical package.json hash: ${pkgHash || 'n/a'} | bun.lock hash: ${lockHash || 'n/a'}`);
    if (issues.length > 0) {
      console.error('❌ SHARED DEPENDENCY SAFETY ISSUES:');
      for (const i of issues) console.error(`  - ${i}`);
      process.exit(1);
    }
    console.log('✅ Shared dependency & symlink safety checks passed.');
    process.exit(0);
  }

  if (cmd === 'gates' || cmd === 'integrate') {
    const [agentId, ...rest] = rawArgs;
    if (!agentId) {
      console.error(
        `Usage: node scripts/coord.mjs ${cmd} <agent-id> --authorize "<approver/reason>" [--browser-verified "<evidence>"] [--require-build] [--strict-base] [--test-cmd "<cmd>"] [--skip-tests "<reason>"] [--skip-build "<reason>"]`
      );
      process.exit(1);
    }
    const { flags } = parseFlags(rest);
    const gateOptions = {
      authorize: flags.authorize,
      browserVerified: flags['browser-verified'],
      requireBuild: Boolean(flags['require-build']),
      strictBase: Boolean(flags['strict-base']),
      testCmd: typeof flags['test-cmd'] === 'string' ? flags['test-cmd'] : null,
      skipTests: typeof flags['skip-tests'] === 'string' ? flags['skip-tests'] : null,
      skipBuild: typeof flags['skip-build'] === 'string' ? flags['skip-build'] : null,
      skipTsc: Boolean(flags['skip-tsc']),
    };

    if (cmd === 'gates') {
      const reg = loadRegistry();
      const info = reg.agents[agentId];
      const { passed, gates } = evaluateIntegrationGates(agentId, info, gateOptions);
      console.log(`\n=== INTEGRATION GATES (DRY-RUN) FOR ${agentId} ===`);
      for (const g of gates) {
        const icon = g.status === 'PASS' ? '✅' : g.status === 'SKIPPED' ? '⏭️' : '❌';
        console.log(`${icon} ${g.name.padEnd(28)} | ${g.status.padEnd(7)} | ${g.detail}`);
      }
      process.exit(passed ? 0 : 1);
    }

    // Actual serialized integration under exclusive integration writer lock!
    const startedAt = nowIso();
    withIntegrationLock(agentId, () => {
      const reg = loadRegistry();
      const info = reg.agents[agentId];
      const { passed, gates, changedFiles } = evaluateIntegrationGates(agentId, info, gateOptions);

      console.log(`\n=== INTEGRATION GATES FOR ${agentId} ===`);
      for (const g of gates) {
        const icon = g.status === 'PASS' ? '✅' : g.status === 'SKIPPED' ? '⏭️' : '❌';
        console.log(`${icon} ${g.name.padEnd(28)} | ${g.status.padEnd(7)} | ${g.detail}`);
      }

      if (!passed) {
        appendIntegrationLog({
          timestamp: nowIso(),
          startedAt,
          agentId,
          branch: info?.branch || null,
          outcome: 'BLOCKED_BY_GATES',
          gates,
        });
        throw new Error(`Integration blocked for ${agentId}: one or more acceptance gates failed.`);
      }

      const preMergeHead = getHeadSha(SOURCE_DIR, TARGET_BRANCH);
      console.log(`\n🔀 Merging ${info.branch} into ${TARGET_BRANCH} at ${SOURCE_DIR}...`);
      const mergeRes = git(
        SOURCE_DIR,
        ['merge', '--no-ff', info.branch, '-m', `integrate(${agentId}): merge ${info.branch} into ${TARGET_BRANCH}`],
        { allowFail: true }
      );

      if (!mergeRes.ok) {
        // Automatic rollback after failed integration
        const mergeHeadPath = path.join(SOURCE_DIR, '.git', 'MERGE_HEAD');
        if (fs.existsSync(mergeHeadPath)) {
          git(SOURCE_DIR, ['merge', '--abort'], { allowFail: true });
        }
        withRegistryLock(`integrate-fail:${agentId}`, () => {
          const fresh = loadRegistry();
          if (fresh.agents[agentId]) {
            fresh.agents[agentId].sessionNote = `Integration failed and rolled back cleanly: ${(mergeRes.stderr || mergeRes.stdout).trim().slice(0, 160)}`;
            fresh.agents[agentId].updatedAt = nowIso();
            saveRegistryAtomic(fresh);
          }
        });
        appendIntegrationLog({
          timestamp: nowIso(),
          startedAt,
          agentId,
          branch: info.branch,
          preMergeHead,
          outcome: 'MERGE_FAILED_ROLLED_BACK',
          error: (mergeRes.stderr || mergeRes.stdout).trim(),
        });
        throw new Error(`Merge failed and was rolled back cleanly via git merge --abort: ${(mergeRes.stderr || mergeRes.stdout).trim()}`);
      }

      const postMergeHead = getHeadSha(SOURCE_DIR, TARGET_BRANCH);
      withRegistryLock(`integrate-complete:${agentId}`, () => {
        const fresh = loadRegistry();
        fresh.agents[agentId] = {
          status: 'idle',
          task: null,
          branch: null,
          worktree: null,
          baseCommit: null,
          ownedFiles: [],
          allowSharedDeps: false,
          pid: null,
          sessionNote: `Integrated ${info.branch} -> ${postMergeHead?.slice(0, 7)}`,
          updatedAt: nowIso(),
        };
        saveRegistryAtomic(fresh);
      });

      appendIntegrationLog({
        timestamp: nowIso(),
        startedAt,
        agentId,
        branch: info.branch,
        preMergeHead,
        postMergeHead,
        changedFiles,
        authorize: gateOptions.authorize,
        outcome: 'INTEGRATED',
      });

      console.log(`✅ Integrated ${agentId} (${info.branch}) -> ${postMergeHead?.slice(0, 7)}. Port 4560 HMR serves updated code automatically.`);
    });
    process.exit(0);
  }

  console.error(`Unknown command: ${cmd}`);
  console.error('Available commands: status, check, claim, extend, heartbeat, interrupt, stale, recover, release, deps-check, gates, integrate');
  process.exit(1);
} catch (err) {
  console.error(`❌ ${err.message || err}`);
  process.exit(1);
}
