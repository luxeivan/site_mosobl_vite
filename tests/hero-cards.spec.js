import { test, expect } from "@playwright/test";

/**
 * Четыре карточки на первом экране главной: два сервиса и два предупреждения.
 * Информация должна быть видна при открытии сайта (требование заказчика),
 * полный текст — в модальном окне по «Подробнее».
 */
test.describe("главная: карточки первого экрана", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "cookie", value: "Y", url: baseURL }]);
  });

  test("четыре карточки, у каждой заголовок и «Подробнее»", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const hero = page.locator(".first-screen");
    for (const title of [
      "Дополнительные услуги",
      "Внеплановые отключения",
      "Осторожно, мошенники",
      "Письма из США и ЕС не принимаются",
    ]) {
      await expect(hero.getByText(title, { exact: true })).toBeVisible();
    }

    await expect(hero.getByRole("button", { name: "Подробнее" })).toHaveCount(4);

    // бегущей строки на главной больше нет
    await expect(page.locator(".marquee-line")).toHaveCount(0);
  });

  test("«Подробнее» открывает модалку с полным текстом и ссылкой", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const hero = page.locator(".first-screen");

    await hero
      .locator("li")
      .first()
      .getByRole("button", { name: "Подробнее" })
      .click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Дополнительные услуги" })).toBeVisible();
    await expect(dialog.getByText(/ВсеСети/).first()).toBeVisible();

    const cta = dialog.getByRole("link", { name: "Перейти на «ВсеСети»" });
    await expect(cta).toHaveAttribute("target", "_blank");
    await expect(cta).toHaveAttribute("rel", /noopener/);

    // закрывается с клавиатуры
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("предупреждение о мошенниках ведёт на контакты", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const fraudCard = page
      .locator(".first-screen li")
      .filter({ hasText: "Осторожно, мошенники" });
    await fraudCard.getByRole("button", { name: "Подробнее" }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText(/НИКОГДА не запрашивают персональные данные/)).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Контакты и реквизиты" })).toHaveAttribute(
      "href",
      "/contact",
    );
  });
});
