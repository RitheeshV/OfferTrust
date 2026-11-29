# Architecture

OfferTrust is a static single-page application with ES modules. Vite builds the site for GitHub Pages.

- `index.html` defines semantic sections and accessible controls.
- `assets/css/` provides base, responsive and motion styles.
- `assets/js/app.js` coordinates UI state and workflows.
- `verification.js` performs browser hashing, PDF extraction and risk screening.
- `duplicate-detection.js` provides normalized tokens and similarity measures.
- `dashboard.js` renders sorting, filters, pagination and Chart.js analytics.
- `three-scene.js` manages the WebGL scene and resource cleanup.
- IndexedDB stores demonstration offer records.
- LocalStorage stores preferences, consent, reports and demo-auth state.

All external runtime dependencies are loaded from pinned CDN URLs where practical. No backend or API key is required.
