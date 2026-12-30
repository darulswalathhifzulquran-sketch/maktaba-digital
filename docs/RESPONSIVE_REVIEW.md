# Midnight Heritage responsive refinement review

This change refines the existing Maktaba Digital frontend. The original Welcome campus photograph and automatic LTR, back-and-forth 23-cover shelf remain in their original section. Book links, covers, branding, API routes, backend, database and original PDF files are preserved.

## Changes

- Accessible mobile/tablet menu disclosure with Escape, outside tap and focus restoration; 44px primary controls and safe-area spacing.
- Two-column mobile, three-column small tablet, four-column larger tablet, five-column laptop and six-column wide catalogue grids within the existing bounded content area. Compact author captions retain full title attributes.
- Responsive reader Fit width / Fit page, two-finger PDF zoom, portrait/landscape controls, fullscreen access, notes close/focus handling and page restore protection. Unrendered canvases start at zero size; distant canvases are released. Reading colours affect the surrounding desk, never the original PDF canvas.
- Original library photograph retained; a 1200px WebP derivative is selected for small screens and preloaded. Existing font faces are served locally in compressed WOFF2, with Latin subsets for shared Inter interface weights and original Arabic/Urdu faces.
- Existing PWA manifest uses Midnight Navy. The service worker caches exactly an offline explanation and two public icons. It does not cache pages, API responses, authentication or PDFs; private/reader routes bypass its navigation fallback.

## Verification

- Existing production build and TypeScript validation pass (Next.js 16.5).
- 17 routes x 13 viewport widths x two themes: 442 Chromium layout checks, no document horizontal overflow and no page runtime errors. Widths: 320, 360, 390, 430, 600, 768, 820, 1024, 1280, 1366, 1440, 1920, 2560.
- Additional Firefox checks cover menu breakpoints at 601/900/1101/1150/1200/1280/1281/1300 in English/French, both themes: 32 checks. The menu breakpoint was adjusted to prevent long French navigation labels overflowing.
- Firefox 162: Home in English, Arabic, Urdu, French and Spanish at 320/820/1366, both themes: 30 checks. These are Linux browser-engine/emulated-viewport tests, not physical device tests.
- Reader Fit page checked at 320x740, 390x844, 820x1180, 1366x900 and 844x390. Notes, bookmarks, page restore, keyboard menu dismissal, PDF pinch events, offline fallback and Welcome automatic/reduced motion verified.
- Original 16-page and 262-page PDFs used only in isolated QA. The 262-page test jumped to page 200 with five active canvases; network delivery remains dependent on PDF structure and server Range support. This is not a bandwidth guarantee.
- axe WCAG 2.2 AA tagged scans on Home, Library, Authors and Subjects had no automated violations. Automated checks are not a complete accessibility certification.
- Secure proxy routes and the Welcome page source match their baseline hashes. No production data or private storage writes.

## Measured mobile Lighthouse results

Local production build, isolated catalogue fixture API, simulated mobile Lighthouse. Results are lab measurements, not production Core Web Vitals or field INP.

| Page | Performance | Accessibility | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home | 52 | 100 | 5.81s | 0 | 1529.5ms |
| Library | 99 | 100 | 2.11s | 0.000064 | 45ms |

Library meets the requested lab performance/LCP/CLS targets in this run. Home does not meet the 90 performance or 2.5s LCP target; its startup rendering remains a follow-up performance limit. INP was not measured in the field. Hosting cold starts and large PDFs remain separate constraints.

## Limitations and deployment

- WebKit downloaded but cannot start because this environment lacks GTK4/Graphene; package installation was unavailable. Safari, iOS Safari, Edge, Samsung Internet, actual Android/iPhone devices and assistive-technology user testing are not verified.
- Login/registration are not frontend routes in this project. External Django admin authentication was not exercised or changed.
- The existing `npm run lint` invokes removed `next lint` and fails on Next 16. Build/TypeScript pass; no successful lint run is claimed.
- Existing Render service `maktaba-digital` follows main and has PR previews disabled. No new preview service/project/URL was created, and no production merge or deployment was performed. The review screenshots represent the verified local build. Production approval is required before merging this branch.
- Seven previously audited new PDF acquisitions remain outside the production catalogue and are not part of this change.
