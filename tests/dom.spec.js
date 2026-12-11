import { test, expect } from "@playwright/test";
import { PAGE_ROUTES } from "./routes.js";

// id в документе должны быть уникальны: раньше почти каждая страница ставила
// свой `<div id="content">` вдобавок к `<main id="content">` из App.jsx —
// 47 дубликатов, из-за которых ссылка «Перейти к содержимому» и любые якоря
// вели в первый попавшийся элемент.
test.describe("разметка документа", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "cookie", value: "Y", url: baseURL }]);
  });

  test("на всех страницах нет повторяющихся id и ровно один main#content", async ({ page }) => {
    test.slow();
    const problems = [];

    for (const route of PAGE_ROUTES) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await page.waitForLoadState("networkidle").catch(() => {});

      const result = await page.evaluate(() => {
        const seen = new Map();
        const dup = new Set();
        for (const el of document.querySelectorAll("[id]")) {
          if (seen.has(el.id)) dup.add(el.id);
          seen.set(el.id, true);
        }
        return { dup: [...dup], main: document.querySelectorAll("main#content").length };
      });

      if (result.dup.length) problems.push(`${route}: дубликаты id ${result.dup.join(", ")}`);
      if (result.main !== 1) problems.push(`${route}: main#content найден ${result.main} раз`);
    }

    expect(problems).toEqual([]);
  });
});
