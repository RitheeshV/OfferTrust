# Security design

OfferTrust treats browser-only access and storage as demonstration features, not production security controls.

## Document handling

PDF files are checked for type and size before Web Crypto hashing and PDF.js extraction. Extraction is limited to 20 pages. The static edition does not transmit document contents to an application server.

## Input and output safety

Textareas and user-provided values are not concatenated into raw HTML. CSV exports neutralize spreadsheet formula prefixes.

## Authentication

Candidate, HR and administrator roles are only UI demonstrations. Authorization must be enforced by a production backend.

## Privacy

Salary consent is explicit and revocable in browser storage. Demonstration data must not contain personal candidate details.
