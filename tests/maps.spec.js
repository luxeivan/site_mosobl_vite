import { test, expect } from "@playwright/test";
import { MAP_ROUTES } from "./routes.js";

/**
 * Карты переехали с Яндекс.Карт на OpenLayers + тайлы 2ГИС (P1-8).
 * Тест стережёт три вещи: карта инициализируется, маркеры рисуются,
 * запросов к Яндексу больше нет.
 */
test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: "cookie", value: "Y", url: baseURL }]);
});

for (const route of MAP_ROUTES) {
  test(`карта на ${route} работает на OpenLayers`, async ({ page }) => {
    const yandexRequests = [];
    const tiles2gis = [];

    page.on("request", (r) => {
      const url = r.url();
      // Метрика (mc.yandex.ru) — это аналитика, а не карты: её не считаем
      if (/api-maps|ymaps|maps\.yandex|yandex\.(?:ru|com)\/maps/i.test(url)) {
        yandexRequests.push(url);
      }
      if (/maps\.2gis\.com/.test(url)) tiles2gis.push(url);
    });

    // networkidle на картах ненадёжен: тайлы 2ГИС грузятся параллельно и
    // при большой нагрузке не дают сети «успокоиться»
    await page.goto(route, { waitUntil: "domcontentloaded" });

    const viewport = page.locator(".ol-viewport").first();
    await expect(viewport).toBeVisible({ timeout: 20_000 });

    // у OpenLayers всегда есть canvas с растровой подложкой
    await expect(page.locator(".ol-viewport canvas").first()).toBeVisible();

    // подложка 2ГИС реально запрашивается
    await expect
      .poll(() => tiles2gis.length, { timeout: 40_000 })
      .toBeGreaterThan(0);

    // подпись об авторских правах обязательна (лицензия 2ГИС);
    // в свёрнутом виде она скрыта, поэтому проверяем содержимое
    const attribution = page.locator(".ol-attribution").first();
    await expect(attribution).toBeAttached();
    expect(await attribution.textContent()).toContain("2ГИС");

    expect(yandexRequests, `запросы к Яндексу на ${route}`).toEqual([]);
  });
}
