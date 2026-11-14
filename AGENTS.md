# Shared Agent Instructions for MyTravelExpert Project

## 1. Universal Project Rules

- **Read this file first:** All AI agents must read and follow these universal instructions before any file operation.
- **Branch and worktree isolation:** Each AI agent MUST work on a dedicated Git branch named `agent/<skill>` and in a separate Git worktree to prevent overlapping edits and file conflicts.
- **Package management:** The project uses **bun** as the package manager; `bun.lock` is tracked in git. Agents MAY NOT mix package managers or create additional lockfiles (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`) unless explicitly approved by the user.
- **No production changes:** No merges or deployments to production branches or environments without explicit human approval.
- **Secrets:** No API keys, credentials, or private environment variables may be stored in the repo or exposed by any agent.
- **Safety checks:** No destructive Git operations (e.g., `reset --hard`, forced pushes) without explicit approval.

---

## 2. Parallel Development Guidelines

- **Separate physical working directories:** Agents must operate in separate Git worktrees rooted at the project directory, each checked out to their own branch.
- **Branch naming:** Use the format `agent/<skill>` consistently.
- **CI integration:** The continuous integration pipeline blocks merging if conflicting file changes appear in open PRs.
- **Pull requests:** Agents open PRs against the `development` branch; humans must review and approve before merging.
- **Conflict resolution:** If conflicts arise, agents must create fresh branches from the updated `development` branch to continue.

---

## 3. Package Management and Lockfiles

- The canonical package manager for this project is **bun**; `bun.lock` is tracked in git.
- Do not run `npm install`, do not generate `package-lock.json`, and do not introduce pnpm/yarn or multiple lockfiles.
- Install dependencies with `bun install` only. Avoid manual edits to `package.json` dependencies or `bun.lock` unless absolutely necessary and approved.

---

## 4. Backend Architecture

- The project is a front-end Vite React SPA deploying on Vercel.
- The `src/api/` folder exists but is not configured as functional serverless endpoints.
- To implement backend API endpoints, use Vercel's `api/` directory at the root or serverless functions separated from the frontend.
- No backend routes or API middleware are included by default.

---

## 5. MCP Servers, Plugins, and Skills Verification

- **browser-use MCP:** Available for Chromium control but requires user-enabled Qoder Browser Connector.
- **builtin MCP:** Available for team coordination tasks and session management.
- **plugin:knowledge-center:repowiki:** Available for managing repo-level knowledge cards.
- Other MCP servers (GitHub, DB) are not installed or verified.
- Verify each AI application’s environment to confirm which MCP servers and skills are truly accessible.

---

## 6. Security and Privacy

- No secrets or API keys in the repository.
- Avoid exposing environment variables or user data.
- CSP headers and security middleware must be maintained.
- Browser automation and GitHub CLI require explicit user permission to activate.

---

## 7. Application-Specific Notes

- **Qoder:** Full filesystem access, MCP server access, capable of browser automation with user permission, Git CLI operations, task automation, and GitHub CLI (needs authentication).
- **ZCode, OpenCode, Antigravity, Cline:** Integration status unverified from codebase alone; manual verification required to confirm permissions and MCP availability.

---

## 8. Usage and Best Practices

- **Always plan** large changes with task and plan agents before editing.
- Verify changes with `bun run build` and `tsc -b` after edits (no `test` or `lint` scripts are defined in `package.json`).
- **Use PRs** and human review before merging.
- **Do not deploy** or alter production domains without explicit user command.

---

## 9. Permanent Multi-App Live Development & Unified Preview Rules

- **Unified Local Preview URL:** `http://localhost:4300` is the single, permanent development preview URL for MyTravelExpert.
- **Dedicated Preview Worktree:** The preview server runs exclusively from `/Volumes/AI/Projects/mytravelexpert-worktrees/mytravelexpert-local-preview` on the local branch `local-preview`.
- **Multi-App Worktree Isolation:** Multiple AI coding agents (Antigravity, Coder, OpenCode, Cline, Devin, etc.) can operate concurrently, but each editing session **must** work in its own dedicated Git worktree and branch (e.g. `feature/<task-name>` or `agent/<app-name>`). Never make direct edits in `local-preview` or another agent's active worktree.
- **No Overwriting In-Progress Changes:** In-progress or uncommitted edits are strictly isolated to the authoring agent's worktree and will never be automatically imported into the preview.
- **Fast Preview Integration Workflow:**
  1. Once an agent finishes an improvement, verify type checks (`bun run tsc -b`) and build (`bun run build`).
  2. Commit changes cleanly on the agent's feature branch.
  3. Run dry-run conflict check: `bun run preview:check <branch>`.
  4. Integrate approved changes into preview: `bun run preview:integrate <branch> --approved`.
  5. Vite HMR automatically propagates the updates to `http://localhost:4300` without restarting the server or browser.
- **Strict Production Separation:**
  - `local-preview` is local only. Never push `local-preview` to GitHub and never deploy it to Vercel.
  - Production deployments remain exclusively gated by the `deploy-mte` skill and human approval targeting the `development` branch.
- **Zero Pricing & Verification Invariants:**
  - All integrated features must strictly adhere to the zero customer-visible pricing policy and verified Bagdogra desk contact details (`+91 8001247778`, `infomytravelexpert4306@gmail.com`).

---

This document is the root of all AI agent instructions for consistent, secure, and isolated development on MyTravelExpert.