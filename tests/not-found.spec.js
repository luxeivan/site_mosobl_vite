import { test, expect } from "@playwright/test";
import { PAGE_ROUTES } from "./routes.js";

// Страница 404: один h1, noindex, рабочая навигация дальше.
test.describe("страница 404", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "cookie", value: "Y", url: baseURL }]);
  });

  test("неизвестный адрес: заголовок, noindex, canonical на главную", async ({
    page,
  }) => {
    await page.goto("/takoy-stranicy-net", { waitUntil: "domcontentloaded" });

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("Страница не найдена");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /^https:\/\/mosoblenergo\.ru\/?$/,
    );
    await expect(page).toHaveTitle(/Страница не найдена/);
  });

  test("ссылки 404 ведут на существующие разделы", async ({ page }) => {
    await page.goto("/takoy-stranicy-net", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toBeVisible();

    const hrefs = await page.evaluate(() =>
      [...document.querySelectorAll("a[href^='/']")].map((a) =>
        a.getAttribute("href"),
      ),
    );
    expect(hrefs.length).toBeGreaterThan(5);

    // каждый адрес со страницы 404 должен быть в списке реальных маршрутов
    const known = new Set(PAGE_ROUTES);
    for (const href of hrefs) {
      const path = href.split("?")[0].replace(/\/+$/, "") || "/";
      expect(known.has(path), `нет маршрута для ${href}`).toBe(true);
    }
  });

  test("декоративная цифра скрыта от скринридера", async ({ page }) => {
    await page.goto("/takoy-stranicy-net", { waitUntil: "domcontentloaded" });
    const code = page.locator('[class*="code"]').first();
    await expect(code).toHaveAttribute("aria-hidden", "true");
    // глобальный сброс задаёт span 14px — проверяем, что цифра крупная
    const fontSize = await code.evaluate((el) =>
      parseFloat(getComputedStyle(el).fontSize),
    );
    expect(fontSize).toBeGreaterThan(60);
  });

  test("на 390px нет горизонтального скролла", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/takoy-stranicy-net", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toBeVisible();

    const layout = await page.evaluate(() => ({
      scrollX:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
      // шапка с белым текстом должна стоять на тёмной полосе
      heroBg: getComputedStyle(
        document.querySelector('[class*="_hero_"]'),
      ).backgroundColor,
    }));
    expect(layout.scrollX).toBe(0);
    expect(layout.heroBg).not.toBe("rgba(0, 0, 0, 0)");
  });
});
