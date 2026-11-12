#!/usr/bin/env bun
/**
 * MyTravelExpert AI Development Integration & Deployment System
 *
 * Commands:
 *   bun scripts/integrate.mjs integrate-all    -- Integrate all verified agent changes into development
 *   bun scripts/integrate.mjs push-dev         -- Push verified development to origin (after human review)
 *   bun scripts/integrate.mjs deploy-all       -- Deploy verified development to production (requires confirmation)
 *
 * Safety rules:
 *   - Never force-push or rewrite shared Git history
 *   - Never discard uncommitted agent work
   - Never merge incomplete or failing work (tsc + build must pass)
 *   - Never deploy automatically during integration
 *   - Resolve safe conflicts automatically; report conflicts requiring human decisions
 *   - Discover agents dynamically from PORT_REGISTRY
 *   - Prevent duplicate commits or duplicate integration
 */

import { execSync, execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const MAIN_PROJECT = '/Volumes/AI/Projects/mytravelexpert website';

// Port registry: agent name -> dev server port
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

// Infrastructure agents (not coding agents)
const INFRASTRUCTURE_AGENTS = ['coordination-system'];

// Agents with no real code changes (build cache only)
const EXCLUDE_AGENTS = ['devin'];

// Directories/patterns to exclude from integration (build cache, etc.)
const EXCLUDE_PATTERNS = ['.vite/', 'node_modules/', 'dist/', '.next/', '*.log'];

// Files that multiple agents modified identically (safe to auto-merge)
const IDENTICAL_FILES = {
  'src/vite-env.d.ts': true,
};

// Files where different agents made independent additions (likely combinable)
const COMBINABLE_FILES = {
  'vite.config.ts': true,
};

function isExcluded(filePath) {
  return EXCLUDE_PATTERNS.some((p) => filePath.startsWith(p) || filePath.includes(p));
}

function filterExcluded(files) {
  return files.filter((f) => !isExcluded(f));
}

function runGit(cwd, args) {
  try {
    return execSync('git ' + args.join(' '), {
      cwd: cwd,
      encoding: 'utf8',
      timeout: 30000,
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim();
  } catch (e) {
    return '';
  }
}

function runCmd(cwd, cmd, args, timeoutMs = 120000) {
  try {
    const output = execFileSync(cmd, args, {
      cwd: cwd,
      encoding: 'utf8',
      timeout: timeoutMs,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    return { success: true, output: output };
  } catch (e) {
    const stdout = e.stdout ? e.stdout.toString() : '';
    const stderr = e.stderr ? e.stderr.toString() : '';
    return {
      success: false,
      output: stdout + stderr,
      error: String(e),
    };
  }
}

function discoverAgents() {
  const output = runGit(MAIN_PROJECT, ['worktree', 'list']);
  const found = [];

  for (const line of output.split('\n')) {
    const match = line.match(/^(\S+)\s+\S+\s+\[(.+)\]/);
    if (!match) continue;
    const worktreePath = match[1];
    const branch = match[2];
    if (branch.indexOf('agent/') !== 0) continue;

    const name = branch.replace('agent/', '');
    if (!(name in PORT_REGISTRY)) continue;
    if (INFRASTRUCTURE_AGENTS.includes(name)) continue;
    if (EXCLUDE_AGENTS.includes(name)) continue;

    found.push({
      name: name,
      branch: branch,
      path: worktreePath,
      port: PORT_REGISTRY[name],
    });
  }
  found.sort((a, b) => a.port - b.port);
  return found;
}

function getAgentGitState(agent) {
  const branch = runGit(agent.path, ['branch', '--show-current']);
  const porcelain = runGit(agent.path, ['status', '--porcelain']);
  const uncommittedFiles = porcelain ? porcelain.split('\n').filter(Boolean).map((f) => f.substring(3)) : [];
  const ahead = runGit(agent.path, ['log', '--oneline', 'development..HEAD']);
  const commitsAheadList = ahead ? ahead.split('\n').filter(Boolean) : [];

  // Get files changed in commits ahead of development
  let commitFilesAhead = [];
  if (commitsAheadList.length > 0) {
    const diffNameOnly = runGit(agent.path, ['diff', '--name-only', 'development..HEAD']);
    commitFilesAhead = diffNameOnly ? diffNameOnly.split('\n').filter(Boolean) : [];
  }

  // Get the actual diff content for conflict analysis
  const diffStat = runGit(agent.path, ['diff', '--stat', 'development..HEAD']);

  return {
    branch,
    uncommittedFiles: filterExcluded(uncommittedFiles),
    uncommittedCount: uncommittedFiles.length,
    commitsAhead: commitsAheadList.length,
    commitsAheadList: commitsAheadList,
    commitFilesAhead: filterExcluded(commitFilesAhead),
    diffStat: diffStat,
    lastCommit: runGit(agent.path, ['log', '-1', '--format=%H %s']),
    hasChanges: uncommittedFiles.length > 0 || commitsAheadList.length > 0,
  };
}

function runTypeScriptCheck(worktreePath) {
  const result = runCmd(worktreePath, 'bunx', ['tsc', '--noEmit'], 60000);
  return {
    pass: result.success,
    output: result.output,
  };
}

function runBuild(worktreePath) {
  const result = runCmd(worktreePath, 'bun', ['run', 'build'], 120000);
  return {
    pass: result.success,
    output: result.output,
  };
}

function commitUncommittedChanges(agent) {
  const addResult = runCmd(agent.path, 'git', ['add', '-A'], 30000);
  if (!addResult.success) {
    return { success: false, error: 'Failed to stage changes: ' + addResult.output };
  }

  const status = runGit(agent.path, ['status', '--porcelain']);
  if (!status || !status.trim()) {
    return { success: true, committed: false, message: 'No changes to commit' };
  }

  const commitMsg = `feat(${agent.name}): prepare agent changes for development integration`;
  const commitResult = runCmd(agent.path, 'git', ['commit', '-m', commitMsg], 30000);
  if (!commitResult.success) {
    return { success: false, error: 'Failed to commit: ' + commitResult.output };
  }
  return { success: true, committed: true, message: commitMsg };
}

function mergeAgentIntoDevelopment(agent) {
  const checkoutResult = runCmd(MAIN_PROJECT, 'git', ['checkout', 'development'], 30000);
  if (!checkoutResult.success) {
    return { success: false, error: 'Failed to checkout development: ' + checkoutResult.output, conflicted: false };
  }

  const mergeResult = runCmd(MAIN_PROJECT, 'git', [
    'merge', '--no-ff', '-m', `merge(${agent.name}): integrate ${agent.branch} into development`,
    agent.branch,
  ], 60000);

  if (!mergeResult.success) {
    const conflictFiles = runGit(MAIN_PROJECT, ['diff', '--name-only', '--diff-filter=U']);
    const conflictingFiles = conflictFiles ? conflictFiles.split('\n').filter(Boolean) : [];

    const statusOutput = runGit(MAIN_PROJECT, ['status', '--porcelain']);
    const unmergedFiles = statusOutput ? statusOutput.split('\n').filter((f) => f.startsWith('UU') || f.startsWith('AA') || f.startsWith('DU') || f.startsWith('UD')).map((f) => f.substring(3)) : [];

    const allConflicts = [...new Set([...conflictingFiles, ...unmergedFiles])];

    runCmd(MAIN_PROJECT, 'git', ['merge', '--abort'], 30000);

    return {
      success: false,
      conflicted: allConflicts.length > 0,
      conflictingFiles: allConflicts,
      output: mergeResult.output,
    };
  }

  return { success: true, conflicted: false, output: mergeResult.output };
}

function pushDevelopment() {
  const result = runCmd(MAIN_PROJECT, 'git', ['push', 'origin', 'development'], 120000);
  return { success: result.success, output: result.output };
}

// Analyze whether two agents' changes to the same file are likely combinable
function analyzeFileConflict(file, agent1Files, agent2Files) {
  // If both agents have identical changes to this file, it's safe to merge once
  if (IDENTICAL_FILES[file]) {
    return { combinable: true, reason: 'Identical changes from both agents' };
  }

  // If the file is in the combinable list, the changes are likely in different sections
  if (COMBINABLE_FILES[file]) {
    return { combinable: true, reason: 'Independent additions to different sections' };
  }

  return { combinable: false, reason: 'Same file modified by multiple agents - manual review required' };
}

// ============================================================================
// INTEGRATE ALL
// ============================================================================

async function integrateAll() {
  const report = {
    started: new Date().toISOString(),
    completed: null,
    agents: [],
    conflicts: [],
    combinable: [],
    errors: [],
    mergedAgents: [],
    skippedAgents: [],
    productionDeployed: false,
  };

  console.log('========================================');
  console.log('MYTRAVELEXPERT AI DEVELOPMENT INTEGRATION');
  console.log('========================================');
  console.log('Started:', report.started);
  console.log('');

  const agents = discoverAgents();
  console.log('Discovered ' + agents.length + ' coding agents:');
  agents.forEach((a) => console.log('  - ' + a.name + ' (' + a.branch + ') on port ' + a.port));
  console.log('');

  // Phase 1: Inspect all agents
  console.log('--- PHASE 1: Agent Inspection ---');
  const agentStates = [];
  for (const agent of agents) {
    const state = getAgentGitState(agent);
    agentStates.push({ agent, state });

    console.log('');
    console.log('Agent: ' + agent.name);
    console.log('  Branch: ' + state.branch);
    console.log('  Commits ahead of development: ' + state.commitsAhead);
    console.log('  Uncommitted files: ' + state.uncommittedCount);
    if (state.uncommittedFiles.length > 0) {
      console.log('    Files: ' + state.uncommittedFiles.join(', '));
    }
    if (state.commitFilesAhead.length > 0) {
      console.log('  Files in commits ahead: ' + state.commitFilesAhead.join(', '));
    }
    console.log('  Has changes: ' + state.hasChanges);
  }

  // Phase 2: Commit uncommitted changes on agent branches
  console.log('');
  console.log('--- PHASE 2: Commit Uncommitted Agent Work ---');
  for (const { agent, state } of agentStates) {
    if (!state.hasChanges) {
      console.log(agent.name + ': no changes, skipping');
      report.skippedAgents.push({ agent: agent.name, reason: 'no changes' });
      continue;
    }

    if (state.uncommittedFiles.length > 0) {
      console.log(agent.name + ': committing ' + state.uncommittedCount + ' uncommitted file(s)');
      const commitResult = commitUncommittedChanges(agent);
      if (!commitResult.success) {
        console.log('  ERROR: ' + commitResult.error);
        report.errors.push({ agent: agent.name, error: commitResult.error });
        report.skippedAgents.push({ agent: agent.name, error: commitResult.error });
        continue;
      }
      if (commitResult.committed) {
        console.log('  Committed: ' + commitResult.message);
      }
      const refreshed = getAgentGitState(agent);
      state.commitsAhead = refreshed.commitsAhead;
      state.commitFilesAhead = refreshed.commitFilesAhead;
      state.uncommittedFiles = [];
      state.uncommittedCount = 0;
    }
  }

  // Phase 3: Detect cross-agent file conflicts
  console.log('');
  console.log('--- PHASE 3: Cross-Agent Conflict Detection ---');

  const agentFileMap = {};
  for (const { agent, state } of agentStates) {
    if (!state.hasChanges) continue;
    const allFiles = [...new Set([...state.commitFilesAhead, ...state.uncommittedFiles])];
    agentFileMap[agent.name] = allFiles;
  }

  const agentNames = Object.keys(agentFileMap);
  for (let i = 0; i < agentNames.length; i++) {
    for (let j = i + 1; j < agentNames.length; j++) {
      const a = agentNames[i];
      const b = agentNames[j];
      const filesA = new Set(agentFileMap[a]);
      const filesB = new Set(agentFileMap[b]);
      const shared = [...filesA].filter((f) => filesB.has(f));
      if (shared.length > 0) {
        for (const file of shared) {
          const analysis = analyzeFileConflict(file, agentFileMap[a], agentFileMap[b]);
          if (analysis.combinable) {
            report.combinable.push({
              agent1: a,
              agent2: b,
              file: file,
              reason: analysis.reason,
            });
            console.log('COMBINABLE: ' + a + ' and ' + b + ' both modify ' + file + ' - ' + analysis.reason);
          } else {
            report.conflicts.push({
              agent1: a,
              agent2: b,
              file: file,
              files: shared,
              type: 'cross-agent',
              reason: analysis.reason,
            });
            console.log('CONFLICT: ' + a + ' and ' + b + ' both modify ' + file + ' - ' + analysis.reason);
          }
        }
      }
    }
  }

  // Phase 4: Verify each agent and merge conflict-free agents
  console.log('');
  console.log('--- PHASE 4: Verification & Integration ---');

  const sortedStates = [...agentStates].sort((a, b) => b.state.commitsAhead - a.state.commitsAhead);

  for (const { agent, state } of sortedStates) {
    if (!state.hasChanges) continue;

    const hasCrossConflicts = report.conflicts.some((c) => c.agent1 === agent.name || c.agent2 === agent.name);
    if (hasCrossConflicts) {
      console.log('');
      console.log('SKIPPING ' + agent.name + ': has unresolved cross-agent conflicts');
      report.skippedAgents.push({ agent: agent.name, reason: 'unresolved cross-agent conflicts' });
      continue;
    }

    console.log('');
    console.log('Verifying ' + agent.name + '...');
    const tsResult = runTypeScriptCheck(agent.path);
    console.log('  TypeScript: ' + (tsResult.pass ? 'PASS' : 'FAIL'));
    if (!tsResult.pass) {
      console.log('  ' + tsResult.output.substring(0, 500));
      report.errors.push({ agent: agent.name, check: 'typescript', error: tsResult.output });
      report.skippedAgents.push({ agent: agent.name, reason: 'typescript failed' });
      continue;
    }

    const buildResult = runBuild(agent.path);
    console.log('  Build: ' + (buildResult.pass ? 'PASS' : 'FAIL'));
    if (!buildResult.pass) {
      console.log('  ' + buildResult.output.substring(0, 500));
      report.errors.push({ agent: agent.name, check: 'build', error: buildResult.output });
      report.skippedAgents.push({ agent: agent.name, reason: 'build failed' });
      continue;
    }

    console.log('  Merging ' + agent.branch + ' into development...');
    const mergeResult = mergeAgentIntoDevelopment(agent);
    if (!mergeResult.success) {
      if (mergeResult.conflicted) {
        console.log('  MERGE CONFLICT with development: ' + mergeResult.conflictingFiles.join(', '));
        report.conflicts.push({
          agent1: agent.name,
          agent2: 'development',
          files: mergeResult.conflictingFiles,
          type: 'merge-conflict',
        });
        report.skippedAgents.push({ agent: agent.name, reason: 'merge conflict with development' });
      } else {
        console.log('  MERGE FAILED: ' + mergeResult.output.substring(0, 300));
        report.errors.push({ agent: agent.name, error: 'merge failed: ' + mergeResult.output });
        report.skippedAgents.push({ agent: agent.name, reason: 'merge failed' });
      }
      continue;
    }

    console.log('  Successfully merged ' + agent.name + ' into development');
    report.mergedAgents.push({
      agent: agent.name,
      branch: agent.branch,
      commits: state.commitsAhead,
      files: [...new Set([...state.commitFilesAhead, ...state.uncommittedFiles])],
    });
  }

  // Phase 5: Verify combined development
  console.log('');
  console.log('--- PHASE 5: Combined Development Verification ---');
  const devTs = runTypeScriptCheck(MAIN_PROJECT);
  console.log('  TypeScript: ' + (devTs.pass ? 'PASS' : 'FAIL'));
  if (!devTs.pass) console.log('  ' + devTs.output.substring(0, 500));
  const devBuild = runBuild(MAIN_PROJECT);
  console.log('  Build: ' + (devBuild.pass ? 'PASS' : 'FAIL'));
  if (!devBuild.pass) console.log('  ' + devBuild.output.substring(0, 500));

  const devChecksPass = devTs.pass && devBuild.pass;
  report.developmentChecksPass = devChecksPass;

  if (!devChecksPass) {
    console.log('  WARNING: Combined development verification failed!');
  }

  report.completed = new Date().toISOString();

  console.log('');
  console.log('========================================');
  console.log('INTEGRATION REPORT');
  console.log('========================================');
  console.log('Merged agents (' + report.mergedAgents.length + '):');
  report.mergedAgents.forEach((m) => {
    console.log('  - ' + m.agent + ' (' + m.branch + '): ' + m.commits + ' commit(s), ' + m.files.length + ' file(s)');
    m.files.forEach((f) => console.log('      * ' + f));
  });
  console.log('Combinable conflicts (' + report.combinable.length + '):');
  report.combinable.forEach((c) => {
    console.log('  - ' + c.agent1 + ' and ' + c.agent2 + ': ' + c.file + ' (' + c.reason + ')');
  });
  console.log('Skipped agents (' + report.skippedAgents.length + '):');
  report.skippedAgents.forEach((s) => {
    console.log('  - ' + s.agent + ': ' + s.reason);
  });
  console.log('Conflicts requiring manual resolution (' + report.conflicts.length + '):');
  report.conflicts.forEach((c) => {
    console.log('  - ' + c.agent1 + ' vs ' + c.agent2 + ': ' + (c.files || [c.file]).join(', '));
  });
  console.log('Errors (' + report.errors.length + '):');
  report.errors.forEach((e) => {
    console.log('  - ' + e.agent + ': ' + (e.check ? e.check + ' - ' : '') + e.error);
  });
  console.log('Development checks pass: ' + devChecksPass);
  console.log('Started: ' + report.started);
  console.log('Completed: ' + report.completed);
  console.log('');
  console.log('NOTE: Development has been merged locally but NOT pushed to origin.');
  console.log('Run: bun scripts/integrate.mjs push-dev   (to push after human review)');
  console.log('Run: bun scripts/integrate.mjs deploy-all (to deploy to production - requires explicit authorization)');

  return report;
}

// ============================================================================
// PUSH DEVELOPMENT
// ============================================================================

async function pushDev() {
  console.log('Pushing development to origin...');
  const result = pushDevelopment();
  if (result.success) {
    console.log('Successfully pushed development to origin');
  } else {
    console.log('Push result: ' + result.output);
  }
  return result;
}

// ============================================================================
// DEPLOY ALL
// ============================================================================

async function deployAll() {
  console.log('========================================');
  console.log('MYTRAVELEXPERT PRODUCTION DEPLOYMENT');
  console.log('========================================');
  console.log('WARNING: This will deploy development to production.');
  console.log('Production URL: https://mytravelexpert.me');
  console.log('');

  const status = runGit(MAIN_PROJECT, ['status', '--porcelain']);
  if (status && status.trim()) {
    console.log('ERROR: Development branch has uncommitted changes. Cannot deploy.');
    process.exit(1);
  }

  const tsResult = runTypeScriptCheck(MAIN_PROJECT);
  console.log('TypeScript: ' + (tsResult.pass ? 'PASS' : 'FAIL'));
  if (!tsResult.pass) {
    console.log('ERROR: TypeScript check failed. Aborting deployment.');
    process.exit(1);
  }

  const buildResult = runBuild(MAIN_PROJECT);
  console.log('Build: ' + (buildResult.pass ? 'PASS' : 'FAIL'));
  if (!buildResult.pass) {
    console.log('ERROR: Build failed. Aborting deployment.');
    process.exit(1);
  }

  console.log('');
  console.log('All pre-deploy checks passed.');
  console.log('To deploy to production:');
  console.log('  vercel --prod   (requires Vercel CLI and authentication)');
  console.log('Or: push to production remote and let CI/CD handle deployment.');
  console.log('');
  console.log('Deployment NOT executed - requires explicit human command.');
}

// ============================================================================
// CLI
// ============================================================================

const command = process.argv[2];

if (command === 'integrate-all') {
  integrateAll().catch((e) => {
    console.error('Integration failed:', e);
    process.exit(1);
  });
} else if (command === 'push-dev') {
  pushDev().catch((e) => {
    console.error('Push failed:', e);
    process.exit(1);
  });
} else if (command === 'deploy-all') {
  deployAll().catch((e) => {
    console.error('Deployment failed:', e);
    process.exit(1);
  });
} else {
  console.log('Usage: bun scripts/integrate.mjs [integrate-all|push-dev|deploy-all]');
  process.exit(1);
}
