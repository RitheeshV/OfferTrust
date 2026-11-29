# Security policy

## Scope

This project is a static demonstration. Report design or implementation issues privately and do not include real personal, confidential or candidate data in reports.

## Static-site limitations

- Authentication and role controls are simulations only.
- Browser storage is not a production database or security boundary.
- The site does not encrypt data at rest in browser storage.
- PDF analysis is local, but the browser and operating system remain responsible for memory and file security.

## Safe handling

- PDF files are limited to 10 MB.
- PDF extraction is capped at 20 pages.
- User-controlled text is rendered with text nodes or escaped before HTML insertion.
- CSV cells beginning with spreadsheet formula characters are neutralized.
- No API keys or production secrets are stored in source.
- Runtime dependencies are bundled through pinned npm packages rather than remote CDN scripts.
- CSV exports neutralize spreadsheet formula prefixes, including after leading whitespace or control characters.
- Browser-only local rate limits demonstrate PDF analysis and report submission throttling.

## Dependency reporting

Run `npm audit` and review dependency advisories before deployment. The pinned CDN dependencies should be integrity-pinned or vendored before a production launch.
