# PriceGuard v0.1.0

[Try the demo](https://priceguard.buddinggear32.chatgpt.site/) · [Инструкция на русском](https://github.com/dairsadru/priceguard/blob/v0.1.0/START-RU.md)

Compare a catalog and a supplier price list before changing a store price. The example has five lines. One price can be updated, three need review and one stays unchanged. Expand an item to see both source lines.

## Choose your download

- **PriceGuard.html** opens offline in a modern browser. Switch between Russian and English. Files stay on the device.
- **PriceGuard-0.1.0.zip** includes the standalone demo, TypeScript source, CLI, instructions, tests and synthetic CSV and Excel examples. Building the CLI requires Node.js 22.12 or newer.
- **SHA256SUMS.txt** contains checksums for both downloads.

The app flags repeated SKUs, changed pack sizes and conflicts with manually set prices. It writes a JSON report only on request. Catalog files stay unchanged. Use trusted CSV files or single-sheet XLSX exports with plain values, up to 5 MiB and 10,000 products per file.

## Help test the first version

Change a pack size in a sample supplier file while keeping the SKU. Does the review explain what changed? [Share feedback on GitHub](https://github.com/dairsadru/priceguard/issues/new). Use fictional examples and keep private files and reports off public issues.
