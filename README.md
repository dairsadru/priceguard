# PriceGuard

**Review supplier price changes before updating a store catalog.** Compare two CSV or XLSX files locally. See which prices would change, which lines conflict with a manual edit and which SKUs appear twice. PriceGuard produces a report and leaves both input files untouched.

[**Try the live demo**](https://priceguard.buddinggear32.chatgpt.site/) · [Offline demo and source (ZIP)](https://github.com/dairsadru/priceguard/archive/refs/heads/main.zip) · [Инструкция на русском](START-RU.md) · [MIT](LICENSE)

## Try it in a minute

1. [Open the example](https://priceguard.buddinggear32.chatgpt.site/#review) or extract the ZIP and open **PriceGuard.html** in a modern browser. The offline demo works without installing Node.js.
2. Switch to **EN**, select **Review** and expand the first product. The supplier lists 390 for a 5 kg pack. The catalog price of 450 was set manually, so the change needs review.
3. Use **Download report** to save the full report, even when a filter is active. To try your own data, replace both sample files.

[Example catalog](examples/catalog.csv) · [Supplier file](examples/supplier.csv) · [Expected JSON](examples/report.json) · [Local test results](docs/verification.md)

| SKU | Catalog | Supplier | Decision |
| --- | ---: | ---: | --- |
| GL-05 · Adhesive, 5 kg | 450 | 390 | Review the manual price |
| GL-25 · Adhesive, 25 kg | 1,400 | 1,460 | Propose an update |
| PR-10 · Primer, 10 L | 900 | 880 and 930 | Review both duplicate rows |
| BR-50 · Brush, 50 mm | 120 | 120 | Unchanged |

The download contains three rows for review, one proposed update and one unchanged row. If you accept the 25 kg price in your own system and export the catalog again, that line becomes unchanged on the next comparison.

## Build from source

Use Node.js 22.12 or newer and npm. The local package is unpublished. The browser build creates a self-contained file in `site/index.html` and the public edition in `site/public/`. The top-level demo is a copy for readers of the distribution.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
node dist/cli.js examples/catalog.xlsx examples/supplier.csv
```

The CLI takes two paths, catalog first. It writes JSON to stdout. Exit code 0 means the review ran, including any rows flagged for review or error. Exit 1 means the files could not be read or validated. Exit 2 indicates incorrect usage. Keep generated reports private when working with actual prices.

## Library

```js
import { readFileSync } from 'node:fs'
import { compare } from './dist/index.js'

const result = compare(
  readFileSync('examples/catalog.csv'),
  readFileSync('examples/supplier.xlsx')
)
console.log(result.counts)
console.table(result.rows.filter(row => row.status === 'REVIEW'))
```

`compare(catalog, supplier)` takes CSV strings or byte arrays. `parseTable(input)` parses one table. Types are included with the build. The report keeps supplier input order and original line numbers. Each row includes the SKU, name, unit, previous and proposed amounts, status and reason. A missing catalog entry has a null previous amount and catalog line. Amounts are integer hundredths, so `45000` represents 450.00. No currency conversion takes place.

## File contract

| Column | Meaning |
| --- | --- |
| sku | Required stable identifier. Use text to preserve leading zeroes. Trimmed and case-sensitive. |
| name | Required label including the pack size. |
| unit | Required selling unit, for example pc, box or kg. |
| price | Positive value with at most 12 integer digits and two fractional digits. Use a decimal point or comma. Space grouping is supported. Exclude currency symbols. |
| source | Optional catalog-only column. Only import or импорт allows a price change to be proposed. A blank, manual or unrecognized value protects the price. |

- Keep the same currency and pricing basis across the two exports. Russian headers include `артикул`, `название`, `единица`, `цена`, `источник`.
- CSV supports comma, semicolon or tab delimiters. Use UTF-8 where possible. UTF-16 with BOM and Windows-1251 fallback are supported. The first nonempty record is the header.
- XLSX supports one ordinary visible worksheet, text and plain numeric cells. Export values without formulas, hidden rows, merged cells or workbook protection. Excel display styles are ignored. A numeric date or percentage is read as its stored number. Convert formatted identifiers to literal text before exporting.
- Use trusted inputs. Each file has limits of 5 MiB, 10,000 data rows, 64 columns and 512 characters per cell. XLSX additionally limits archive entries to 256 and declared expanded data to 24 MiB. This reader handles a subset of SpreadsheetML. It is not a document sanitizer.

## How decisions work

A duplicate or invalid catalog entry stops the review. Invalid supplier rows receive ERROR. Repeated supplier SKUs require REVIEW, including the valid sibling of an invalid row. A new SKU receives NEW. A changed label, pack size or unit on the same SKU requires REVIEW. Names and units ignore case and differences in whitespace. Equal prices are UNCHANGED. A price difference on a protected entry requires REVIEW. Only the remaining changes receive UPDATE. Catalog items absent from the supplier list are never deleted.

## Local checks and contributions

```sh
npm test
npm run check
npm run lint
npm run build
```

To run the browser checks with an existing Playwright setup, open the built HTML in a Page and call `await smoke(page)` and `await mobileEnglish(page)` from [test/browser.mjs](test/browser.mjs). Also compare the two example workbooks. Use one browser worker.

**[Leave feedback or report a problem](https://github.com/dairsadru/priceguard/issues/new)**. Try changing the pack size on an example row without changing its SKU. Did the report explain the conflict? Issues are public. Include a fictional two-row example, the actual decision and the expected one. Never attach a real supplier export, report or personal data. For code changes, include a regression test and keep the reporting path read-only.

MIT © 2027 dairsadru. See [third-party notices](THIRD_PARTY.md).
