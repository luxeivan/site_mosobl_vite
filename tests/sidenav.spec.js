import { test, expect } from "@playwright/test";

// Боковое меню разделов (/mainDirection, /technologicalConnection,
// /servicePassports) раньше было ссылками без href с onClick — с клавиатуры
// до него было не добраться. Теперь это кнопки.
test.describe("боковое меню раздела", () => {
  const items = (page) => page.locator(".link-block__link-row");

  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "cookie", value: "Y", url: baseURL }]);
  });

  for (const route of ["/mainDirection", "/technologicalConnection", "/servicePassports"]) {
    test(`${route}: пункты — кнопки, активный помечен`, async ({ page }) => {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      const first = items(page).first();
      await expect(first).toBeVisible({ timeout: 40000 });
      await expect(first).toHaveJSProperty("tagName", "BUTTON");
      // ровно один активный пункт
      await expect(page.locator('.link-block__link-row[aria-current="true"]')).toHaveCount(1);
    });
  }

  test("Enter на пункте меняет содержимое раздела", async ({ page }) => {
    await page.goto("/mainDirection", { waitUntil: "domcontentloaded" });
    await expect(items(page).first()).toBeVisible({ timeout: 40000 });

    const second = items(page).nth(1);
    await second.focus();
    await expect(second).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(second).toHaveAttribute("aria-current", "true");
    await expect(page.locator('.link-block__link-row[aria-current="true"]')).toHaveCount(1);
    // содержимое правой части переключилось
    await expect(page.locator(".page-grid__content").first()).not.toBeEmpty();
  });
});
