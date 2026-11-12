# Development Standards

## Purpose
This steering file defines the standard development workflow and permission policies for the MyTravelExpert website.

## Approved Operations

### Reading Operations (Auto-approved)
- Reading project source files (src/)
- Reading configuration files (tsconfig.json, vite.config.ts, package.json)
- Reading documentation files (README.md, AGENTS.md, etc.)
- Searching codebase with file_search and grep_search
- Reading build outputs from dist/

### File Editing Operations (Auto-approved)
- Editing source files in src/
- Updating configuration files in workspace root
- Creating/modifying documentation
- Creating/modifying files in public/ for static assets

### Git Operations (Auto-approved)
- git status
- git diff
- git log
- git branch (read-only)
- git checkout (non-main branches)
- git add
- git commit (only when explicitly requested by user)
- git fetch

### Build Operations (Auto-approved)
- bun install --frozen-lockfile
- bun run dev (with run_in_background=true)
- bun run build
- bun run test
- tsc --noEmit (type checking)
- vite preview

## Operations Requiring Approval
- Deleting files or directories
- Force-pushing to remote branches
- Merging to main/master branch
- Production deployments
- Modifying .env files or credentials
- Running destructive commands (rm -rf, dd, etc.)
- Modifying node_modules directly

## Security Boundaries
- Never commit secrets or credentials
- Never modify .gitignore to track credentials
- Never disable security features
- Always preserve TCC, SIP, and Gatekeeper protections
- Never modify system-wide configurations without explicit user consent

## Build Pipeline
1. Development: bun run dev
2. Type Checking: tsc -b
3. Build: bun run build
4. Preview: bun run preview
5. Production: vercel deploy (user-initiated)
