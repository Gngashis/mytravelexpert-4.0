# MyTravelExpert — Atlas / Future Phase 3 prototype

## Scope and discovery

This is a Phase 3 visual prototype only. It is an isolated visual direction on top of the current `development` commit, not a merge, deployment, or production change.

The discovered application is a Vite + React 19 SPA with React Router. Existing routes include Home, Destinations and destination details, Packages and package details, Hotels, Taxi, Planner/Travel Studio, Magazine and articles, Contact, About, Terms, Privacy, and a 404 page. It already contains a central enquiry modal, WhatsApp handoffs, an AI Concierge, a Travel Studio, route-level SEO, JSON-backed destination/package/hotel/taxi inventory, and local media. No new dependency was introduced.

## Three explored directions

| Direction | Visual premise | Strength | Decision |
| --- | --- | --- | --- |
| Atlas / Future | Ink, moon-paper, electric cobalt, vermilion; cartographic editorial rhythm | Best balance of recognition, travel story, usability, and performance | Selected |
| Chromatic Expedition | Dense art direction, saturated route markers, kinetic multi-image mosaics | Very immediate, but risks visual fatigue and less calm reading on mobile | Rejected |
| Monumental Minimalism | Monumental type, reduced chrome, wide photographic pauses | Premium and accessible, but less distinctive for an interactive local travel desk | Rejected |

## Chosen system

- **Color:** Deep Ink `#171327`, Moon Paper `#F7F5F0`, Electric Cobalt `#3843FF`, Vermilion `#FF6041`, Lilac Haze `#E9E6FF`, Glacier Mist `#D5F3FA`. Cobalt indicates wayfinding/active choice; vermilion is reserved for decisive conversion.
- **Type:** Syne 700/800 for display, Instrument Serif for editorial emphasis, Manrope 400–800 for UI and reading. Display uses `clamp(3.4rem, 8.3vw, 9.1rem)` with tight tracking; UI labels are compact and high-contrast.
- **Layout:** a full-bleed cinematic arrival, editorial interludes, a single interactive field-guide stage, non-uniform package editorial cards, dark itinerary narrative, and a product-like Concierge pane.
- **Motion:** one entrance reveal and image scale on first paint; hover transforms use opacity/transform only. The prototype includes a global `prefers-reduced-motion` override.
- **Accessibility:** semantic headings, real links/buttons, native expandable itinerary buttons, visible focus treatment, min. 48px CTA height, no motion dependency, and no newly fabricated operational claims.

## Implemented in the prototype

1. Responsive desktop/mobile navigation and drawer.
2. Cinematic homepage with an image-led, branded first impression.
3. Interactive destination gallery using published destination data and links.
4. Package cards using published package data and existing package detail routes.
5. A working expandable itinerary using verified package day data.
6. Enquiry controls wired to the existing central Quick Enquiry modal.
7. Concierge presentation and direct, truthful handoff to the Bagdogra desk.
8. A new global footer with real navigation/contact data.
9. Semantic design tokens and responsive/reduced-motion CSS primitives.

## Coverage map for Phase 4 after approval

| Area | Phase 3 status | Phase 4 work |
| --- | --- | --- |
| Homepage/global chrome | Implemented prototype | Polish and retain after approval |
| Destination index/detail | Existing functional route | Apply Atlas card, guide, map and filter system |
| Package index/detail | Existing functional route | Apply listing, detail and itinerary system |
| Hotels/taxi | Existing functional route | Apply honest inventory cards and enquiry states |
| Travel Studio | Existing functional route | Recompose as a focused product interface |
| AI Concierge | Existing functional widget | Apply full Atlas conversation, itinerary and recovery states |
| Magazine/contact/legal/about/404 | Existing functional routes | Apply utility-page visual system and editorial hierarchy |
| Forms/modals/toasts/loading | Existing functional components | Apply all field, validation, error and success states |

## Image direction

Use only the current local image inventory when it is truthful for a destination. Regional imagery must remain labelled as representative when it is not a documented property image. Future additions need a licensing/source record and responsive crop specification. The prototype does not create or misrepresent generated images as real locations or hotels.

## Verification

- `bun install --frozen-lockfile` completed without a lockfile change.
- `bun run tsc -b` passed.
- `bun run build` completed; the build generated the existing sitemap/robots output and reported no source failure.
- Isolated Vite previews on ports `4302` and `4303` returned HTTP 200.

## Known limitations

- Browser screenshot capture could not run: the supplied browser host was unavailable and no local Chromium/Chrome binary exists. No screenshots are claimed or fabricated.
- This is deliberately a Phase 3 prototype. Destination, package-detail, hotel, taxi, Travel Studio, Concierge widget, and utility-route internals retain their current visual implementation until approval authorizes Phase 4.
- Visual regression at the requested viewport set, keyboard walkthroughs, full accessibility audit, and performance profiling require a functioning browser test host.

## Decisions requiring approval

1. Approve Atlas / Future as the system to spread across every route.
2. Approve the headline language and the bold Syne + Instrument Serif pairing.
3. Approve replacing existing global navigation/footer styling with this reduced, editorial approach.
4. Decide whether future photography should be licensed editorial photography, existing local imagery only, or clearly labelled generated illustrative art where appropriate.
