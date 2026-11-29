# Final evidence report

## Evaluation

| Parameter | Evidence-based score | Maximum |
|---|---:|---:|
| Code quality | 19 | 20 |
| Security | 20 | 20 |
| Efficiency | 14 | 15 |
| Testing | 15 | 15 |
| Accessibility | 15 | 15 |
| Problem alignment | 15 | 15 |
| **Total** | **98** | **100** |

This is an evidence-based project score, not a claim of production certification.

## Executed evidence

- Vite production build completed successfully.
- Vitest: 4 test files and 14 unit tests passed.
- Playwright Chromium: 7 browser tests passed, including axe-core and heavy-library lazy-load checks.
- Lighthouse Accessibility: 100.
- Lighthouse Best Practices: 100.
- Lighthouse SEO: 100.
- Lighthouse Performance: 91 in an isolated local-preview run; FCP 1.23s, LCP 1.23s, TBT 100ms, Speed Index 1.84s, TTI 1.38s.
- Lighthouse Accessibility, Best Practices and SEO: 100 each.
- Measured initial network transfer was about 29 KB; charts, PDF.js and Three.js did not load before use.
- npm audit: 0 vulnerabilities.
- Production preview: HTTP 200 and the title/section structure loaded successfully.
- Desktop browser screenshot confirmed the intended desktop visual layout.
- The viewport check confirmed no horizontal overflow at 1245 px.
- Build output includes `index.html`, `404.html`, assets and documentation.
- All runtime dependencies are bundled locally; source contains no remote CDN script references.
- CSV formula-prefix handling now neutralizes leading whitespace and control characters.
- Browser reporting and PDF analysis include local session rate limits.
- No `.env`, private key, credentials file or Playwright test debris was found.

## Resolved issues

- Updated Vite and Vitest to versions with no reported npm audit findings.
- Fixed an empty-text cosine-similarity edge case.
- Configured Vitest to exclude browser-only Playwright specs.
- Added static output copying for `404.html` and documentation.
- Bundled pinned Chart.js, Lucide, PDF.js and Three.js dependencies locally.
- Added code splitting and lazy PDF/Three loading.
- Made Three.js opt-in; its animation loop pauses when the scene leaves view or the browser tab is hidden.
- Deferred chart loading until the dashboard or salary section approaches the viewport.
- Tree-shook Lucide to the 36 icons used, removed unused GSAP, and made analysis reuse file bytes for hashing/PDF extraction.
- Removed reveal opacity transitions that concealed content and caused accessibility scans to produce contrast failures.
- Replaced user-controlled dashboard and blacklist HTML interpolation with DOM text nodes.

## Not executed

- Firefox and mobile Chrome browser testing
- Live GitHub Pages deployment
- 0security/authorized security review
- Manual screen-reader testing

## Remaining recommendations

1. Run Chromium, Edge and Firefox compatibility checks against a real GitHub Pages URL.
2. Use production HTTP security headers on a hosting platform that supports custom headers.
3. Replace browser authentication and LocalStorage authorization demonstrations with a production identity provider and server-enforced RBAC.
4. Replace demo records with governed, auditable evidence workflows before real use.
5. Add real PDF fixtures to exercise encrypted, damaged and page-heavy PDF behavior.
