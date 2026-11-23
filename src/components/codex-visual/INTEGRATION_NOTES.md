# Codex Visual Feature — Integration Handoff

## Ownership-safe implementation

This namespace is Codex-owned and does not modify Gemini-reserved files:

- `src/components/codex-visual/CinematicRegionFeature.tsx`
- `src/components/codex-visual/cinematic-region-feature.css`

The live isolated proof is available at `/labs/codex-visual.html` while the Codex visual
worktree's dev server is running. It is a Vite-only study page and is **not** wired into
`App.tsx` or a production route.

## Integration hook for Gemini

Import the component in a Gemini-owned page:

```tsx
import { CinematicRegionFeature } from '../components/codex-visual/CinematicRegionFeature';
```

Place `<CinematicRegionFeature />` as an editorial discovery chapter where appropriate.
The component owns its styles, four chapter states, canonical destination/package links,
responsive behavior, reduced-motion fallback, and capability-detected tactile feedback.
It does not alter global navigation, route definitions, booking workflows, data models or
global CSS.

## Coordination before merge

The component intentionally remains additive until Gemini chooses an integration location.
Merge only after reviewing the exact render placement and ensuring its content does not
duplicate an existing live chapter. The preview harness should not ship as an app route;
the `labs/codex-visual.html` file can remain as a private implementation proof or be excluded
from production delivery by the integration owner.
