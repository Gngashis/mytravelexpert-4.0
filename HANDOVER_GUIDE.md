# Hand‑over Guide – MyTravelExpert AI Development Environment

## Overview
This guide explains how the various AI applications (Qoder, ZCode, OpenCode, Antigravity, Cline) can safely inspect, edit, test, and develop the **MyTravelExpert** project. It builds on the shared instruction file `AGENTS.md` and adds concrete steps for each capability.

---
### 1. MCP Servers & Integrations
| Server | What it provides | How AI agents use it | Permissions needed |
|--------|------------------|----------------------|--------------------|
| **browser‑use** | Headless Chrome/Edge control – navigation, element interaction, screenshots, console/network capture. | `mcp__browser-use__*` tools (e.g., `navigate_page`, `click`, `take_screenshot`). Useful for UI‑regression tests, visual QA, and end‑to‑end flows. | The user must enable the **Qoder Browser Connector** in the desktop app. No file‑system access is granted automatically.
| **builtin** | Chat‑session management, team‑task creation, workspace discovery. | Agents can create team tasks (`create_team_task`) or read chat sessions for coordination. | Requires the user to be part of the Qoder team workspace; read‑only by default.
| **node‑repl** | Run arbitrary Node.js snippets in a sandbox. | Handy for quick data‑transform scripts, checking module exports, or generating mock data. | No file write access; only temporary memory.
| **plugin:knowledge‑center:repowiki** | Structured knowledge cards generated from the repo. | Agents can read/write knowledge entries to keep documentation in sync. | Write permission is limited to the `.qoder/memory/` area – does **not** affect source files.
| **plugin:sites:qoder_sites** | Deploy to Qoder Sites (cloud hosting). | Not needed for the current task (no production deployment). | Disabled for safety; can be enabled later by the user.

**Verification** – Before using any `browser‑use` tool, run `mcp__browser-use__list_pages` to confirm a page is available. If the list is empty, ask the user to start the connector.

---
### 2. Compatible Plugins & Extensions
| Tool | Status in this repo | Note |
|------|---------------------|------|
| ESLint / Prettier / Vitest / Playwright / Cypress / Storybook / Typedoc / sonar-scanner | **Not present** in `package.json` or `node_modules` | None are installed; do not reference their `npm run` scripts. |
| `bun.lock` | Tracked in git | Canonical lockfile for the bun package manager. |

**Installation policy** – No test/e2e/lint/documentation tooling is installed. Do not add packages or generate lockfiles without explicit user approval. Install dependencies only with `bun install`.

---
### 3. Agent Skills & Reusable Project Instructions
- The **project instruction file** (`PROJECT_INSTRUCTIONS.md`) is the single source of truth. Every AI agent must read it before performing any operation.
- **Skills** (available via `/skill-name`) that are relevant:
  * `skill-creator` – for defining new Qoder skills if a future AI needs a custom workflow.
  * `browser-use` – enables the browser‑automation skill (already covered in MCP).
  * `sites:sites-building` / `sites:sites-hosting` – not used now, but documented for future deployment.
- Agents should reference the instruction file using an absolute link, e.g.:
  ```
  [PROJECT_INSTRUCTIONS.md](file:///Volumes/AI/Projects/mytravelexpert%20website/PROJECT_INSTRUCTIONS.md)
  ```
- When an agent wants to modify code, it must **plan** first (use the `Plan` agent) and then create a task with `TaskCreate`. The task description should contain the target file and a brief rationale.

---
### 4. Filesystem & Terminal Access
| Capability | How it is granted | Safety checks |
|------------|-------------------|---------------|
| **Read files** | `Read` tool – unrestricted within the repo. | No risk; read‑only.
| **Edit files** | `Edit` tool – diff‑based replacement. | Must specify exact old string; `allow_multiple` only when safe.
| **Create new files** | `Write` tool – only after explicit user request. | Prohibited for documentation unless asked.
| **Run Bash commands** | `Bash` tool – for non‑destructive commands (`bun install`, `bun run build`, `git status`). | No `git reset --hard`, no force‑push without approval.
| **Git operations** | Use `Bash` with standard commands (`git checkout -b`, `git add`, `git commit`). | Must ask before committing or pushing.

All agents share the same working directory (`/Volumes/AI/Projects/mytravelexpert website`). No agent can escape this sandbox.

---
### 5. Browser Automation & Testing
- No test runner (Vitest/Playwright/Cypress) is installed; there is no `test:e2e`, `test`, or `lint` script in `package.json`.
- Each AI application controls its own Chromium/CDP channel. Only Qoder requires the Qoder Browser Connector (enabled by the user in Qoder Desktop → Settings → Browser Connector).
- For preview/audit runs use the existing plain-Node scripts: `scripts/verify-live-preview.mjs` (Vercel preview via CDP on port 9222) and `scripts/verify-fouc-fix.mjs` (local `http://127.0.0.1:4310/` via CDP). Neither requires Playwright.
- No GitHub Actions workflows exist yet; CI is not configured.

---
### 6. GitHub Integration & Coordinated Multi‑Agent Development
- **Repository** is hosted on GitHub (origin remote). All agents use the same remote.
- **Branching strategy** (see `PROJECT_INSTRUCTIONS.md`):
  1. Each AI creates a branch `agent/<skill>`.
  2. Pull latest `development` before starting (`git pull origin development`).
  3. Work on the branch, run `bun run build` and `tsc -b` locally.
  4. Open a PR against `development` via the `collaboration-cli` (`qc-cli pr create`).
- **Team tasks** – Use `mcp__builtin__create_team_task` to assign a task to a specific AI (e.g., “run accessibility audit”).
- **Conflict avoidance** – Before pushing, run `git status` and ensure there are no unmerged changes. If a conflict appears, the agent must create a new branch and reopen the PR.

---
### 7. Documentation & Code‑Intelligence Tools
| Tool | Role | How agents use it |
|------|------|-------------------|
| **SearchKnowledge** (repowiki) | Structured knowledge cards (architecture, tech‑stack, conventions). | Agents can `read_knowledge` to retrieve the design‑token summary or the component inventory without parsing source files.
| **VS Code Server** (remote) | Provides language‑server features (auto‑complete, go‑to‑definition). | Not directly invoked by agents, but ensures that any human reviewer sees consistent diagnostics.

---
### 8. Testing, Debugging & Security Tools
- **Verification** – No test runner is installed. Use `scripts/verify-live-preview.mjs` (live Vercel preview audit) and `scripts/verify-fouc-fix.mjs` (local cold‑load FOUC audit via CDP). Both run in plain Node; neither requires Playwright.
- **Pre‑push checks** – Run `bun run build` and `tsc -b` locally before pushing.

---
### 9. Parallel‑Development Rules (Summary)
1. **One branch per AI** – prevents simultaneous writes to the same file.
2. **Locking** – No CI pipeline exists yet; file‑conflict avoidance is manual (separate worktrees/branches per AI).
3. **Task tracking** – Each work item is a `Task` with status `in_progress` while the AI is editing. Once finished, the task is marked `completed`.
4. **Review requirement** – At least one human reviewer must approve a PR before it is merged to `main`.
5. **No production deployment** – All `bun run build` outputs stay local; `qc-cli` commands that publish are disabled.

---
## How You Can Use This Guide
1. **Read `PROJECT_INSTRUCTIONS.md`** to understand the overall policy.
2. **When you want an AI to perform a job**, create a task (`TaskCreate`), assign it to the appropriate agent, and let the agent follow the plan.
3. **Verify** after any change (`bun run build` and `tsc -b`). Fix any errors before committing.
4. **Ask the AI** to generate a new PR by invoking the `collaboration-cli` (the tool will output a PR URL).
5. **CI** – No GitHub Actions workflows exist yet; there is no CI badge to monitor.

Feel free to ask for clarification on any step, or request a new task to be created.
