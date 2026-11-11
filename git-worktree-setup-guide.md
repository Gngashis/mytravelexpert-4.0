# Git Worktree Setup Guide for Eight-Agent Parallel Development

This guide explains how to set up isolated Git worktrees for eight AI agents (Qoder, Antigravity, ZCode, OpenCode, Cline, Zed, Kiro, Gemini) to work simultaneously on the MyTravelExpert project without conflicts.

## 1. Overview
Each AI agent operates in:
- A dedicated Git branch named `agent/<agent-name>`
- An isolated Git worktree in a separate directory
- A specific port range for development server to avoid conflicts
- Independent dependency installation using `bun install --frozen-lockfile`

## 2. Prerequisites
- Updated `development` branch: `git fetch origin && git checkout development && git pull origin development`
- Bun installed and available in PATH
- Approximately 2-3GB disk space for eight worktrees + node_modules
- No existing worktrees conflicting with the planned setup

## 3. Agent Assignments

| Agent | Branch | Worktree Directory | Port |
|-------|--------|-------------------|------|
| Qoder | agent/qoder | mytravelexpert-qoder | 4312 |
| Antigravity | agent/antigravity | mytravelexpert-antigravity | 4313 |
| ZCode | agent/zcode | mytravelexpert-zcode | 4302 |
| OpenCode | agent/opencode | mytravelexpert-opencode | 4303 |
| Cline | agent/cline | mytravelexpert-cline | 4304 |
| Zed | agent/zed | mytravelexpert-zed | 4305 |
| Kiro | agent/kiro | mytravelexpert-kiro | 4306 |
| Gemini | agent/gemini | mytravelexpert-gemini | 4307 |

## 4. Setup Procedure

Execute these commands from the project root (`/Volumes/AI/Projects/mytravelexpert website`):

```bash
# 1. Ensure development branch is current
git fetch origin
git checkout development
git pull origin development

# 2. Verify no conflicting worktrees exist
git worktree list

# 3. Create worktrees for each agent
git worktree add -b agent/qoder ../mytravelexpert-worktrees/mytravelexpert-qoder development
git worktree add -b agent/antigravity ../mytravelexpert-worktrees/mytravelexpert-antigravity development
git worktree add -b agent/zcode ../mytravelexpert-worktrees/mytravelexpert-zcode development
git worktree add -b agent/opencode ../mytravelexpert-worktrees/mytravelexpert-opencode development
git worktree add -b agent/cline ../mytravelexpert-worktrees/mytravelexpert-cline development
git worktree add -b agent/zed ../mytravelexpert-worktrees/mytravelexpert-zed development
git worktree add -b agent/kiro ../mytravelexpert-worktrees/mytravelexpert-kiro development
git worktree add -b agent/gemini ../mytravelexpert-worktrees/mytravelexpert-gemini development
```

## 5. Agent Onboarding (Per Worktree)

In each agent's worktree directory:

```bash
# 1. Navigate to worktree
cd /Volumes/AI/Projects/mytravelexpert-worktrees/mytravelexpert-<agent-name>

# 2. Install dependencies with frozen lockfile
bun install --frozen-lockfile

# 3. Start development server on assigned port
bun run dev -- --port <assigned-port>

# 4. Verify setup in separate terminal
bun run build && tsc -b
```

## 6. Development Workflow

1. **Feature Branches**: Create feature branches from `agent/<name>` base
2. **Testing**: Run `bun run build && tsc -b` before committing
3. **Commits**: Use conventional commits, never include secrets
4. **Pull Requests**: 
   - Target `development` branch only
   - Require human review before merging
   - Never merge directly to `main`
5. **Conflict Resolution**: 
   - Fetch latest `development`
   - Create fresh branch from updated base
   - Reopen PR if needed

## 7. Testing & Verification

Each agent should verify their setup:
- Development server responds on assigned port
- HMR works when editing files
- Production build succeeds: `bun run build`
- Type checking passes: `tsc -b`
- No lint/test errors (note: no test runners installed)

## 8. Integration & PR Workflow

- All PRs target `development` branch
- Maintains clean merge history
- Enables parallel development without file conflicts
- Human review required for all merges to `main`
- CI equivalent: Local `bun run build && tsc -b` verification

## 9. Cleanup

When work is complete:
```bash
# From main repository
git worktree remove /path/to/worktree
git branch -D agent/<name>  # Only if fully merged
```

## 10. Important Notes

- **Lockfile Protection**: `bun.lock` is shared and must not be modified independently
- **Port Conflicts**: If ports are in use, adjust sequentially while maintaining uniqueness
- **Resource Usage**: Each worktree requires ~500MB-1GB for node_modules
- **Isolation Guarantee**: Worktrees prevent overlapping file edits
- **Safety**: No production deploys, no force pushes, no secret exposure