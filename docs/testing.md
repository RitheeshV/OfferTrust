# Testing plan

## Automated

- Vitest unit tests cover tokenization, Jaccard and TF-IDF similarity, sorting, binary search and risk scoring.
- Playwright tests cover navigation, theme switching, dashboard filtering, report submission and mobile layout.

## Manual or tool-dependent

- Lighthouse performance and accessibility
- axe-core accessibility review
- npm audit dependency review
- Chrome, Edge, Firefox and mobile Chrome compatibility
- GitHub Pages deployment verification
- 0security or other authorized security review if available

Actual test results must be recorded only after execution. The README and evaluation report must identify skipped checks honestly.
