import { unzipSync } from "fflate";
import { SaxesParser } from "saxes";
import type { Raw } from "./files.js";
const fail = (): never => {
  throw new Error("Invalid or unsupported XLSX");
};
type Attributes = Record<string, string>;
function scan(
  bytes: Uint8Array,
  start: (name: string, a: Attributes) => void,
  end?: (name: string) => void,
  text?: (s: string) => void,
) {
  if (!bytes) fail();
  const parser = new SaxesParser();
  let depth = 0;
  const local = (name: string) => name.split(":").pop() ?? "";
  parser.on("doctype", fail);
  parser.on("opentag", (tag) => {
    if (++depth > 64) fail();
    start(local(tag.name), tag.attributes);
  });
  parser.on("closetag", (tag) => {
    depth--;
    end?.(local(tag.name));
  });
  if (text) {
    parser.on("text", text);
    parser.on("cdata", text);
  }
  parser.write(new TextDecoder("utf-8", { fatal: true }).decode(bytes)).close();
}
export function sheet(bytes: Uint8Array): Raw[] {
  try {
    return extract(bytes);
  } catch {
    return fail();
  }
}
function extract(bytes: Uint8Array) {
  const names = new Set<string>();
  let expanded = 0;
  const zip = unzipSync(bytes, {
    filter: (f) => {
      expanded += Math.max(f.originalSize, f.size);
      if (
        expanded > 24 * 1024 * 1024 ||
        names.size >= 256 ||
        names.has(f.name) ||
        f.name.includes("vbaProject")
      )
        fail();
      names.add(f.name);
      return /^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/sheet\d+\.xml)$/.test(
        f.name,
      );
    },
  });
  const sheets = Object.keys(zip).filter((k) => k.startsWith("xl/worksheets/"));
  if (sheets.length !== 1) fail();
  let id = "",
    linked = false;
  scan(zip["xl/workbook.xml"], (n, a) => {
    if (n === "sheet") {
      if (id || (a.state && a.state !== "visible") || !a["r:id"]) fail();
      id = a["r:id"];
    }
  });
  scan(zip["xl/_rels/workbook.xml.rels"], (n, a) => {
    if (n === "Relationship" && id && a.Id === id) {
      if (
        linked ||
        a.TargetMode === "External" ||
        ![sheets[0].slice(3), `/${sheets[0]}`].includes(a.Target)
      )
        fail();
      linked = true;
    }
  });
  if (!linked) fail();
  const strings: string[] = [];
  let buf = "",
    capture = false;
  function add(s: string) {
    if (capture) {
      buf += s;
      if (buf.length > 512) fail();
    }
  }
  if (zip["xl/sharedStrings.xml"])
    scan(
      zip["xl/sharedStrings.xml"],
      (n) => {
        if (n === "si") buf = "";
        if (n === "t") capture = true;
      },
      (n) => {
        if (n === "t") capture = false;
        if (n === "si") {
          if (strings.length >= 150000) fail();
          strings.push(buf);
        }
      },
      add,
    );
  let line = 0,
    index = -1,
    type = "",
    active = false,
    inRow = false;
  let cells: string[] = [];
  const rows: Raw[] = [];
  scan(
    zip[sheets[0]],
    (n, a) => {
      if (n === "f" || n === "mergeCell") fail();
      if (n === "row") {
        const number = Number(a.r);
        if (
          inRow ||
          !Number.isInteger(number) ||
          number <= line ||
          number > 1048576 ||
          a.hidden === "1" ||
          a.hidden === "true"
        )
          fail();
        line = number;
        cells = [];
        inRow = true;
      }
      if (n === "c") {
        const ref = /^([A-Z]{1,2})(\d+)$/.exec(a.r);
        if (!ref || !inRow || active || Number(ref[2]) !== line) return fail();
        index = 0;
        for (const c of ref[1]) index = index * 26 + c.charCodeAt(0) - 64;
        index--;
        if (index >= 64 || cells[index] !== undefined) fail();
        active = true;
        type = a.t ?? "n";
        buf = "";
        if (!["s", "inlineStr", "str", "n"].includes(type)) fail();
      }
      if (active && (n === "v" || n === "t")) capture = true;
    },
    (n) => {
      if (n === "v" || n === "t") capture = false;
      if (n === "c") {
        if (!active) fail();
        if (type === "s") {
          if (!/^\d+$/.test(buf) || strings[Number(buf)] === undefined) fail();
          buf = strings[Number(buf)];
        }
        cells[index] = buf;
        active = false;
      }
      if (n === "row") {
        inRow = false;
        if (cells.some((v) => v.trim())) rows.push({ line, cells });
        if (rows.length > 10001) fail();
      }
    },
    add,
  );
  return rows;
}
