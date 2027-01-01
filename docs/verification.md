# Local verification · 2027-01-01

PriceGuard 0.1.0, branch feat/priceguard. Windows, Node 22.22.2, npm 10.9.7. Decisions D1–D4 and the contracts in the root documents govern this local milestone.

| Criterion | Evidence | Outcome |
| --- | --- | --- |
| AC-01 | Mixed CSV/XLSX, workbook pairs, Cyrillic, legacy encoding, quotes, physical lines, malformed files, 10,000 rows and hard limits | Passed locally |
| AC-02 | Sample, repeated SKU, changed unit and pack, exact minor units, manual and unknown origin, new and invalid items | Passed locally |
| AC-03 | Same inputs yield identical reports. Applying only the eligible change to a synthetic catalog produces zero further updates. | Passed locally |
| AC-04 | CLI errors, usage, stdin-independent JSON output, input comparison, matching report in a clean folder | Passed locally |
| AC-05 | Playwright MCP, one sequential page at 320, 768, 1024 and 1440 pixels. Dialog keyboard access, bilingual example, errors, 513-character value, reset, filters, duplicate search, detail, paging and download | Passed locally |
| AC-06 | Example report deep-equal to downloaded JSON. Clean offline npm install and build yielded identical HTML. License notices included. | Passed locally |

## Test history

The initial npm test compiled and failed all 17 behavioral tests against inert exports and a placeholder CLI. The first implementation encountered four TS2344 diagnostics in saxes 6.0.0 declarations. Project TypeScript remains strict with dependency declaration checking skipped. All 17 tests then passed. Two more CSV regression tests initially failed for a PK-prefixed header and misleading separators inside quotes. Both were corrected. The final compiled run with node --test --test-concurrency=1 test/*.test.mjs passed 19 of 19 with no skips. npm run check, npm run lint and npm run build passed.

The first mobile English check found an unnamed help button and untranslated example labels. A separate run after correction passed. The browser test was rerun from its final formatted source. Two real XLSX fixtures also yielded five rows with three for review. The browser downloaded valid JSON matching the reference report.

## Scope and security

No remote application backend, storage, user authentication, payments or production service are involved. A content security policy blocks network connections. Input labels are inserted as text. A synthetic HTML-like name rendered literally. No page errors or additional network requests were observed in the automated flow. The report can contain business information and should stay private. Use trusted exports. No independent audit, fuzzing or screen-reader certification was performed.

Jev requested manual assessment of change scope because its confidence was low. It did not identify a specific failing scenario. The review covered a scoped diff of implementation, tests, build, markup and package metadata. Manual review confirmed a new isolated tree, read-only CLI descriptors and one generated HTML build target. A separate npm ci --offline --ignore-scripts --no-audit --no-fund in a clean directory produced an identical build, identical CLI report and unchanged fixture hashes.

The final bundle also escapes literal tabs in generated XML tables by disabling template literals in esbuild output. A packaging-only review again flagged scope uncertainty. The option only affects emitted JavaScript. Verified both isolated and working builds produced identical files, git whitespace checks passed, and the final Playwright runs passed after this packaging change.

Staging was a local loopback copy of the static site. Production rollout, independent use and user acceptance remain unverified.
