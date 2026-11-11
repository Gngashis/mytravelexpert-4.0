# MyTravelExpert Team Registry

Shared coordination file for the parallel AI development team. Each agent appends/updates only
its own row. Conflicts are resolved at PR review time against `development`.

| Agent | Branch | Worktree | Dev Port | Status | Current Assignment |
|-------|--------|----------|----------|--------|--------------------|
| Qoder | `agent/qoder` | `mytravelexpert-qoder` | 4312 | Active (coordinator) | Stage 4 setup / coordination |
| Antigravity | `agent/antigravity` | `mytravelexpert-antigravity` | 4313 | Active | TBD |
| ZCode | `agent/zcode` | `mytravelexpert-zcode` | 4302 | Active | TBD |
| OpenCode | `agent/opencode` | `mytravelexpert-opencode` | 4303 | Active | TBD |
| Cline | `agent/cline` | `mytravelexpert-cline` | 4304 | Active | TBD |
| Zed | `agent/zed` | `mytravelexpert-zed` | 4305 | Active | TBD |
| Kiro | `agent/kiro` | `mytravelexpert-kiro` | 4306 | Active | TBD |
| Gemini | `agent/gemini` | `mytravelexpert-gemini` | 4307 | Active | TBD |
| Kilo Code | `agent/kilo` | `mytravelexpert-kilo` | 4308 | Active | TBD |
| Devin | `agent/devin` | `mytravelexpert-devin` | 4309 | Active | Destinations discovery: search, sort, saved-only filter + a11y on `src/pages/DestinationsPage.tsx` |

## Rules

- All work happens in the agent's own worktree on its own `agent/<name>` branch.
- PRs target `development` only; human review required before merge.
- Claim a task by updating your row before starting; do not touch files owned by another agent.
- Verify with `bun run build` and `tsc -b` before committing.
