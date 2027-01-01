import { parseTable, type Input, type Entry } from "./files.js";
export { parseTable, type Input, type Entry };
export const statuses = ["REVIEW", "UPDATE", "NEW", "UNCHANGED", "ERROR"] as const;
export type Status = (typeof statuses)[number];
export type Reason = "invalid" | "duplicate" | "new" | "unit" | "name" | "same" | "protected" | "price";
export interface Decision {
  line: number;
  catalogLine: number | null;
  sku: string;
  name: string;
  unit: string;
  oldName: string | null;
  oldUnit: string | null;
  previous: number | null;
  proposed: number | null;
  reason: Reason;
  status: Status;
}
export interface Report {
  version: 1;
  counts: Record<Status, number>;
  rows: Decision[];
}
const norm = (s: string) => s.normalize("NFC").replace(/\s+/gu, " ").toLowerCase();
function decide(item: Entry, old: Entry | undefined, repeated: boolean): [Status, Reason] {
  if (item.invalid) return ["ERROR", "invalid"];
  if (repeated) return ["REVIEW", "duplicate"];
  if (!old) return ["NEW", "new"];
  if (norm(item.unit) !== norm(old.unit)) return ["REVIEW", "unit"];
  if (norm(item.name) !== norm(old.name)) return ["REVIEW", "name"];
  if (item.price === old.price) return ["UNCHANGED", "same"];
  if (!["import", "импорт"].includes(norm(old.source))) return ["REVIEW", "protected"];
  return ["UPDATE", "price"];
}
export function compare(catalog: Input, supplier: Input): Report {
  const products = new Map<string, Entry>();
  for (const entry of read("Catalog", catalog)) {
    if (entry.invalid || products.has(entry.sku))
      throw new Error(`Catalog: invalid row or duplicate SKU at line ${entry.line}`);
    products.set(entry.sku, entry);
  }
  const input = read("Supplier", supplier);
  const seen = new Set<string>(),
    repeated = new Set<string>();
  for (const item of input) {
    if (seen.has(item.sku)) repeated.add(item.sku);
    seen.add(item.sku);
  }
  const counts = { NEW: 0, UPDATE: 0, UNCHANGED: 0, ERROR: 0, REVIEW: 0 };
  const rows = input.map((item) => {
    const old = products.get(item.sku);
    const [status, reason] = decide(item, old, repeated.has(item.sku));
    counts[status]++;
    return {
      sku: item.sku,
      name: item.name,
      unit: item.unit,
      line: item.line,
      previous: old?.price ?? null,
      proposed: item.price,
      catalogLine: old?.line ?? null,
      oldName: old?.name ?? null,
      oldUnit: old?.unit ?? null,
      status,
      reason,
    };
  });
  return { version: 1, counts, rows };
}
function read(label: string, input: Input) {
  try {
    return parseTable(input);
  } catch (e) {
    throw new Error(`${label}: ${e instanceof Error ? e.message : "Invalid input"}`);
  }
}
