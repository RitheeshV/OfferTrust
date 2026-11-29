# OfferTrust

OfferTrust is a premium, static recruitment-offer trust demonstration. It explains recruitment fraud risks and demonstrates transparent document screening without claiming real company verification or fraud determinations.

## Project overview

The platform combines a Three.js verification scene, PDF.js text extraction, SHA-256 document fingerprints, exact and similarity duplicate detection, analytics, salary consent, fraud reporting, an evidence-register review workflow, and explainable DSA demonstrations.

## Key features

- Responsive accessible single-page experience
- PDF validation and browser-only SHA-256 hashing
- PDF text extraction and transparent risk screening
- Exact hash and Jaccard/TF-IDF-inspired duplicate checks
- IndexedDB demonstration records and LocalStorage preferences
- Filterable, sortable dashboard and CSV export
- Anonymous salary consent demonstration
- Neutral fraud report and blacklist/appeal demonstrations
- Candidate, HR and administrator role concepts
- Dark/light theme and reduced-motion support

## Technology

- HTML5, CSS3, JavaScript ES modules
- Three.js 0.170.0
- Chart.js 4.4.7
- PDF.js 4.10.38
- Lucide 0.468.0
- Vite, Vitest and Playwright

## Local development

```powershell
npm install
npm run dev
```

## Tests

```powershell
npm test
npm run test:e2e
```

## GitHub Pages deployment

1. Push to the `main` branch.
2. Enable GitHub Pages with **GitHub Actions** as the source.
3. The included workflow builds with Vite and deploys `dist`.
4. Relative asset paths keep the site compatible with repository subpath hosting.

## Architecture

See [architecture](./docs/architecture.md), [algorithms](./docs/algorithms.md), [security](./docs/security.md), and [testing](./docs/testing.md).

## Limitations

- Browser-only authentication is not secure authentication.
- Browser storage is demonstration persistence, not a real database.
- PDF screening is preliminary and not official verification.
- No PDF content is sent to an application server by this static edition.
- Fictional entities and compensation data must not be treated as real.

## Testing status

- 14 Vitest unit tests pass.
- 7 Playwright Chromium browser tests pass, including axe-core and deferred-loading checks.
- axe-core reports no serious or critical violations.
- Heavy Three.js and PDF.js bundles load only after a user requests those features.
- `npm audit` reports 0 vulnerabilities.
- The production build and preview return HTTP 200.
- Lighthouse local preview: Performance 91, Accessibility 100, Best Practices 100, SEO 100.
- Initial document, script, icon and stylesheet transfer was about 29 KB in the measured run; chart, PDF and 3D chunks were absent until needed.
- Firefox/mobile and live GitHub Pages verification remain to be executed.

See the evidence-based [final evaluation report](./docs/evaluation.md).

## Future enhancements

- Production identity and document attestation backend
- Role-based access control and server-side audit logs
- Human-review case management and cryptographic evidence custody
- Governed company verification and appeal processes
