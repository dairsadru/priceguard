# PriceGuard · product scope

Shop operators and developers need to see the effect of a supplier price list before changing their catalog. All examples are fictional. This milestone runs locally.

| Requirement | Acceptance |
| --- | --- |
| REQ-01 Read a current catalog and supplier list from CSV or XLSX in English or Russian. | AC-01 Accept mixed formats, keep product codes, pack sizes, units and source row numbers. If the file structure is ambiguous, explain the error and allow replacement. |
| REQ-02 Review every supplier row exactly once. | AC-02 Show changed prices, new products, identical prices, invalid rows and review cases. Flag both copies of a duplicate. Preserve manually set prices and unknown origins on conflict. Flag inconsistent labels or units. A missing supplier item never deletes a product. |
| REQ-02 Repeat the same review. | AC-03 With the example, five input rows produce three for review, one change and one unchanged item. After the catalog reflects the allowed change, that row becomes unchanged. No writes. |
| REQ-03 Review locally by command or in a browser. | AC-04 A JSON report from the command includes totals, reasons and line references. Bad files exit unsuccessfully. AC-05 A standalone demo starts with sample files, accepts replacements, switches RU/EN, filters, searches, shows details, downloads JSON, resets and recovers after errors. Works on phones and desktop. |
| REQ-04 Distribute a self-contained example. | AC-06 Document use, constraints, MIT terms and third-party notices. Include sample inputs, the expected report and locally reproducible checks. |

Scope ends at review. No price application, production data or user accounts. The offline edition remains self-contained.

## Public edition · v0.1.0
REQ-05 · A visitor can try the actual review immediately, switch between Russian and English, compare their own files in the browser, and download the offline edition. A missing or unreadable file must never leave a stale proposal on screen. The site has no upload service.

REQ-06 · A visitor can open the project or leave feedback voluntarily. Explain that issues are public and request only synthetic examples. Never attach a report or identify a visitor. External feedback and adoption are outcomes to measure separately.

REQ-07 · A developer can download an identifiable GitHub release containing the tested HTML, source ZIP, release notes, site link and integrity checksums. No package registry or automatic build service.
