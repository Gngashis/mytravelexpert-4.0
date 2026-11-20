# LOCAL OPERATIONS — cinematic-main worktree

This worktree belongs to the **NEW** MyTravelExpert Primary Cinematic project.
The authoritative boundary document is:

`/Users/agng/Projects/MyTravelExpert-Primary-Cinematic/LOCAL_OPERATIONAL_BOUNDARIES.md`

Summary of local overrides applied to this branch:

- `bun run dev` → Vite on **127.0.0.1:4560** with `--strictPort` (never 4300).
- `bun run preview` → Vite preview on **127.0.0.1:4561** with `--strictPort`.
- `bun run preview:serve` → Vite dev on **127.0.0.1:4562** with `--strictPort`.
- `bun run serve` → static `dist/` server on **127.0.0.1:4563** (override with `PORT`).
- `vite.config.ts` hard-pins `server.port = 4560`, `strictPort: true`, `host: '127.0.0.1'`.
- Local API CORS allowlists include `http://localhost:4560` / `:4561` for dev.
- Historical unified-preview scripts are renamed to `legacy:preview:*` and must not be run.
- Git pushes are disabled in this clone (`pushurl = DISABLED-NO-PUSH`, `push.default = nothing`);
  `origin/development` fetch remains available.
- `AGENTS.md` §9 (unified `localhost:4300` preview, `/Volumes/AI` worktree) is historical and
  superseded for this project by the boundary document above.
