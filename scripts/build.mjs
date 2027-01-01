import { build } from "esbuild";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { buildWeb } from "./web.mjs";
const read = (path) => readFileSync(path, "utf8");
const result = await build({
  entryPoints: ["demo/main.ts"],
  bundle: true,
  format: "iife",
  platform: "browser",
  minify: true,
  target: "es2022",
  // Keep literal tabs and newlines in XML character tables escaped in the generated file.
  supported: { "template-literal": false },
  write: false,
  define: {
    DEMO_FILES: JSON.stringify(["catalog", "supplier"].map((name) => read(`examples/${name}.csv`))),
    NOTICES: JSON.stringify(`${read("LICENSE")}\n${read("THIRD_PARTY.md")}`),
  },
});
const js = result.outputFiles[0].text.replaceAll(/<\/script/gi, "<\\/script");
const html = read("demo/index.html")
  .replace("/*STYLE*/", () => read("demo/style.css"))
  .replace("/*APP*/", () => js);
mkdirSync("site", { recursive: true });
writeFileSync("site/index.html", html);
console.log("Built site/index.html", Buffer.byteLength(html), "bytes");
buildWeb(html);
