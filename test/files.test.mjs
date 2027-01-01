import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { zipSync, strToU8, unzipSync } from "fflate";
import { parseTable, compare } from "../dist/index.js";
const csv = readFileSync("examples/supplier.csv");
const book = readFileSync("examples/catalog.xlsx");
const catalog = readFileSync("examples/catalog.csv");
test("CSV header beginning with PK is not mistaken for a ZIP archive", () => {
  const entries = parseTable(Buffer.from("PK-reference,sku,unit,name,price\nX,01,pc,Text,4"));
  assert.equal(entries[0].sku, "01");
});
test("a clipboard CSV with a quoted label and unknown extra columns is accepted", () => {
  const entries = parseTable('sku,name,unit,price,"a;b;c;d;e;f;g"\nabc,Product,pc,5,0');
  assert.equal(entries[0].price, 500);
});
test("CSV + real Excel workbook match the CSV-only review", () => {
  const x = compare(book, csv);
  assert.equal(x.counts.REVIEW, 3);
  assert.deepEqual(x, compare(catalog, csv));
  assert.deepEqual(compare(catalog, readFileSync("examples/supplier.xlsx")), x);
});
test("Russian aliases, quoted label, embedded newline and line reference", () => {
  const r = compare(
    catalog,
    '\uFEFFАртикул,Наименование,Единица,Цена\r\n"007","Tea, green\r\n50 g",pc,"34,52"\r\n\r\n8,Text,pc,3',
  );
  assert.deepEqual(
    r.rows.map((x) => [x.sku, x.proposed, x.line]),
    [
      ["007", 3452, 2],
      ["8", 300, 5],
    ],
  );
});
test("legacy windows-1251, UTF-16LE and tab text", () => {
  const s = "sku\tname\tunit\tprice\nA\t";
  const r = compare(
    catalog,
    Buffer.concat([Buffer.from(s), Buffer.from([210, 229, 241, 242]), Buffer.from("\tpc\t3")]),
  );
  assert.equal(r.rows[0].name, "Тест");
  assert.equal(compare(catalog, Buffer.from(`\uFEFF${s}Test\tpc\t3`, "utf16le")).rows[0].name, "Test");
});
test("reject ambiguous tables and limits", () => {
  for (const bad of [
    "",
    "name;price\nA;5",
    "sku;name;unit;price",
    "sku;name;unit;price;цена\n1;A;pc;3;5",
    'sku,name,price,unit\n1,"broken,2,pc',
    `sku;name;unit;price\n1;${"A".repeat(513)};x;1`,
    `sku;name;unit;price${";x".repeat(61)}\na;b;c;5`,
    "a\0b",
    new Uint8Array(5242881),
  ]) {
    assert.throws(() => parseTable(bad));
  }
});
test("reject malformed, ambiguous or active Excel content", () => {
  const raw = unzipSync(book);
  const path = "xl/worksheets/sheet1.xml";
  const xml = new TextDecoder().decode(raw[path]);
  const changed = (s) => zipSync({ ...raw, [path]: strToU8(s) });
  for (const bad of [
    book.subarray(0, 45),
    zipSync({ "foo.xml": strToU8("bad") }),
    changed("<bad>"),
    changed(xml.replace("<v>450", "<f>1+1</f><v>450")),
    changed(`<!DOCTYPE x>${xml}`),
    zipSync({ ...raw, "xl/worksheets/sheet2.xml": raw[path] }),
  ]) {
    assert.throws(() => parseTable(bad));
  }
});
test("shared strings and row gaps retain sheet coordinates", () => {
  const raw = unzipSync(book);
  const file = "xl/worksheets/sheet1.xml";
  raw[file] = strToU8(
    new TextDecoder()
      .decode(raw[file])
      .replace('t="inlineStr"><is><t>GL-05</t></is>', 't="s"><v>0</v>')
      .replace('<row r="5">', '<row r="8">')
      .replace(/([A-E])5"/g, '$18"'),
  );
  raw["xl/sharedStrings.xml"] = strToU8("<sst><si><t>X-00</t></si></sst>");
  const rows = parseTable(zipSync(raw));
  assert.equal(rows[0].sku, "X-00");
  assert.equal(rows[3].line, 8);
});
