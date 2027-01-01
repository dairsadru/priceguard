import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compare } from "../dist/index.js";
const cat = readFileSync("examples/catalog.csv", "utf8");
const price = readFileSync("examples/supplier.csv", "utf8");
const input = (body) => `sku;name;unit;price\n${body}`;
const check = (body) => compare(cat, input(body)).rows;
test("sample covers every row, including both duplicates", () => {
  const r = compare(cat, price);
  assert.deepEqual(r.counts, { NEW: 0, UPDATE: 1, REVIEW: 3, UNCHANGED: 1, ERROR: 0 });
  assert.deepEqual(
    r.rows.map((x) => [x.line, x.reason]),
    [
      [2, "protected"],
      [3, "price"],
      [4, "duplicate"],
      [5, "duplicate"],
      [6, "same"],
    ],
  );
  assert.deepEqual(
    r.rows.map((x) => x.previous),
    [45000, 140000, 90000, 90000, 12000],
  );
  assert.equal(r.rows[1].proposed, 146000);
  assert.equal(r.rows[1].catalogLine, 3);
});
test("repeatable, no application, same after approved re-import", () => {
  assert.deepEqual(compare(cat, price), compare(cat, price));
  const r = compare(cat.replace("1400", "1460"), price);
  assert.equal(r.counts.UNCHANGED, 2);
  assert.equal(r.counts.REVIEW, 3);
  assert.equal(r.counts.UPDATE, 0);
});
test("unknown and absent origin stay protected, even with supplier claim", () => {
  for (const source of ["", "operator", "IMPORTED"]) {
    const c = input("1;Glue;pc;9") + (source ? `;${source}` : "");
    const r = compare(
      source ? c.replace("price", "price;source") : c,
      "sku;name;unit;price;source\n1;Glue;pc;4;import",
    );
    assert.equal(r.rows[0].reason, "protected");
  }
});
test("manual equal price is unchanged, unit and pack mismatch stop a change", () => {
  const r = check("GL-05;Клей 5 кг;шт;450,00\nGL-25;Клей 5 кг;шт;600\nBR-50;Кисть 50 мм;уп;100");
  assert.deepEqual(
    r.map((x) => x.reason),
    ["same", "name", "unit"],
  );
});
test("integer hundredths and exact identifiers", () => {
  const r = check("0007;A;шт;1 300,25\n7;A;шт;0.01\n__proto__;C;шт;5");
  assert.deepEqual(
    r.map((x) => [x.status, x.proposed]),
    [
      ["NEW", 130025],
      ["NEW", 1],
      ["NEW", 500],
    ],
  );
});
test("unsafe values never lead to a proposed change", () => {
  for (const bad of ["", "0", "-1", "1e3", "1.777", "12 34", "9,999", "5р", "=2+4", "1234567890123"]) {
    assert.equal(check(`A;Glue;pc;${bad}`)[0].status, "ERROR", bad);
  }
  for (const row of [";A;pc;1", "X;;pc;1", "A;Text;;1", "X;A;pc", "1;A;шт;4;5"]) {
    assert.equal(check(row)[0].status, "ERROR");
  }
});
test("invalid duplicate still protects valid sibling", () => {
  const rows = check("A;Text;pc;7\nA;Text;pc;bad");
  assert.deepEqual(
    rows.map((x) => x.status),
    ["REVIEW", "ERROR"],
  );
});
test("catalog cannot have ambiguous or invalid items", () => {
  assert.throws(() => compare(`${cat}\nGL-05;Клей 5 кг;шт;900;import`, price), /catalog/i);
  assert.throws(() => compare(cat.replace("450", "oops"), price), /catalog/i);
});
test("10,000 rows, then stop", () => {
  const s = Array.from({ length: 10000 }, (_, i) => `${i};Product;pc;25`).join("\n");
  assert.equal(check(s).length, 10000);
  assert.throws(() => check(`${s}\n10001;Product;pc;25`), /limit/i);
});
