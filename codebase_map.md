# Code map · 2027-01-01

Use Node 22.12+ and npm. See [requirements](product_spec.md), [implementation contract](tech_spec.md), [decisions](DECISIONS.md) and [plan](docs/plans/local.md).

| Module | Responsibility | Dependencies and callers | Contract | Coverage |
| --- | --- | --- | --- | --- |
| src/files.ts | Parse delimited text and normalize columns | Papa Parse and excel.ts, called from index.ts | parseTable(text or bytes) → entries with line numbers | files.test.mjs |
| src/excel.ts | Read the worksheet and string table in memory | fflate and saxes | sheet(bytes) → raw rows | files.test.mjs |
| src/index.ts | SKU join and classification | files.ts, used by browser and CLI | compare(catalog, supplier) → versioned JSON | core.test.mjs |
| src/cli.ts | Read-only file handling | Node fs and compare | Two inputs, stdout report and exit status | cli.test.mjs |
| demo/index.html, style.css, main.ts, words.ts | Local review, filters, language and report | compare, browser file APIs | No persistent state | test/browser.mjs |
| scripts/build.mjs | Bundle standalone HTML | esbuild, demo, example CSV and license files | site/index.html | output comparison and browser smoke |
| scripts/web.mjs, web/ | Add bilingual introduction, inline illustration and GitHub feedback | built HTML, static fragments | site/public/index.html and PriceGuard.html | test/web.test.mjs and test/web-browser.mjs |

Run npm test, npm run check, npm run lint and npm run build. See README.md for CLI and Playwright usage. Tests live under test/. PriceGuard.html is a distribution copy of the demo.
