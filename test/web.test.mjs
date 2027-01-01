import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

execFileSync(process.execPath, ["scripts/build.mjs"]);
const read = (file) => readFileSync(file, "utf8");
const offline = read("PriceGuard.html");
assert.ok(existsSync("site/public/index.html"), "Missing site build");
const page = read("site/public/index.html");
const markup = page.split("<script>")[0];
test("AC07: visitors can reach the real review in both languages", () => {
  for (const token of [
    'href="#review"',
    'id="review"',
    'id="catalog"',
    'id="supplier"',
    "Открыть демо",
    "Try demo",
  ]) {
    assert.ok(markup.includes(token), `Missing ${token}`);
  }
  assert.equal(markup.match(/<h1\b/g)?.length, 1);
});
test("AC08: the site uses the unchanged offline engine and connection policy", () => {
  assert.equal(page.split("<script>")[1], offline.split("<script>")[1]);
  assert.equal(page.match(/<script\b/g)?.length, 1);
  assert.ok(markup.includes("connect-src 'none'") && markup.includes("form-action 'none'"));
  assert.ok(!/<(?:iframe|form)\b|\ssrc="https?:/i.test(markup));
});
test("AC09: voluntary public feedback sends only a fixed link", () => {
  const links = [...markup.matchAll(/<a\b[^>]*href="(https?:[^"]+)"[^>]*>/g)];
  assert.ok(links.some(([, href]) => href === "https://github.com/dairsadru/priceguard/issues/new"));
  for (const [tag, href] of links) {
    assert.equal(new URL(href).origin, "https://github.com");
    assert.ok(tag.includes('rel="noopener noreferrer"'));
  }
  assert.ok(markup.includes("Отзывы видны всем") && markup.includes("Feedback is public"));
});
test("AC10: the offline download is the checked release artifact", () => {
  assert.ok(markup.includes('download="PriceGuard.html"'));
  assert.deepEqual(readdirSync("site/public").sort(), ["PriceGuard.html", "index.html"]);
  assert.equal(read("site/public/PriceGuard.html"), offline);
});
test("AC10: downloading does not depend on host rewrites of HTML responses", () => {
  const link = markup.match(/id="offlineCopy" href="data:application\/octet-stream;base64,([^"]+)"/);
  assert.ok(link, "The offline link still fetches HTML from the host");
  assert.deepEqual(Buffer.from(link[1], "base64"), readFileSync("PriceGuard.html"));
});
