import Papa from "papaparse";
import { sheet } from "./excel.js";
export type Input = string | Uint8Array;
export type Entry = {
  line: number;
  sku: string;
  name: string;
  unit: string;
  source: string;
  price: number | null;
  invalid: boolean;
};
export type Raw = { line: number; cells: string[] };
export const maxBytes = 5 * 1024 * 1024;
const aliases: Record<string, string[]> = {
  sku: ["sku", "артикул", "код", "код товара"],
  name: ["name", "product", "название", "товар", "наименование"],
  unit: ["unit", "единица", "ед. изм.", "ед", "ед.", "единица измерения"],
  price: ["price", "цена", "цена, руб."],
  source: ["source", "источник", "источник цены"],
};
function value(raw: string) {
  if (!/^(?:\d{1,12}|\d{1,3}(?:[ \u00a0\u202f]\d{3}){1,3})(?:[.,]\d{1,2})?$/.test(raw)) return null;
  const [whole, fraction = ""] = raw.replace(/\s/g, "").split(/[.,]/);
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return amount > 0 ? amount : null;
}
function decode(b: Uint8Array) {
  if (b[0] === 255 && b[1] === 254) return new TextDecoder("utf-16le", { fatal: true }).decode(b);
  if (b[0] === 254 && b[1] === 255) return new TextDecoder("utf-16be", { fatal: true }).decode(b);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(b);
  } catch {
    return new TextDecoder("windows-1251").decode(b);
  }
}
function csv(text: string): Raw[] {
  if (text.includes("\0")) throw new Error("Unsupported file");
  const source = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const header = source.match(/[^\s][^\n]*/)?.[0] ?? "";
  if (header.length > 66000) throw new Error("Header limit");
  const scores = new Map([
    [";", 0],
    ["\t", 0],
    [",", 0],
  ]);
  let quoted = false;
  for (const ch of header) {
    if (ch === '"') quoted = !quoted;
    if (!quoted && scores.has(ch)) scores.set(ch, (scores.get(ch) ?? 0) + 1);
  }
  const delimiter = [...scores].sort((a, b) => b[1] - a[1])[0][0];
  const rows: Raw[] = [];
  let pos = 0,
    line = 1;
  Papa.parse<string[]>(source, {
    delimiter,
    newline: "\n",
    fastMode: false,
    step({ data, errors, meta }) {
      if (errors.length) throw new Error(`Invalid CSV at line ${line}`);
      if (data.length > 64 || data.some((s) => s.length > 512)) throw new Error("Cell or column limit");
      if (data.some((s) => s.trim())) rows.push({ cells: data, line });
      if (rows.length > 10001) throw new Error("Row limit");
      for (; pos < meta.cursor; pos++) if (source[pos] === "\n") line++;
    },
  });
  return rows;
}
export function parseTable(input: Input): Entry[] {
  const size = typeof input === "string" ? new TextEncoder().encode(input).length : input.length;
  if (size > maxBytes) throw new Error("File size limit");
  const raw =
    typeof input === "string"
      ? csv(input)
      : input[0] === 80 && input[1] === 75 && input[2] === 3 && input[3] === 4
        ? sheet(input)
        : csv(decode(input));
  if (raw.length < 2) throw new Error("Missing header or data");
  const cols = new Map<string, number>();
  const head = raw[0].cells;
  head.forEach((v, i) => {
    const key = Object.keys(aliases).find((k) => aliases[k].includes(v.trim().toLowerCase()));
    if (!key) return;
    if (cols.has(key)) throw new Error(`Ambiguous column: ${key}`);
    cols.set(key, i);
  });
  for (const key of ["sku", "name", "unit", "price"])
    if (!cols.has(key)) throw new Error(`Missing column: ${key}`);
  return raw.slice(1).map(({ cells, line }) => {
    const get = (k: string) => (cells[cols.get(k) ?? -1] ?? "").trim();
    const sku = get("sku"),
      name = get("name"),
      unit = get("unit"),
      price = value(get("price"));
    const invalid = !sku || !name || !unit || price === null || cells.length > head.length;
    return { line, sku, name, unit, price, source: get("source"), invalid };
  });
}
