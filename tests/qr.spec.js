import { test, expect } from "@playwright/test";

// QR-коды рисует antd QRCode (svg), а не картинки из src/img.
// На узких экранах код бесполезен (его считывают тем же устройством),
// поэтому остаются ссылки, а сам код скрыт.
test.describe("QR-коды", () => {
  const qr = (page) => page.locator('[role="img"][aria-label*="QR-код"]');

  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "cookie", value: "Y", url: baseURL }]);
  });

  test("/plannedOutages — два кода (Telegram и MAX)", async ({ page }) => {
    await page.goto("/plannedOutages", { waitUntil: "domcontentloaded" });
    await expect(qr(page)).toHaveCount(2, { timeout: 40000 });
    await expect(page.locator('[aria-label*="Telegram"]').filter({ has: page.locator("svg") })).toHaveCount(1);
    await expect(page.locator('[aria-label*="MAX"]').filter({ has: page.locator("svg") })).toHaveCount(1);
    // старых картинок-кодов не осталось
    await expect(page.locator('img[src*="QR"], img[src*="qr"]')).toHaveCount(0);
  });

  test("/chargingStations — код приложения PUNKT E", async ({ page }) => {
    await page.goto("/chargingStations", { waitUntil: "domcontentloaded" });
    await expect(qr(page).first()).toBeVisible({ timeout: 40000 });
    await expect(page.locator("img[src*='qr']")).toHaveCount(0);
  });

  test("/mycareer — код ведёт на hh.ru, а не на «Работа России»", async ({ page }) => {
    await page.goto("/mycareer", { waitUntil: "domcontentloaded" });
    await expect(qr(page).first()).toBeVisible({ timeout: 40000 });
    await expect(page.locator('[role="img"][aria-label*="hh.ru"]')).toHaveCount(1);
  });

  test("на телефоне коды скрыты, ссылки остаются", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/plannedOutages", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("link", { name: "Перейти в Telegram" })).toBeVisible({ timeout: 40000 });
    await expect(qr(page).first()).toBeHidden();
  });
});
