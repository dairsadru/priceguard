# Local implementation plan · 2027-01-01
Use the versions and acceptance contract in [tech_spec](../../tech_spec.md) and [product_spec](../../product_spec.md). No user data or external systems required. Start with assertions against inert exports and CLI, then replace the stubs. Run npm test, npm run check, npm run lint and npm run build. Test the final HTML over loopback via Playwright MCP with synthetic data. Review security, Jev and local packaging. Publication remains separate.

| AC | Given | When | Then | Test | Status |
| --- | --- | --- | --- | --- | --- |
| 01 | Valid and malformed tables | parseTable in files.ts and excel.ts | Decode either format or reject clearly | test/files.test.mjs | [Passed locally](../verification.md) |
| 02 | Two exports | compare in index.ts | Exact counts, flags and line numbers | test/core.test.mjs | [Passed locally](../verification.md) |
| 03 | Approved price reflected in catalog | compare twice | Idempotent and no writes | test/core.test.mjs | [Passed locally](../verification.md) |
| 04 | Two files, bad files or missing argument | run cli.ts | Correct JSON, stderr and status | test/cli.test.mjs | [Passed locally](../verification.md) |
| 05 | Offline sample, file replacement, long text, error | use demo/main.ts | Keyboard, narrow screen, filter, download, recovery and no contact with a server | Playwright MCP | [Passed locally](../verification.md) |
| 06 | Build and inspect output | scripts/build.mjs | Instructions, fixture parity and notices, no private files | local package smoke check | [Passed locally](../verification.md) |
