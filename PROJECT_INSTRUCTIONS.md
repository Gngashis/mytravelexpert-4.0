# Project Instructions – MyTravelExpert

## 1. Verified Development Environment
- **Stack**: React 19, Vite 6, TypeScript 5.7, Tailwind v4.
- **Design tokens** are defined in `src/index.css` (Kanchenjunga palette, fonts, easing).
- **Data sources** live in `src/data/` (`businessData.ts`, `destinations.json`, `packages.json`, `hotels.json`, `taxis.json`).
- **Motion**: Hand‑rolled SVG/Canvas components plus optional libraries (GSAP, Motion, Lenis, Embla, MapLibre, React‑Three‑Fiber) – all MIT/licence‑verified.
- **Testing**: No test runner (Vitest/Playwright/Cypress) is installed or referenced by any script in `package.json`. Verification uses `scripts/verify-live-preview.mjs` and `scripts/verify-fouc-fix.mjs` (plain Node, no Playwright required).
- **Browser automation**: Each AI application controls its own Chromium/CDP channel. Only Qoder requires the Qoder Browser Connector to be enabled by the user.

## 2. Agent Capabilities & Permissions
| Agent | Allowed Tools | Typical Use‑Case |
|-------|---------------|-----------------|
| **general‑purpose** | Read, Grep, Glob, Edit, Bash (non‑destructive), Task tools | Code exploration, small fixes, documentation updates |
| **Explore** | SearchWorkspace, Bash (read‑only), WebSearch | Broad codebase searches, multi‑file evidence gathering |
| **Plan** | TaskCreate, TaskUpdate, TaskList, Write | Draft implementation plans before editing |
| **Qoder‑Desktop‑Collaboration** (`collaboration-cli`) | `qc-cli` commands for issues/PRs | Creating PRs, commenting, syncing with team (GitHub auth required) |

**Safety rules**:
- No destructive git commands (`reset --hard`, `push --force`) without explicit user approval.
- Never commit or push files containing secrets.
- All edits must go through the `Edit` tool (diff‑based) unless creating a brand‑new file.
- Browser‑automation actions must be preceded by user enabling the connector.

## 3. Parallel Development Workflow
1. **Branch per agent** – each AI assistant works on its own branch named `agent/<skill>` (e.g., `agent/quick‑enquiry‑refactor`).
2. **Lock file** – `bun.lock` is tracked in git; never create `package-lock.json`, `yarn.lock`, or `pnpm-lock.yaml`. Install dependencies with `bun install` only in the isolated worktree.
3. **CI checks** – No GitHub Actions workflows exist yet; CI runs on every push are not configured. Agents should run `bun run build` and `tsc -b` locally before pushing.
4. **Merge strategy** – Open a PR against `development` (never directly to `main`). Require at least one human review before merging to `main`.
5. **Conflict avoidance** – Before starting work, run `git fetch && git rev-parse --abbrev-ref HEAD` and ensure the branch is up‑to‑date with `development`.

## 4. Documentation & Knowledge Management
- **Repo‑Wiki** is generated from `/.qoder/memory/` and `/.qoder/projects/.../memory/`. Do not edit those directly; use the `SearchKnowledge` tool when needed.
- **Design system** – source of truth is `src/index.css`. The older `design-system/MASTER.md` is **out‑of‑date** and must not be referenced for UI decisions.
- **API contracts** – all public functions are exported from `src/data/businessData.ts`; keep typings up‑to‑date.

## 5. Security & Compliance
- All third‑party libraries are MIT or similarly permissive; licences are listed in `package.json`.
- No credentials are stored in the repo. Secrets must be managed via environment variables or the Qoder secret store.
- CSP headers are verified in `scripts/verify-live-preview.mjs` – keep them unchanged unless a security review approves modifications.

## 6. Common Tasks Reference
- **Add a new motion component** – use the `Plan` agent to draft a plan, add the component under `src/components/motionsites/`, lazy‑load via `React.lazy` and update the Vite `manualChunks` if needed.
- **Update design tokens** – edit `src/index.css` only; run `bun run build` to ensure Tailwind recompiles.
- **Create a new API endpoint** – add a file in the root-level `api/` directory for Vercel serverless functions, export a handler, and configure it according to Vercel's serverless functions documentation.

---
*This file is superseded by the root-level [AGENTS.md](./AGENTS.md) which contains shared project rules and universal AI agent instructions. Refer to AGENTS.md as the single source of truth for all compatible AI coding agents.*