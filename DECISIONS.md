# Decisions · 2027-01-01
- D1 · Accepted, REQ-01. Implement independently against synthetic examples. Copying an existing product could bring unrelated business rules and confidential context.
- D2 · Accepted, REQ-02. Require an exact, case-sensitive SKU after trimming and a comparable unit. Name and pack differences require review. Fuzzy matches can merge unrelated sizes. Exact two-decimal arithmetic uses integer hundredths. Currency conversion is outside the import contract.
- D3 · Accepted, REQ-03. A read-only report, local processing and JSON output keep a mistaken upload from writing into another system. No service, analytics or persistent file cache.
- D4 · Approved by the owner, REQ-04. MIT with dairsadru as author for new code. Third-party notices stay attached. Keep npm publication disabled pending a release decision.
