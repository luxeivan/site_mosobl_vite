import { test, expect } from "@playwright/test";
import { PAGE_ROUTES, KNOWN_CONSOLE_ERRORS } from "./routes.js";

/**
 * Смоук: каждая статическая страница должна отрисоваться, отдать контент
 * и не выбросить необработанную ошибку.
 */
test.beforeEach(async ({ context, baseURL }) => {
  // без этой куки вылезает плашка про cookies и перекрывает часть интерфейса
  await context.addCookies([{ name: "cookie", value: "Y", url: baseURL }]);
});

for (const route of PAGE_ROUTES) {
  test(`страница ${route} отдаёт контент`, async ({ page }) => {
    const pageErrors = [];
    const consoleErrors = [];

    page.on("pageerror", (e) => pageErrors.push(e.message));
    page.on("console", (m) => {
      if (m.type() !== "error") return;
      const text = m.text();
      if (KNOWN_CONSOLE_ERRORS.some((re) => re.test(text))) return;
      consoleErrors.push(text);
    });

    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.status(), `HTTP-статус ${route}`).toBeLessThan(400);

    // контент отрисовался (SPA: ждём, пока React вставит текст)
    await expect
      .poll(async () => (await page.locator("body").innerText()).trim().length, {
        timeout: 20_000,
        message: `пустая страница ${route}`,
      })
      .toBeGreaterThan(500);

    // ссылки в шапке/подвале — признак того, что общий layout собрался
    expect(await page.locator("a[href]").count()).toBeGreaterThan(30);

    expect(pageErrors, `ошибки JS на ${route}`).toEqual([]);
    expect(consoleErrors, `ошибки в консоли на ${route}`).toEqual([]);
  });
}

test("несуществующий адрес отдаёт страницу 404", async ({ page }) => {
  await page.goto("/etoj-stranicy-net", { waitUntil: "networkidle" });
  await expect(
    page.getByRole("heading", { level: 1, name: "Страница не найдена" }),
  ).toBeVisible();
});
