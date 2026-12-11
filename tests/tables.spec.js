import { test, expect } from "@playwright/test";

// «Сырые» таблицы: в ячейках нет инлайн-стилей (раньше каждый <th> повторял
// восемь свойств вручную), мощность и статус ЭЗС кодируются точкой того же
// цвета, что и станция на карте.
test.describe("таблицы", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "cookie", value: "Y", url: baseURL }]);
  });

  test("/plannedOutages: заголовки в thead, без инлайн-стилей", async ({ page }) => {
    await page.goto("/plannedOutages", { waitUntil: "domcontentloaded" });
    const table = page.locator(".table-container table");
    // таблица есть только когда во внешнем сервисе действительно есть отключения
    const empty = page.getByText("На данный момент отключений нет");
    await expect(table.or(empty).first()).toBeVisible({ timeout: 40000 });
    if (!(await table.count())) {
      test.skip(true, "аварийных отключений сейчас нет — таблица не отрисовывается");
    }

    const th = page.locator(".table-container thead th");
    expect(await th.count()).toBeGreaterThan(0);
    // scope="col" на всех заголовках
    const scopes = await th.evaluateAll((els) => els.map((el) => el.getAttribute("scope")));
    expect(new Set(scopes)).toEqual(new Set(["col"]));
    // стили уехали в CSS-модуль
    await expect(page.locator(".table-container th[style], .table-container td[style]")).toHaveCount(0);
  });

  test("/chargingStations: таблица городов с точками мощности", async ({ page }) => {
    await page.goto("/chargingStations", { waitUntil: "domcontentloaded" });
    const head = page.locator("button.accordion-row__up").first();
    await expect(head).toBeVisible({ timeout: 40000 });
    await head.click();

    // заголовки — в thead (раньше <th> лежали внутри <tbody>)
    await expect(page.locator(".wrap-table thead th").first()).toBeVisible();

    // мощность нарисована точкой из палитры карты, а не заливкой ячейки
    const colors = await page
      .locator(".wrap-table tbody tr td span[class*='dot']")
      .evaluateAll((els) => [...new Set(els.map((el) => getComputedStyle(el).backgroundColor))]);
    expect(colors.length).toBeGreaterThan(0);
    for (const color of colors) {
      expect(["rgb(86, 218, 64)", "rgb(0, 97, 170)", "rgb(218, 132, 64)", "rgb(218, 64, 75)", "rgb(136, 136, 136)"])
        .toContain(color);
    }
  });
});
