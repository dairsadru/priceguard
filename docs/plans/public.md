# Public demo and first release · 2027-01-01

Follow [product scope](../../product_spec.md), [implementation contracts and versions](../../tech_spec.md) and D5–D6. The existing offline artifact is the reference. Publication of the static site and GitHub release is approved. No direct outreach.

1. Write test/web.test.mjs and test/web-browser.mjs first. Exercise the current build to demonstrate missing behavior. Verify inputs and failure reasons.
2. Add scripts/web.mjs and web/ fragments. Keep the offline script byte-equivalent. Add links and release notes. Do not collect file data.
3. Use npm test, npm run check, npm run lint and npm run build. Serve the resulting directory on loopback and exercise it with Playwright MCP in one sequence. Review the diff, licensing, data flow and all archive entries.
4. Publish the exact staged site, verify access, update README, push the reviewed changes and attach assets from the corresponding commit. Check audience, tag and bytes. If delivery fails, preserve the offline artifact and fix the failing delivery stage. Do not overwrite an existing release or enable automation.

| AC | Given | When | Then | Evidence |
|---|---|---|---|---|
| 07 · REQ-05 | Fresh page | Select language and start | Correct copy, visible review, five example rows, no overflow at 320–1440 px | web.test + web-browser |
| 08 · REQ-05 | Local files | Compare, fail, retry and reset | Same behavior as offline, no network requests from file handling | browser smoke + artifact comparison |
| 09 · REQ-06 | Any report | Inspect feedback and project links | Fixed public destinations, privacy warning, no report sent | web.test + web-browser |
| 10 · REQ-07 | Completed site | Download offline file and inspect release | Matching bytes, source, notes and checksums, public access | web.test + staged download and live readback |

Status is tracked in [progress](../../PROGRESS.md).
