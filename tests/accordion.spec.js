import { test, expect } from "@playwright/test";

// Аккордеоны: заголовок — настоящая кнопка, состояние — в React.
// Проверяем контракт компонента Accordion на странице с типовыми блоками.
test.describe("аккордеон", () => {
  test("заголовок — кнопка с aria-expanded, мышь и клавиатура раскрывают блок", async ({ page }) => {
    await page.goto("/customerService", { waitUntil: "domcontentloaded" });

    const head = page.locator("button.accordion-row__up").first();
    await expect(head).toBeVisible();
    await expect(head).toHaveAttribute("aria-expanded", "false");

    const dropId = await head.getAttribute("aria-controls");
    expect(dropId).toBeTruthy();
    const drop = page.locator(`#${dropId}`);

    // мышь
    await head.click();
    await expect(head).toHaveAttribute("aria-expanded", "true");
    expect(await drop.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThan(20);

    // Enter
    await head.focus();
    await page.keyboard.press("Enter");
    await expect(head).toHaveAttribute("aria-expanded", "false");

    // Space (на кнопке прокручивает страницу, если не preventDefault — проверяем сам факт раскрытия)
    await page.keyboard.press("Space");
    await expect(head).toHaveAttribute("aria-expanded", "true");
  });

  test("стрелка есть у всех заголовков", async ({ page }) => {
    await page.goto("/chargingStations", { waitUntil: "domcontentloaded" });
    const heads = page.locator("button.accordion-row__up");
    // список городов приходит из API — ждём, пока отрисуется
    await expect(heads.first()).toBeVisible({ timeout: 40000 });
    const count = await heads.count();
    expect(count).toBeGreaterThan(0);
    await expect(page.locator("button.accordion-row__up .accordion-row__wrap-arrow svg")).toHaveCount(count);
  });
});
