import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Keep site navigation and hosting out of the self-contained file.
export function buildWeb(offline) {
  const fragment = (name) => readFileSync(`web/${name}`, "utf8").trim();
  let page = offline;
  const insert = (anchor, replacement) => {
    if (page.split(anchor).length !== 2) throw new Error(`Unexpected template for ${anchor}`);
    page = page.replace(anchor, () => replacement);
  };
  const intro = fragment("intro.html").replace("<!--art-->", () => fragment("sheets.svg"));
  insert("</style>", `\n${fragment("public.css")}\n</style>`);
  insert(
    "</head>",
    '<meta name="description" content="PriceGuard compares CSV and Excel price lists locally in your browser. Review duplicates and manual edits before importing. Сверка прайсов без отправки файлов.">\n</head>',
  );
  insert(
    '<span class="offline"><i data-icon="lock"></i><span data-t="offline"></span></span>',
    '<a class="notesLink" href="#feedback"><span lang="ru">Оставить отзыв</span><span lang="en">Feedback</span></a>',
  );
  insert('<div class="languages">', `${fragment("github.html")}<div class="languages">`);
  insert(
    '<main class="wrap">',
    `<main>${intro}\n<section class="wrap workspace" id="review" tabindex="-1">`,
  );
  insert('<h1 data-t="title"></h1>', '<h2 data-t="title"></h2>');
  // The host can append scripts to an HTML response. Keep the download byte-exact.
  insert(
    'href="./PriceGuard.html"',
    `href="data:application/octet-stream;base64,${Buffer.from(offline).toString("base64")}"`,
  );
  insert("</main>", `</section>\n${fragment("feedback.html")}\n</main>`);
  mkdirSync("site/public", { recursive: true });
  writeFileSync("site/public/index.html", page);
  writeFileSync("site/public/PriceGuard.html", offline);
}
