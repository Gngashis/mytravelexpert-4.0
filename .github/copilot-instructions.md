# GitHub Copilot — MyTravelExpert Parallel Development Rules (v2 Hardened)

**Primary Website**: `http://127.0.0.1:4560/`
**Canonical Source**: `/Users/agng/Projects/MyTravelExpert-Primary-Cinematic/source`
**Reference Website (Strictly Read-Only)**: `http://localhost:4300/` (`/Users/agng/Projects/MyTravelExpert-B`)

## Required Workflow

1. **Inspect active & interrupted locks** before making any edits:
   - Run `node scripts/coord.mjs status` and `node scripts/coord.mjs stale` (or read `.coordination/REGISTRY.json`).
   - Never modify files overlapping `ownedFiles` of any `active` or `interrupted` agent.
2. **Claim your task and isolated worktree**:
   - Run `node scripts/coord.mjs claim github-copilot <task-slug> <files...> --desc "<description>"`.
   - Use `node scripts/coord.mjs extend github-copilot <extra-files...>` if additional files become necessary.
   - Perform all edits inside the created worktree, never directly in `source/`.
3. **Shared dependency safety**:
   - Do not run `bun install` or `bun add` inside a symlinked worktree.
   - Dependency, lockfile (`bun.lock`), or shared config edits require explicit `--allow-shared-deps` coordination.
4. **No extra localhost servers**:
   - Never start new preview servers. Only `http://127.0.0.1:4560/` and `http://localhost:4300/` are permitted.
5. **Multi-gate verification & integration**:
   - Commit changes to your `agent/github-copilot/<task-slug>` branch.
   - Verify all gates: `node scripts/coord.mjs gates github-copilot --authorize "<approver/reason>" [--browser-verified "<evidence>"]`.
   - Integrate only when explicitly authorized: `node scripts/coord.mjs integrate github-copilot --authorize "<approver/reason>" [--browser-verified "<evidence>"]` (or `release github-copilot` if clean and unmerged work is not being discarded).
