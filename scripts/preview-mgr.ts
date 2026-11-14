#!/usr/bin/env bun
/**
 * MYTRAVELEXPERT — UNIFIED REAL-TIME LOCALHOST PREVIEW MANAGER
 *
 * Safe, multi-agent preview coordination utility.
 * Supports:
 *   bun scripts/preview-mgr.ts status     -> Read-only scan of all worktrees and preview state
 *   bun scripts/preview-mgr.ts check <br> -> Read-only dry-run conflict check via in-memory git merge-tree
 *   bun scripts/preview-mgr.ts integrate <br> -> Approval-gated integration into local-preview only
 *
 * Guarantees:
 * - NEVER force-pushes or runs destructive reset commands
 * - NEVER touches production branches (development / main)
 * - NEVER modifies or auto-commits uncommitted agent files
 * - NEVER pushes to any remote repository
 */

import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const PREVIEW_WORKTREE_PATH = '/Volumes/AI/Projects/mytravelexpert-worktrees/mytravelexpert-local-preview';
const PREVIEW_BRANCH = 'local-preview';
const BASE_BRANCH = 'development';

interface WorktreeInfo {
  path: string;
  head: string;
  branch: string;
  isDirty: boolean;
  dirtyFiles: string[];
  headCommit?: {
    sha: string;
    message: string;
    author: string;
    date: string;
  };
}

function runGit(cmd: string, cwd = process.cwd()): string {
  try {
    return execSync(`git ${cmd}`, { cwd, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
  } catch (err: any) {
    throw new Error(err.stderr ? err.stderr.trim() : err.message);
  }
}

function getWorktrees(): WorktreeInfo[] {
  const raw = runGit('worktree list --porcelain');
  const items: WorktreeInfo[] = [];
  const entries = raw.split('\n\n').filter(Boolean);

  for (const entry of entries) {
    const lines = entry.split('\n');
    let path = '';
    let head = '';
    let branch = '';

    for (const line of lines) {
      if (line.startsWith('worktree ')) path = line.replace('worktree ', '').trim();
      else if (line.startsWith('HEAD ')) head = line.replace('HEAD ', '').trim();
      else if (line.startsWith('branch ')) branch = line.replace('branch refs/heads/', '').trim();
    }

    if (path) {
      let isDirty = false;
      let dirtyFiles: string[] = [];
      let headCommit: WorktreeInfo['headCommit'];

      try {
        const status = runGit('status --porcelain', path);
        if (status) {
          isDirty = true;
          dirtyFiles = status.split('\n').filter(Boolean).map((s) => s.trim());
        }
      } catch {}

      try {
        const logLine = runGit('log -n 1 --format="%h|%s|%an|%cr"', path);
        const [sha, message, author, date] = logLine.split('|');
        headCommit = { sha, message, author, date };
      } catch {}

      items.push({ path, head, branch, isDirty, dirtyFiles, headCommit });
    }
  }

  return items;
}

function checkPortListening(port: number): { listening: boolean; pid?: string; command?: string } {
  try {
    const out = execSync(`lsof -i :${port} -P -n | grep LISTEN`, { encoding: 'utf8' }).trim();
    if (out) {
      const parts = out.split(/\s+/);
      return { listening: true, pid: parts[1], command: parts[0] };
    }
  } catch {}
  return { listening: false };
}

async function statusCommand() {
  console.log('\n================================================================');
  console.log('MYTRAVELEXPERT: UNIFIED LOCALHOST PREVIEW MANAGER — STATUS');
  console.log('================================================================\n');

  const p4300 = checkPortListening(4300);
  const p4301 = checkPortListening(4301);

  console.log('--- 1. ACTIVE LOCAL PREVIEW SERVERS ---');
  console.log(`Port 4300 (Main Website Server):     ${p4300.listening ? `🟢 RUNNING (PID ${p4300.pid})` : '⚪ Inactive'}`);
  console.log(`Port 4301 (Dedicated Preview Worktree): ${p4301.listening ? `🟢 RUNNING (PID ${p4301.pid})` : '⚪ Inactive'}`);

  console.log('\n--- 2. DEDICATED PREVIEW WORKTREE STATUS ---');
  if (existsSync(PREVIEW_WORKTREE_PATH)) {
    const curBranch = runGit('branch --show-current', PREVIEW_WORKTREE_PATH);
    const headCommit = runGit('log -n 1 --format="%h — %s (%cr)"', PREVIEW_WORKTREE_PATH);
    console.log(`Location:   ${PREVIEW_WORKTREE_PATH}`);
    console.log(`Branch:     ${curBranch}`);
    console.log(`HEAD:       ${headCommit}`);

    // Check commits integrated ahead of development
    const aheadCommits = runGit(`log --oneline ${BASE_BRANCH}..HEAD`, PREVIEW_WORKTREE_PATH);
    if (aheadCommits) {
      console.log('\nFeatures Currently Integrated into Preview:');
      aheadCommits.split('\n').forEach((c) => console.log(`  ✓ ${c}`));
    } else {
      console.log('\nFeatures Currently Integrated into Preview: Base development release (Clean baseline)');
    }
  } else {
    console.log(`⚪ Dedicated preview worktree not found at ${PREVIEW_WORKTREE_PATH}`);
  }

  console.log('\n--- 3. ACTIVE EDITING WORKTREES & SESSIONS ---');
  const worktrees = getWorktrees();

  for (const wt of worktrees) {
    const isPreview = wt.path === PREVIEW_WORKTREE_PATH;
    const prefix = isPreview ? '🔷 [PREVIEW WORKTREE]' : '🔶 [AGENT WORKTREE]';
    console.log(`\n${prefix} ${wt.branch || '(detached)'}`);
    console.log(`  Path:   ${wt.path}`);
    if (wt.headCommit) {
      console.log(`  Commit: ${wt.headCommit.sha} — "${wt.headCommit.message}" (${wt.headCommit.date})`);
    }
    if (wt.isDirty) {
      console.log(`  ⚠️  UNCOMMITTED FILES (${wt.dirtyFiles.length}):`);
      wt.dirtyFiles.slice(0, 8).forEach((f) => console.log(`      ${f}`));
      if (wt.dirtyFiles.length > 8) {
        console.log(`      ... and ${wt.dirtyFiles.length - 8} more`);
      }
      console.log('      (Note: Uncommitted changes cannot be staged into preview)');
    } else {
      console.log('  ✓ Working tree clean');
    }
  }

  console.log('\n================================================================\n');
}

function checkConflictCommand(targetBranch: string) {
  if (!targetBranch) {
    console.error('Usage: bun scripts/preview-mgr.ts check <branch-name>');
    process.exit(1);
  }

  console.log(`\n--- DRY-RUN CONFLICT CHECK: ${targetBranch} vs ${PREVIEW_BRANCH} ---`);

  if (!existsSync(PREVIEW_WORKTREE_PATH)) {
    console.error(`Preview worktree does not exist at ${PREVIEW_WORKTREE_PATH}`);
    process.exit(1);
  }

  // 1. Check if target branch exists
  try {
    runGit(`rev-parse --verify ${targetBranch}`);
  } catch {
    console.error(`Branch "${targetBranch}" does not exist in local git repository.`);
    process.exit(1);
  }

  // 2. Perform in-memory 3-way merge check using git merge-tree
  try {
    const result = runGit(`merge-tree --write-tree ${PREVIEW_BRANCH} ${targetBranch}`, PREVIEW_WORKTREE_PATH);
    console.log(`✅ CLEAN MERGE: Branch "${targetBranch}" merges into "${PREVIEW_BRANCH}" without conflicts.`);
    console.log(`   Simulated tree hash: ${result}`);

    // Show files that would be modified
    const diffFiles = runGit(`diff --name-status ${PREVIEW_BRANCH}..${targetBranch}`, PREVIEW_WORKTREE_PATH);
    if (diffFiles) {
      console.log('\nFiles modified by this feature:');
      diffFiles.split('\n').forEach((f) => console.log(`   ${f}`));
    }
  } catch (err: any) {
    console.error(`❌ CONFLICT DETECTED: Merging "${targetBranch}" into "${PREVIEW_BRANCH}" would produce conflicts!`);
    console.error(err.message);
  }
}

function integrateCommand(targetBranch: string, approvedFlag: boolean) {
  if (!targetBranch) {
    console.error('Usage: bun scripts/preview-mgr.ts integrate <branch-name> [--approved]');
    process.exit(1);
  }

  if (!approvedFlag) {
    console.error(`❌ INTEGRATION BLOCKED: Missing user approval flag.`);
    console.error(`   To integrate "${targetBranch}", you must provide explicit approval.`);
    console.error(`   Run: bun scripts/preview-mgr.ts integrate ${targetBranch} --approved`);
    process.exit(1);
  }

  console.log(`\n--- INTEGRATING FEATURE: ${targetBranch} into ${PREVIEW_BRANCH} ---`);

  // Verify target worktree is not dirty
  const worktrees = getWorktrees();
  const targetWt = worktrees.find((w) => w.branch === targetBranch);
  if (targetWt && targetWt.isDirty) {
    console.error(`❌ INTEGRATION REFUSED: Target worktree on branch "${targetBranch}" has uncommitted changes.`);
    console.error('   The editing agent must cleanly commit completed work before it can enter the preview.');
    process.exit(1);
  }

  // Verify dry-run merge passes
  try {
    runGit(`merge-tree --write-tree ${PREVIEW_BRANCH} ${targetBranch}`, PREVIEW_WORKTREE_PATH);
  } catch (err: any) {
    console.error(`❌ INTEGRATION ABORTED: Conflict detected! Merge cannot proceed cleanly.`);
    console.error(err.message);
    process.exit(1);
  }

  // Safe merge in dedicated preview worktree
  try {
    runGit(`merge --no-ff -m "preview: integrate ${targetBranch} for localhost verification" ${targetBranch}`, PREVIEW_WORKTREE_PATH);
    const newHead = runGit('log -n 1 --oneline', PREVIEW_WORKTREE_PATH);
    console.log(`✅ SUCCESS: Merged "${targetBranch}" into "${PREVIEW_BRANCH}".`);
    console.log(`   New Preview HEAD: ${newHead}`);
    console.log(`   Vite HMR will automatically detect the updated files on localhost:4301.`);
  } catch (err: any) {
    console.error(`❌ Merge failed: ${err.message}`);
    process.exit(1);
  }
}

// CLI Dispatcher
const args = process.argv.slice(2);
const command = args[0] || 'status';

switch (command) {
  case 'status':
    statusCommand();
    break;
  case 'check':
    checkConflictCommand(args[1]);
    break;
  case 'integrate':
    integrateCommand(args[1], args.includes('--approved'));
    break;
  default:
    console.log(`Unknown command: ${command}`);
    console.log('Available commands: status | check <branch> | integrate <branch> [--approved]');
    process.exit(1);
}
