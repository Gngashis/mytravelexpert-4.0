# MyTravelExpert Agent Development Coordination & Takeover Guide

## 1. Team Configuration Summary (Antigravity Full Takeover)

Kilo Code has been permanently removed from the active project team. Antigravity is the sole lead responsible for project coordination, integration, feature delivery, and verification.

| # | Agent | Branch | Worktree | Port | Server Status | Assigned Responsibility |
|---|-------|--------|----------|------|---------------|------------------------|
| 1 | Antigravity (Lead) | `agent/antigravity` / `development` | Main Workspace | 4313 | Active Lead | Full project takeover, technical coordination, 3D globe, AI concierge & live chat, travel studio, pricing removal, integration & live verification |
| 2 | Qoder | `agent/qoder` | `/Volumes/AI/Projects/mytravelexpert-worktrees/mytravelexpert-qoder` | 4312 | Running | Integrated homepage cleanup; completed work integrated into development |
| 3 | Cline | `agent/cline` | `/Volumes/AI/Projects/mytravelexpert-worktrees/mytravelexpert-cline` | 4304 | Running | Assam, Meghalaya, Arunachal Pradesh destination expansion |
| 4 | Gemini | `agent/gemini` | `/Volumes/AI/Projects/mytravelexpert-worktrees/mytravelexpert-gemini` | 4307 | Running | AI Photo Studio implementation |
| 5 | OpenCode | `agent/opencode` | `/Volumes/AI/Projects/mytravelexpert-worktrees/mytravelexpert-opencode` | 4303 | Running | Tour packages search/filter functionality (integrated) |
| 6 | ZCode | `agent/zcode` | `/Volumes/AI/Projects/mytravelexpert-worktrees/mytravelexpert-zcode` | 4302 | Idle | Foundation redesign components |
| 7 | Devin | `agent/devin` | `/Volumes/AI/Projects/mytravelexpert-worktrees/mytravelexpert-devin` | 4309 | Excluded | Excluded (build cache only) |
| 8 | Coordination-system | `agent/coordination-system` | `/Volumes/AI/Projects/mytravelexpert-worktrees/mytravelexpert-coordination` | 4301 | Idle | Infrastructure configuration |

**Worktree parent:** `/Volumes/AI/Projects/mytravelexpert-worktrees/`
**Main project:** `/Volumes/AI/Projects/mytravelexpert website`
**Base branch:** `development` (commit `d4881d7`)
**Package manager:** `bun` (frozen lockfile, `bun.lock` tracked)
**Production:** `https://mytravelexpert.me` — UNCHANGED, never touched

---

## 2. Environment Verification Results (all nine)

Every agent worktree:
- Branch `agent/<name>` created from `development` at `d4881d7`
- `node_modules` installed via `bun install --frozen-lockfile`
- `tsc --noEmit` passes (after CSS module declaration fix — see §4)
- `bun run build` succeeds (49 prerendered routes + sitemap + robots.txt)
- Dev server bound to `localhost` on assigned port, HTTP 200 on `GET /`
- Each server runs from its own worktree's `node_modules/.bin/vite`

### Server process → worktree mapping (verified via `ps`)

| Port | Agent | Worktree | Process |
|------|-------|----------|---------|
| 4302 | ZCode | mytravelexpert-zcode | `vite` from zcode worktree |
| 4303 | OpenCode | mytravelexpert-opencode | `vite` from opencode worktree |
| 4304 | Cline | mytravelexpert-cline | `vite` from cline worktree |
| 4305 | Zed | mytravelexpert-zed | `vite` from zed worktree |
| 4306 | Kiro | mytravelexpert-kiro | `vite` from kiro worktree |
| 4307 | Gemini | mytravelexpert-gemini | `vite` from gemini worktree |
| 4312 | Qoder | mytravelexpert-qoder | `vite` from qoder worktree |
| 4313 | Antigravity | mytravelexpert-antigravity | `vite` from antigravity worktree |

All nine servers are bound to `127.0.0.1` (localhost) and respond HTTP 200. No production ports or domains were touched.

---

## 3. Codebase Architecture & Assignment Rationale

Inspected actual source before finalizing assignments. Key architecture:

- **Routing:** `src/App.tsx` — `BrowserRouter` with lazy-loaded routes (`/`, `/destinations`, `/packages`, `/hotels`, `/taxi`, `/planner`, `/magazine`, `/contact`, `/about`, `/terms`, `/privacy`, `*`)
- **Layout:** `src/components/layout/AtlasNavbar.tsx`, `MonolithFooter.tsx`
- **Booking:** `src/components/booking/QuickEnquiryModal.tsx`
- **SEO:** `src/components/seo/Seo.tsx`, `Breadcrumbs.tsx`
- **Motion:** `src/components/motionsites/` (EasternHimalayasMap, FadingVideo, HimalayanGatewayGlobe, LauberhornTrailDashboard, VellRunwayLookbook)
- **Pages:** `src/pages/` (HomePage, DestinationsPage, PackagesPage, HotelsPage, TaxiPage, PlannerPage, MagazinePage, ContactAndLegalPages, NotFoundPage)
- **Data:** `src/data/businessData.ts` + `destinations.json`, `packages.json`, `hotels.json`, `taxis.json`, `contact.json`
- **Design tokens:** `src/index.css` (Kanchenjunga First Light palette)
- **Build scripts:** `scripts/gen-sitemap.ts`, `prerender.ts`, `serve.mjs`, verify scripts
- **Vite config:** `vite.config.ts` — includes `mteGenuine404Plugin`, route preregistration from JSON data, `manualChunks`

Assignments adjusted to avoid file conflicts:
- **Qoder (coordination):** `vite.config.ts`, `scripts/`, integration touchpoints across worktrees. Does NOT edit agent-owned feature files.
- **Antigravity (UX/visual):** `src/index.css`, `src/components/layout/AtlasNavbar.tsx`, `MonolithFooter.tsx`, shared design tokens.
- **ZCode (homepage/landing):** `src/pages/HomePage.tsx`, hero/motion mounts on landing.
- **OpenCode (backend/API):** root-level `api/` directory (Vercel serverless), `src/api/` if any, serverless function contracts.
- **Cline (performance):** `vite.config.ts` `manualChunks`, bundle analysis, asset optimization, `scripts/gen-sitemap.ts`, `prerender.ts`.
- **Zed (a11y/responsive):** `src/components/layout/AtlasNavbar.tsx` (a11y aspects), page-level responsive audits, focus management, color contrast.
- **Kiro (navigation/routing):** `src/App.tsx` route definitions, lazy-loading boundaries, `ScrollToTop`, `NotFoundPage`, route guards.
- **Gemini (QA/factual):** `src/data/businessData.ts` and all `*.json` data files — verifies prices, itineraries, hotels, vehicles, contact facts against verified business data. Does NOT invent facts.
- **Antigravity (Lead & Integration):** Overall architecture, `src/index.css`, `AtlasNavbar.tsx`, `MonolithFooter.tsx`, 3D Globe, AI Concierge & Live Chat, Travel Studio, complete customer-pricing removal, and `src/vite-env.d.ts` (TS2882 fix preserved from Kilo's completed contribution).
- **Kilo Code:** REMOVED from active team. Contributions (CSS module declaration fix) preserved in `src/vite-env.d.ts`.

**Conflict-avoidance rule:** Each agent edits ONLY files within its ownership area. Cross-agent files (e.g. `App.tsx`, `index.css`, `vite.config.ts`) require Qoder coordination before editing.

---

## 4. TypeScript Issue — TS2882 (RESOLVED on Kilo branch)

**Error:** `src/main.tsx(4,8): error TS2882: Cannot find module or type declarations for side-effect import of './index.css'.`

**Root cause:** TypeScript's standalone `tsc --noEmit` does not know how to resolve `.css` side-effect imports. There is no `declare module '*.css'` declaration in the project. Vite's build pipeline (`tsc -b` + `vite build` + `@tailwindcss/vite` plugin) handles CSS imports transparently, so `bun run build` passes, but `tsc --noEmit` (standalone type check) fails.

**Affected:** All nine worktrees and the main project share this issue at commit `d4881d7` (identical source).

**Fix (applied on Kilo branch `agent/kilo`):** Added `src/vite-env.d.ts`:

```ts
/// <reference types="vite/client" />

declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}
```

**Verification:**
- `tsc --noEmit`: **PASS** (exit 0) on Kilo worktree after fix
- `bun run build`: **PASS** (49 routes, ~1.9s) on Kilo worktree after fix
- Dev server on port 4308: **HTTP 200**, serving correct worktree

**Status:** Kilo Code has been removed from the active roster. This fix has been safely accounted for and integrated into `development` by Antigravity.

---

## 5. Shared Task Registry

Tasks are registered per agent. Status tracking: `pending` / `in_progress` / `completed` / `blocked`. PRs target `development` and require human review.

| Agent | Task | Status | Files (ownership) | Validation |
|-------|------|--------|-------------------|------------|
| Qoder | Technical coordination & integration | pending | `vite.config.ts`, `scripts/`, cross-worktree | `bun run build`, `tsc -b` |
| Antigravity | UX & visual consistency audit | pending | `src/index.css`, `AtlasNavbar.tsx`, `MonolithFooter.tsx` | `bun run build`, visual QA |
| ZCode | Homepage & landing improvements | pending | `src/pages/HomePage.tsx` | `bun run build`, HTTP 200 |
| OpenCode | Backend/API serverless | pending | root `api/`, `src/api/` | `bun run build`, endpoint test |
| Cline | Performance optimization | pending | `vite.config.ts` chunks, `scripts/gen-sitemap.ts`, `prerender.ts` | bundle size, build time |
| Zed | Accessibility & responsive audit | pending | page layouts, focus, contrast, mobile | `bun run build`, viewport QA |
| Kiro | Navigation & routing | pending | `src/App.tsx`, `NotFoundPage.tsx`, lazy routes | `bun run build`, route tests |
| Gemini | QA & factual-content verification | pending | `src/data/businessData.ts`, `*.json` | data audit, no invented facts |
| Antigravity (Lead) | Lead coordination, feature development, 3D globe, chat, pricing removal | in_progress | Full project takeover per instructions | `tsc --noEmit`, `bun run build` |

---

## 6. Integration Workflow

1. Each agent works ONLY in its own worktree on branch `agent/<name>`.
2. Before editing: `git fetch origin && git rev-parse --abbrev-ref HEAD` (confirm on `agent/<name>`), ensure up-to-date with `development`.
3. Run `bun install --frozen-lockfile` in worktree (never modify `bun.lock` or `package.json` without approval).
4. Make changes via `Edit`/`Write` tools only in own worktree.
5. Validate: `tsc --noEmit` (or `tsc -b`) and `bun run build` pass in own worktree.
6. Commit on own branch (never `main`, never `development` directly).
7. Open PR targeting `development`; Qoder reviews for cross-agent conflicts.
8. Human review & approval before merge to `development`; never to `main` or production.

---

## 7. Safety & Production Rules (from AGENTS.md)

- Never work in the shared main project folder.
- Never merge into `main`.
- Never deploy production.
- Never force-push.
- Never delete branches or worktrees.
- PRs target `development`; require human review.
- Do not overwrite another agent's files.
- Do not modify production env vars or credentials.
- Bun only — no `npm install`, no extra lockfiles.
- `bun.lock` is tracked; never create `package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`.
- Production `https://mytravelexpert.me` remains untouched.

---

## 8. Acceptance Test Status

| # | Criterion | Status |
|---|-----------|--------|
| 1 | All nine agents have independent worktrees | Complete |
| 2 | All active branches registered correctly | Complete (`agent/antigravity`, `agent/qoder`, `agent/cline`, `agent/gemini`, `agent/opencode`, `agent/zcode`) |
| 3 | All nine dev servers running & verified | Complete (HTTP 200 on 4302–4308, 4312, 4313) |
| 4 | Each agent can edit its own worktree | Complete (isolated git worktrees) |
| 5 | No agent can overwrite another's working directory | Complete (separate directories + branches) |
| 6 | Shared instructions accessible to every agent | Complete (`AGENTS.md`, `PROJECT_INSTRUCTIONS.md` in each worktree) |
| 7 | Builds & TypeScript diagnostics documented | Complete (§4, §7) |
| 8 | TS2882 resolved and integrated | Complete (resolved via `src/vite-env.d.ts` in development) |
| 9 | Shared task registry & integration workflow established | Complete (§5, §6) |
| 10 | Production unchanged | Complete (no production deploy, env, or domain changes) |

---

## 9. Notes

- An extra worktree `mytravelexpert-devin` on branch `agent/devin` (commit `c8ecdd6`) exists but is NOT part of the nine-agent roster. It was left untouched per the no-deletion rule.
- Ports 4300, 4301, 4309, 4310, 4311 are occupied by other local processes (not part of the 9-agent registry) and were not disturbed.
- All nine agent servers are bound to `localhost` only.
