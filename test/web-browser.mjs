// Start with a fresh site page. The offline smoke suite covers the shared comparison UI.
export const visit = async (page) => {
  const check = (v, msg) => {
    if (!v) throw new Error(msg);
  };
  const el = (s) => page.locator(s);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ["en", "ru"]) {
      await el(`#${lang}`).click();
      check(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `Overflow ${width}${lang}`,
      );
      check((await el("h1").innerText()).includes(lang === "en" ? "prices" : "цены"), `Heading ${lang}`);
      check(
        (await el("#start").innerText()).includes(lang === "en" ? "Try demo" : "Открыть демо"),
        `Action ${lang}`,
      );
    }
  }
  await el("#start").press("Enter");
  await el("#review").waitFor();
  check(page.url().endsWith("#review"), "Review link");
  check((await el("#rows .item").count()) === 5, "Demo");
  check(
    (await el("#feedbackLink").getAttribute("href")) ===
      "https://github.com/dairsadru/priceguard/issues/new",
    "Feedback",
  );
  const pending = page.waitForEvent("download", { timeout: 5000 });
  await el("#offlineCopy").click();
  const file = await pending;
  check(file.suggestedFilename() === "PriceGuard.html" && !(await file.failure()), "Download");
  return "Two languages, five widths, review, feedback and offline download passed";
};
