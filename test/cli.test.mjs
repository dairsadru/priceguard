import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { compare } from "../dist/index.js";
const run = (...args) => spawnSync(process.execPath, ["dist/cli.js", ...args], { encoding: "utf8" });
test("JSON output is identical and inputs stay unchanged", () => {
  const args = ["examples/catalog.csv", "examples/supplier.xlsx"];
  const before = args.map((p) => readFileSync(p));
  const r = run(...args);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), compare(...before));
  assert.deepEqual(
    args.map((p) => readFileSync(p)),
    before,
  );
});
test("usage and file failures have different exits", () => {
  const r = run();
  assert.equal(r.status, 2);
  assert.match(r.stderr, /usage/i);
  for (const name of ["missing-file-1", "package.json"]) {
    const bad = run(name, "examples/supplier.csv");
    assert.equal(bad.status, 1);
    assert.equal(bad.stdout, "");
    assert.ok(bad.stderr);
  }
});
