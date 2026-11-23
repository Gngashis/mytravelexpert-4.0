# NEW MyTravelExpert — Final Integration Manifest

## Scope and source baseline

- Project: `/Users/agng/Projects/MyTravelExpert-Primary-Cinematic` only.
- Canonical source worktree: `worktrees/cinematic-main`.
- Canonical source branch and baseline: `agent/primary-cinematic-transformation` at `d6bc1998f5f219a18ba568aa728f80101e751abe` (clean before integration).
- Isolated integration branch/worktree: `agent/final-cinematic-freeze` / `worktrees/final-cinematic-freeze`.
- No changes, signals, or requests were made to `MyTravelExpert-B`, `localhost:4300`, Simon 1, or production.
- Full source history is retained. All merges are no-ff merges; no source branches or worktrees were deleted or reset.

## Contribution matrix

| Feature / contribution | Source branch and verified commits | Status before this work | Selected implementation / integration decision | Verification |
|---|---|---|---|---|
| Existing cinematic foundation, routes, motion, API and enquiry architecture | Canonical `agent/primary-cinematic-transformation`, through `d6bc199` (including its earlier Phase 4–6 merge commits) | Already canonical | Retained unchanged as integration base | Build and 32 master + 32 enquiry-architecture + 47 enquiry-reliability tests pass |
| Cinematic homepage, Four Altitudes, Aria salon, glass navigation and elevation storytelling (Gemini Wave 8A) | `agent/p8-gemini-homepage` `d184f765`; equivalent homepage change in integration candidate `7bf6cf0` | Missing from canonical; present in candidate | Selected Wave 9A candidate implementation. `git patch-id --stable` confirms the homepage commit patch is identical to `d184f765`; candidate branch history is retained in the final merge | Desktop/mobile browser review; production build; 390px horizontal overflow check; overlap fix documented below |
| Luxury hotel discovery, sanctuary detail and magazine/editorial journeys (Antigravity 2 / P7) | `agent/p7-ag2-editorial` `798dc83`; carried by `agent/p9-ag2-refinement` | Missing from canonical; present in candidate | Integrated with the refined candidate; verified stays remain qualified and availability must be reconfirmed | Production build, route checks, candidate visual QA evidence |
| Responsive photography, AVIF/WebP variants and image provenance (Antigravity 2 media) | `agent/p6-media-art` `d9626c8`; equivalent candidate commit `c419460` | Media worktree contribution absent from canonical; equivalent payload in candidate | Selected candidate version; stable patch IDs match. Provenance registry and attribution caveats retained | Media audit: zero broken paths; all 52 sitemap routes return 200 |
| Wave 9A multi-branch candidate and Wave 9C credibility/accessibility refinements | `agent/p9-integration-candidate` `7bf6cf0`, `bc80dee`; `agent/p9-ag2-refinement` `738cc58` (followed by documentation commit `eb9213a`) | Isolated candidate only | Merged the refined branch, retaining hotel-claim qualification, mobile 44px logo target and media-provenance warnings | Build/tests pass; source QA screenshots/reports remain committed |
| Destination and package experiences (Antigravity 1 Wave 8B and Wave 9E) | `agent/p8-ag1-destination-tour` `7d14ca2`, `95e2159`; verified successor `agent/p9e-ag1-destination-truth` `7c802b6`, `fe7e609` | Missing from canonical; isolated branches | Selected final Wave 9E successor with authentic elevation/schedule details, qualified inclusions, accessible field guides and enquiry paths | Build, all route checks, globe customer journeys 225/225 |
| Himalayan Manifesto / About narrative (Gemini Wave 9B) | `agent/p9-gemini-brand-story` `f8ec8eb` | Missing from canonical | Integrated as dedicated scoped brand-story components and About route | Build, browser About route rendered with expected narrative; no console errors |
| Living Himalayan Atlas / globe refinements (Gemini Wave 9F) | `agent/p9-gemini-living-atlas` `d9cdd6e`, `a4ad270` | Missing from canonical | Integrated both Atlas base and refinement commits; retained explicit illustrative-projection/verified-coordinate disclosure and linked actions | Globe journeys 225/225; Atlas controls rendered and view toggle responds; build passes |
| Concierge and Itinerary Studio (OpenCode Wave 8C/9D) | `agent/p8-opencode-concierge-studio` `cde8c30`, `9b9662b`, `b080766`, `7538bf9` | Missing from canonical | Integrated assistant fallback safety/context, real chat/SSE source path, planner and mobile stacking fixes; added final mobile hero refinements in this branch | All 20 Concierge scenarios pass; build and project suites pass |
| Final mobile hero composition | Final integration changes to `src/components/motion/PassApertureHero.tsx` | Screenshot issue reproduced on narrow viewport | Stack split-title lines on mobile, move title below telemetry, constrain/hide telemetry detail at small widths; preserve desktop split composition | Actual 390×844 CDP viewport: `scrollWidth=390`; title, copy, and controls do not overlap; telemetry and sound bounds are disjoint |

## Preserved, not integrated

These were preserved in their original worktrees and are not silently discarded:

1. `worktrees/p6-opencode-backend-final` has uncommitted edits to `api/_lib/enquiryStore.ts`, `api/enquiry.ts`, plus an untracked `src/data/schemas/enquiry.ts`. They propose meaningful persistence, validation, and notification changes, but are uncommitted and were not independently reviewed/tested as a coherent contribution. No backend changes were copied or merged during this visual/site freeze.
2. `worktrees/p6-openclaw-data-api` has an untracked `src/components/ui/buttons/TouchableButton.tsx`; it is uncommitted and is not wired into the integrated pages. Preserved untouched.
3. Untracked contributor reports, Gemini prompt/config/publisher helper files in source worktrees were left untouched. They are not website features; final contribution records are captured here and source reports remain in Simon 2 archive/Google Drive sync.
4. No reported feature was rejected for design conflict. The only duplicate implementations were the Wave 8A homepage and media commits; candidate versions were chosen after identical patch-ID confirmation.

The source worktrees also contain other uncommitted material: `p6-qoder-media` report, `p8-gemini-homepage` report/config/helper files, `p8-opencode-concierge-studio` report, and Gemini Wave 9B/9F reports. These remain intact.

## Verification record

- `bun run build`: PASS (TypeScript build, Vite production bundle, prerender of 53 canonical routes plus aliases/404). Existing warning: the Three.js chunk is 542.91 kB, over Vite’s 500 kB advisory threshold.
- `bun run test`: PASS — master 32/32, enquiry architecture 32/32, enquiry reliability 47/47.
- `bun scripts/test-globe-journey.ts`: PASS 225/225.
- `bun scripts/verify-tactile-motion.ts`: PASS 23/23.
- `bun scripts/verify-motion-cinematic.ts`: PASS 18/18.
- `bun scripts/test-itinerary-extractor.ts`: PASS.
- `bun scripts/verify-business-communication.ts`: PASS.
- `bun scripts/media/verify-media-visuals.ts`: PASS, zero broken paths.
- `bun scripts/test-concierge-regression-18.mjs`: an earlier integration run reported 20/20; latest reconciliation reruns are 19/20 against isolated Vite (smart-scroll position-retention case fails) and 18/20 against the static preview (the two browser chat cases that require API responses fail). Current evidence and API limitation are recorded in `FINAL-STATUS.md`; do not treat the earlier 20/20 as current status.
- Production static route smoke test: 52/52 sitemap URLs returned HTTP 200.
- Browser desktop screenshot at 1440×1000 and mobile device emulation at 390×844 are in `reports/final-freeze/evidence/`.
- Browser-loaded `/`, `/destinations`, `/packages`, `/about`, `/magazine`; expected route headings appeared and no console errors were recorded in those captures.
- The static server does not execute Vercel/serverless functions: `/api/ai-chat` returns 404. Concierge chat completion, AI image generation, server-side enquiry submission, durable lead storage and email delivery are therefore **not verified/available in frozen static mode**. The Vite/API source and fallback remain in the repository; the temporary development preview exercised AI chat through its local Vite handler. WhatsApp/contact links and static navigation remain viewable. Do not interpret the Vercel endpoint source or architecture tests as proof of deployed backend readiness.
- Photo provenance labels are retained. The Wave 9C audit says commercial model/property releases for client-archive photos remain unaudited; 17 concepts are marked licensing-unverified and must not be presented as verified location photography; 7 location candidates remain unproven. Confirm rights before paid/commercial reuse.

## Preview lifecycle (to be finalized after canonical promotion)

Permanent serving target: `http://127.0.0.1:4560/`, static production files from the canonical worktree `dist/` using `scripts/serve.mjs` and the NEW-project-only macOS LaunchAgent. Static files require no Vite watcher, Simon 2, or AI session. A LaunchAgent survives closing OpenCode and starts at user login after reboot; it is not a server that remains available while the user is logged out or the machine is powered off. Disable/restart instructions and final serving PID are recorded in `FINAL-STATUS.md`.
