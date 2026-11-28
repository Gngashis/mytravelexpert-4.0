# MyTravelExpert — Five-Agent Parallel Development Instructions (v2.1 Hardened)

**Active Applications**: Antigravity 1, Antigravity 2, OpenCode, Gemini 1, GitHub Copilot, Gemini 2, Codex CLI (Qoder excluded)
**Current Exclusive Frontend Owner**: Gemini 2 — `src`, `public`, `CINEMATIC-EFFECTS-PROGRESS.md` (worktree `gemini-2-cinematic-effects`, branch `agent/gemini-2/cinematic-effects`). Codex Visual Renaissance cancelled; commits preserved, lock released.
**Primary Website**: `http://127.0.0.1:4560/`
**Canonical Source**: `/Users/agng/Projects/MyTravelExpert-Primary-Cinematic/source`
**Reference Website (Strictly Read-Only)**: `http://localhost:4300/` (`/Users/agng/Projects/MyTravelExpert-B`)
**Rejected Effects (Do Not Reintroduce)**: Effect #035 — Holographic Material Shaders (`http://localhost:5174/effect/35`) is `REJECTED — REMOVED BY USER REQUEST`; all holographic assignments (including `agent/opencode/holographic-material`) are permanently cancelled. Effect #021 — Claymorphism & Tactile 3D UI (`src/styles/tactile-clay.css`) remains approved.

## Mandatory Parallel Coordination Protocol

Before editing any file, every active agent (**Antigravity 1**, **Antigravity 2**, **OpenCode**, **Gemini 1**, **GitHub Copilot**, **Gemini 2**, **Codex CLI**) MUST:

1. **Check Active Assignments & Stale Locks**:
   ```bash
   node scripts/coord.mjs status
   node scripts/coord.mjs stale
   ```
   Read `.coordination/REGISTRY.json`. Never impersonate another agent, forcibly release active/uncommitted locks, or edit files owned by another `active` or `interrupted` agent.

2. **Claim Exclusive File Ownership & Isolated Worktree**:
   ```bash
   node scripts/coord.mjs claim <agent-id> <task-slug> <file1> [file2 ...] --desc "Task description"
   ```
   - Valid active `<agent-id>`: `antigravity-1`, `antigravity-2`, `opencode`, `gemini-1`, `github-copilot`, `gemini-2`, `codex`. (Historical: `qoder` remains excluded from active claims).
   - All paths are normalized to repo-relative POSIX paths; both exact file overlaps and directory/file ancestor-descendant overlaps are blocked atomically.
   - Need another file mid-task? Extend your lock atomically instead of editing outside scope:
     ```bash
     node scripts/coord.mjs extend <agent-id> <additional-file>
     ```
   - Work strictly inside your assigned isolated Git worktree (`/Users/agng/Projects/MyTravelExpert-Primary-Cinematic/worktrees/<agent-id>-<task-slug>`).

3. **Shared Dependency & Config Safety**:
   - Standard worktrees symlink `node_modules` to canonical `source/node_modules` for **read-only resolution only**. Never run `bun install` / `bun add` inside a symlinked worktree.
   - Edits to `package.json`, `bun.lock`, `tsconfig.json`, `vite.config.ts`, `vercel.json`, or `index.html` require explicit coordination via `--allow-shared-deps` (which isolates `node_modules` instead of symlinking to `source/node_modules`).
   - Non-bun lockfiles (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`) are prohibited.
   - Verify dependency health anytime with `node scripts/coord.mjs deps-check`.

4. **Preserve Localhost Consolidation**:
   - Only `http://127.0.0.1:4560/` (Primary) and `http://localhost:4300/` (Read-only Reference) are permitted.
   - Never start additional Vite/preview servers on other ports.

5. **Multi-Gate Integration Acceptance**:
   - A passing TypeScript check alone NEVER authorizes integration.
   - Commit all work in your isolated worktree, then preview all gates:
     ```bash
     node scripts/coord.mjs gates <agent-id> --authorize "<approver/reason>" [--browser-verified "<evidence>"]
     ```
   - When explicitly authorized, integrate through the exclusive single-writer lock:
     ```bash
     node scripts/coord.mjs integrate <agent-id> --authorize "<approver/reason>" [--browser-verified "<evidence>"]
     ```
   - Enforced gates: explicit authorization, clean worktree & declared file ownership, clean canonical `development` tree, base-commit & `git merge-tree` conflict check, TypeScript (`bun x tsc --noEmit`), regression tests (`bun run test`), production build (`bun run build` when app/config files change), and browser verification (`--browser-verified`) for visual/UI files. Failed merges roll back automatically via `git merge --abort`.

6. **Interrupted Sessions & Safe Recovery**:
   - Mark interrupted without losing locks: `node scripts/coord.mjs interrupt <agent-id> --reason "..."`
   - Inspect recovery state: `node scripts/coord.mjs recover <agent-id>`
   - Resume safely: `node scripts/coord.mjs recover <agent-id> --resume`
   - Safe release (blocks if uncommitted work or unmerged commits exist): `node scripts/coord.mjs release <agent-id>`
