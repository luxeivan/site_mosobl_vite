import { test, expect } from "@playwright/test";

// Ошибка загрузки из CMS раньше выглядела как «пустая страница» или вечный
// спиннер: `catch` писал в консоль, а в интерфейсе ничего не менялось.
// Теперь любая такая страница показывает текст и кнопку «Повторить» —
// это и проверяем, обрывая запросы к Strapi.
const CMS = /mosoblenergo\.ru\/back/;

test.describe("состояния загрузки", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "cookie", value: "Y", url: baseURL }]);
  });

  for (const route of [
    "/investors",
    "/filials",
    "/news2",
    "/informationDisclosures",
    "/informationDisclosures/companyratings",
    "/regulatoryLegalActs",
  ]) {
    test(`${route}: при недоступной CMS — ошибка и «Повторить»`, async ({
      page,
    }) => {
      await page.route(CMS, (r) => r.abort());
      await page.goto(route, { waitUntil: "domcontentloaded" });

      const alert = page.getByRole("alert");
      await expect(alert).toBeVisible({ timeout: 20000 });
      await expect(alert).toContainText("Не удалось загрузить");
      await expect(
        alert.getByRole("button", { name: "Повторить" }),
      ).toBeVisible();
    });
  }

  test("/investors: «Повторить» перезапрашивает данные", async ({ page }) => {
    await page.route(CMS, (r) => r.abort());
    await page.goto("/investors", { waitUntil: "domcontentloaded" });

    const alert = page.getByRole("alert");
    await expect(alert).toBeVisible({ timeout: 20000 });

    await page.unroute(CMS);
    await alert.getByRole("button", { name: "Повторить" }).click();

    await expect(page.getByRole("alert")).toHaveCount(0, { timeout: 20000 });
    await expect(
      page.locator(".investorSections__item").first(),
    ).toBeVisible({ timeout: 20000 });
  });
});
