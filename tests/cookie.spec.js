import { test, expect } from "@playwright/test";

// Плашка согласия на cookie: согласие не должно быть «единственной кнопкой».
// Без куки — оба варианта видны и обе кнопки работают; выбор запоминается.
test.describe("плашка cookie", () => {
  const banner = (page) =>
    page.locator('[role="region"][aria-label*="cookie"]');

  test("есть и согласие, и отказ; отказ запоминается", async ({ page, context }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(banner(page)).toBeVisible();
    await expect(page.getByRole("button", { name: "Согласен" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Отклонить" })).toBeVisible();

    await page.getByRole("button", { name: "Отклонить" }).click();
    await expect(banner(page)).toHaveCount(0);

    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === "cookie")?.value).toBe("N");

    // решение не спрашивается повторно
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(banner(page)).toHaveCount(0);
  });

  test("согласие прячет плашку", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Согласен" }).click();
    await expect(banner(page)).toHaveCount(0);
  });
});
