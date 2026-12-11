import { test, expect } from "@playwright/test";

// Согласие на cookie должно быть настоящим: без него счётчик Метрики не грузится
// вовсе (раньше тег стоял в index.html и работал до любого выбора).
test.describe("Яндекс.Метрика и согласие", () => {
  const trackYandex = (page) => {
    const hits = [];
    page.on("request", (req) => {
      if (req.url().includes("mc.yandex.ru")) hits.push(req.url());
    });
    return hits;
  };

  test("без согласия счётчик не загружается", async ({ page }) => {
    const hits = trackYandex(page);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("button", { name: "Согласен" })).toBeVisible();
    await page.waitForTimeout(2000);

    expect(hits).toEqual([]);
    expect(await page.evaluate(() => typeof window.__metrikaInit)).toBe("undefined");
  });

  test("после «Согласен» счётчик стартует", async ({ page }) => {
    const hits = trackYandex(page);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Согласен" }).click();

    await expect.poll(() => hits.length, { timeout: 20000 }).toBeGreaterThan(0);
  });

  test("после «Отклонить» счётчик не грузится даже при перезагрузке", async ({ page, context }) => {
    const hits = trackYandex(page);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Отклонить" }).click();
    await page.waitForTimeout(1500);

    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1500);

    expect((await context.cookies()).find((c) => c.name === "cookie")?.value).toBe("N");
    expect(hits).toEqual([]);
    expect(await page.evaluate(() => typeof window.__metrikaInit)).toBe("undefined");
  });
});
