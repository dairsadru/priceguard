import { compare, statuses, type Report, type Status, type Decision } from "../src/index.js";
import { ru, en } from "./words.js";
declare const DEMO_FILES: [string, string];
declare const NOTICES: string;
const paths: Record<string, string> = {
  lock: "M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3M12 14v2",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1M12 17v.2",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  upload: "M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4",
  book: "M5 2h10l4 4v16H5zM14 2v5h5M8 11h8v7H8zM8 14.5h8M11 11v7",
  compare: "M3 8h17l-4-4M21 16H4l4 4",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5",
  reset: "M4 4v6h6M4 10a8 8 0 1 1 1 7",
  more: "m9 6 6 6-6 6",
  UPDATE: "M5 18 18 5M6 5h12v12",
  REVIEW: "M12 3 2 21h20zM12 10v4m0 3v.1",
  NEW: "M4 12h16M12 4v16",
  UNCHANGED: "m4 12 5 5L20 6",
  ERROR: "m6 6 12 12M6 18 18 6",
};
function icon(name: string) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg"),
    path = document.createElementNS(ns, "path");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  path.setAttribute("d", paths[name]);
  svg.append(path);
  return svg;
}
for (const i of document.querySelectorAll<HTMLElement>("[data-icon]"))
  i.append(icon(i.dataset.icon ?? ""));
function by<T extends HTMLElement = HTMLButtonElement>(id: string) {
  return document.getElementById(id) as T;
}
function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = "", cls = "") {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  return e;
}
function download(name: string, data: string, type: string) {
  const a = el("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
type Filter = Status | "ALL";
let t = ru,
  demo = true,
  report: Report | null = compare(...DEMO_FILES),
  filter: Filter = "ALL",
  page = 0;
let state: "wait" | "bad" | "missing" | "size" | null = null;
const query = by<HTMLInputElement>("query"),
  dialog = by<HTMLDialogElement>("dialog");
const files: Array<File | null> = [null, null],
  chunk = 40;
let generation = 0,
  detail = "";
function resetView() {
  page = 0;
  filter = "ALL";
  query.value = "";
}
function choose(i: number, file: File) {
  const request = ++generation;
  demo = false;
  files[i] = file;
  report = null;
  detail = "";
  resetView();
  const [a, b] = files;
  if (files.some((f) => f && f.size > 5242880)) {
    state = "size";
    render();
    return;
  }
  if (!a || !b) {
    state = "missing";
    render();
    return;
  }
  state = "wait";
  render();
  Promise.all([a.arrayBuffer(), b.arrayBuffer()])
    .then(([a, b]) => {
      if (request !== generation) return;
      report = compare(new Uint8Array(a), new Uint8Array(b));
      state = null;
      render();
    })
    .catch((e) => {
      if (request !== generation) return;
      state = "bad";
      detail = e instanceof Error ? e.message.slice(0, 120) : "";
      render();
    });
}
const slots = [by("catalog"), by("supplier")];
slots.forEach((slot, i) => {
  const input = by<HTMLInputElement>(`file${i}`);
  slot.onclick = () => input.click();
  input.onchange = () => {
    const f = input.files?.[0];
    if (f) choose(i, f);
    input.value = "";
  };
  slot.ondragover = (e) => {
    e.preventDefault();
    slot.classList.add("over");
  };
  slot.ondragleave = () => slot.classList.remove("over");
  slot.ondrop = (e) => {
    e.preventDefault();
    slot.classList.remove("over");
    const f = e.dataTransfer?.files[0];
    if (f) choose(i, f);
  };
});
function exampleFiles(): [string, string] {
  const english = (s: string) =>
    s
      .replaceAll("Клей", "Adhesive")
      .replaceAll("Грунтовка", "Primer")
      .replaceAll("Кисть", "Brush")
      .replaceAll(" кг", " kg")
      .replaceAll(" л;", " L;")
      .replaceAll(" мм", " mm")
      .replaceAll(";шт;", ";pc;");
  return t === ru ? DEMO_FILES : [english(DEMO_FILES[0]), english(DEMO_FILES[1])];
}
function language(next: typeof ru) {
  t = next;
  if (demo) {
    report = compare(...exampleFiles());
    query.value = "";
    page = 0;
  }
  render();
}
by("reset").onclick = () => {
  generation++;
  files.fill(null);
  demo = true;
  report = compare(...exampleFiles());
  state = null;
  detail = "";
  resetView();
  render();
  slots[0].focus();
};
by("ru").onclick = () => language(ru);
by("en").onclick = () => language(en);
by("download").onclick = () => {
  if (report) download("priceguard.json", JSON.stringify(report, null, 2), "application/json");
};
query.oninput = () => {
  page = 0;
  table();
};
by("prev").onclick = () => {
  page--;
  table();
};
by("next").onclick = () => {
  page++;
  table();
};
by("close").onclick = () => dialog.close();
by("legal").onclick = () => {
  by("modalHeading").textContent = t.licenses;
  by("contents").replaceChildren(el("pre", NOTICES));
  dialog.showModal();
};
by("help").onclick = () => {
  by("modalHeading").textContent = t.help;
  const content = by("contents");
  content.replaceChildren(...t.guide.map((s) => el("p", s)), el("b", t.templates));
  const controls = el("div", "", "actions");
  exampleFiles().forEach((file, i) => {
    const b = el("button", i ? t.supplier : t.catalog);
    b.onclick = () => download(i ? "supplier.csv" : "catalog.csv", `\uFEFF${file}`, "text/csv");
    controls.append(b);
  });
  content.append(controls);
  dialog.showModal();
};
function render() {
  document.documentElement.lang = t === ru ? "ru" : "en";
  document.title = `PriceGuard · ${t.title}`;
  for (const n of document.querySelectorAll<HTMLElement>("[data-t]")) {
    const s = t[n.dataset.t as keyof typeof ru];
    if (typeof s === "string") n.textContent = s;
  }
  for (const [i, b] of slots.entries()) {
    by(i ? "supName" : "catName").textContent = demo
      ? ["catalog.csv", "supplier.csv"][i]
      : (files[i]?.name ?? t.pick);
    b.title = t.hint;
  }
  by("ru").setAttribute("aria-pressed", String(t === ru));
  by("en").setAttribute("aria-pressed", String(t === en));
  by("subtitle").textContent = demo ? t.sample : t.own;
  by("reset").hidden = demo;
  by("download").disabled = !report;
  by("msg").hidden = !state;
  by("msg").textContent = state ? `${t[state]} ${detail}` : "";
  by("msg").className = state === "bad" || state === "size" ? "bad" : "";
  query.placeholder = t.query;
  query.setAttribute("aria-label", t.query);
  query.disabled = !report;
  by("help").setAttribute("aria-label", t.help);
  by("close").setAttribute("aria-label", t.close);
  by("prev").setAttribute("aria-label", t.back);
  by("next").setAttribute("aria-label", t.next);
  by("filters").replaceChildren();
  by("track").replaceChildren();
  if (report)
    for (const key of ["ALL", ...statuses] as Filter[]) {
      const count = key === "ALL" ? report.rows.length : report.counts[key];
      if (!count) continue;
      const b = el("button", t[key], key);
      b.append(el("span", String(count)));
      b.setAttribute("aria-pressed", String(filter === key));
      b.onclick = () => {
        filter = key;
        page = 0;
        render();
        by("filters").querySelector<HTMLButtonElement>(`.${key}`)?.focus();
      };
      by("filters").append(b);
      if (key !== "ALL") {
        const stripe = el("div", "", key);
        stripe.style.flexGrow = String(count);
        by("track").append(stripe);
      }
    }
  table();
}
function money(n: number | null) {
  if (n === null) return "—";
  return (
    new Intl.NumberFormat(t === ru ? "ru-RU" : "en-US", {
      minimumFractionDigits: n % 100 ? 2 : 0,
      maximumFractionDigits: 2,
    }).format(n / 100) + (demo ? " ₽" : "")
  );
}
function addRow(d: Decision) {
  const row = el("tr", "", "item");
  const title = el("td", "", "name"),
    btn = el("button", d.name || "—");
  btn.append(el("small", [d.sku || "—", d.unit, `${t.row} ${d.line}`].filter(Boolean).join(" · ")));
  btn.setAttribute("aria-expanded", "false");
  title.append(btn);
  row.append(title);
  const delta =
    d.previous !== null && d.proposed !== null && !["name", "unit", "invalid"].includes(d.reason)
      ? d.proposed - d.previous
      : null;
  const data = [
    money(d.previous),
    money(d.proposed),
    delta ? (delta > 0 ? "+" : "") + money(delta) : "—",
  ];
  data.forEach((s, i) => {
    const td = el("td", s, "amount");
    td.dataset.label = [t.old, t.newPrice, t.diff][i];
    row.append(td);
  });
  const decision = el("td", "", "decision");
  const pill = el("span", t[d.status], `badge ${d.status}`);
  pill.prepend(icon(d.status));
  decision.append(pill, el("small", t[d.reason]));
  const arrow = el("td", "", "arrow");
  arrow.append(icon("more"));
  row.append(decision, arrow);
  const more = el("tr", "", "extra"),
    block = el("td");
  block.colSpan = 6;
  block.append(el("strong", t.why[d.reason]));
  const ref =
    d.catalogLine === null
      ? ""
      : `${t.catalog} · ${t.row} ${d.catalogLine} — ${d.oldName} (${d.oldUnit})`;
  block.append(el("p", ref), el("p", `${t.supplier} · ${t.row} ${d.line} — ${d.name} (${d.unit})`));
  more.append(block);
  more.hidden = true;
  row.onclick = () => {
    more.hidden = !more.hidden;
    btn.setAttribute("aria-expanded", String(!more.hidden));
    row.classList.toggle("open", !more.hidden);
  };
  by("rows").append(row, more);
}
function table() {
  const search = query.value.trim().toLowerCase();
  const items = (report?.rows ?? []).filter(
    (r) =>
      (filter === "ALL" || r.status === filter) &&
      [r.name, r.sku].some((v) => v.toLowerCase().includes(search)),
  );
  const start = page * chunk;
  by("rows").replaceChildren();
  for (const d of items.slice(start, start + chunk)) addRow(d);
  by("empty").hidden = !!items.length || !report;
  by("empty").textContent = t.no;
  by("counter").textContent = items.length
    ? `${t.counter} ${start + 1}–${Math.min(start + chunk, items.length)} ${t.of} ${items.length}`
    : "";
  by("prev").hidden = page === 0;
  by("next").hidden = start + chunk >= items.length;
}
render();
