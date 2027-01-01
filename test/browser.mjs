// Run with a Playwright Page already displaying the standalone HTML.
export const smoke = async (page) => {
  const ensure = (pass, msg) => {
    if (!pass) throw new Error(msg);
  };
  const ui = (selector) => page.locator(selector);
  const count = () => ui("#rows .item").count();
  const errors = [],
    contacts = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("request", (req) => {
    if (
      req.resourceType() !== "document" &&
      !req.url().startsWith("blob:") &&
      !req.url().startsWith("data:")
    )
      contacts.push(req.resourceType());
  });
  await page.reload();
  const widths = [];
  for (const w of [320, 768, 1024, 1440]) {
    await page.setViewportSize({ width: w, height: 850 });
    ensure(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `layout ${w}`);
    ensure(
      (await page.getByRole("button", { name: "Как это работает" }).count()) === 1,
      `accessible help ${w}`,
    );
    widths.push(w);
  }
  ensure((await count()) === 5, "sample size");
  await ui("#en").click();
  ensure((await ui("#rows").innerText()).includes("Adhesive"), "English labels");
  await ui("#help").focus();
  await page.keyboard.press("Enter");
  ensure(await ui("dialog").isVisible(), "help");
  await page.keyboard.press("Escape");
  ensure(!(await ui("dialog").isVisible()), "escape");
  await ui("#ru").click();
  await ui("#filters .REVIEW").click();
  ensure((await count()) === 3, "review count");
  await ui("#rows button").first().press("Enter");
  ensure(await ui(".extra").first().isVisible(), "details");
  await ui("#query").fill("pr-10");
  ensure((await count()) === 2, "duplicates");
  await ui("#query").fill("XYZ");
  ensure(await ui("#empty").isVisible(), "empty");
  await ui("#query").fill("");
  const got = page.waitForEvent("download");
  await ui("#download").click();
  const report = await got;
  ensure(report.suggestedFilename() === "priceguard.json" && !(await report.failure()), "download");
  const inject = async (i, text) =>
    page.evaluate(
      ({ i, text }) => {
        const f = document.querySelector(`#file${i}`);
        const d = new DataTransfer();
        d.items.add(new File([text], "local.csv", { type: "text/csv" }));
        f.files = d.files;
        f.dispatchEvent(new Event("change"));
      },
      { i, text },
    );
  await inject(0, "sku,name,unit,price,source\nA,Example,pc,50,manual");
  ensure((await count()) === 0 && (await ui("#download").isDisabled()), "no mixed data");
  await inject(1, `sku,name,unit,price\nA,${"B".repeat(513)},pc,10`);
  await ui("#msg.bad").waitFor({ timeout: 3000 });
  ensure(await ui("#download").isDisabled(), "failed upload");
  await inject(1, "sku,name,unit,price\nA,Example,pc,20\nB,<img src=x>,pc,1\nC,Example,pc,0");
  await ui("#filters .ERROR").waitFor({ timeout: 3000 });
  ensure((await count()) === 3 && (await ui("#rows img").count()) === 0, "input as text");
  ensure((await ui("#rows").innerText()).includes("<img src=x>"), "escaped");
  await inject(
    1,
    `sku,name,unit,price\n${Array.from({ length: 85 }, (_, i) => `n${i},Item,pc,10`).join("\n")}`,
  );
  await ui("#next").waitFor({ timeout: 3000 });
  await ui("#next").click();
  ensure((await ui("#counter").innerText()).includes("41–80"), "pagination");
  await ui("#prev").click();
  await ui("#reset").click();
  ensure((await count()) === 5 && (await ui("#reset").isHidden()), "reset");
  await ui("#legal").click();
  ensure((await ui("#contents").innerText()).includes("dairsadru"), "license");
  await ui("#close").click();
  ensure(!errors.length && !contacts.length, `errors or contacts ${errors} ${contacts}`);
  return { widths, interactions: "passed", errors, contacts };
};
export const mobileEnglish = async (page) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.locator("#en").click();
  const accessible = await page.getByRole("button", { name: "How it works" }).count();
  const label = await page.locator("#rows .item").first().innerText();
  if (!accessible || !label.includes("Adhesive"))
    throw Error(
      `Missing accessible help or English product label: ${accessible} / ${label.slice(0, 28)}`,
    );
  return "English & help OK";
};
