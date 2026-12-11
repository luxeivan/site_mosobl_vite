import { test, expect } from "@playwright/test";

// Форма обратной связи. Пока заказчик не дал адрес приёма (VITE_FEEDBACK_URL),
// форма обязана работать как раньше: собрать письмо и открыть почтовую
// программу. Проверяем именно этот, «по умолчанию включённый» режим.
test.describe("форма обратной связи", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "cookie", value: "Y", url: baseURL }]);
  });

  test("открывается по ?feedback=1 и собирает письмо", async ({ page }) => {
    test.slow();
    await page.goto("/contact?feedback=1", { waitUntil: "domcontentloaded" });

    const dialog = page.getByRole("dialog", { name: /Форма обращения/i });
    await expect(dialog).toBeVisible({ timeout: 15000 });
    await expect(
      dialog.getByText("Сформировать текст обращения для почтового сервиса"),
    ).toBeVisible();

    await dialog.getByLabel("Тема обращения").selectOption("4");

    // у формы есть обязательные поля — заполняем их, иначе браузер не даст отправить
    const required = dialog.locator("input[required]:visible, textarea[required]:visible");
    for (let i = 0; i < (await required.count()); i += 1) {
      await required.nth(i).fill("Тестовая проверка формы");
    }
    await dialog.getByRole("button", { name: "Отправить" }).click();

    // Без адреса приёма показываем готовый текст письма и даём ссылку:
    // раньше страница здесь сама уходила в mailto: и форма терялась
    const preview = page.getByRole("dialog", { name: "Текст письма для отправки" });
    await expect(preview).toBeVisible();
    await expect(preview).toContainText("mail@mosoblenergo.ru");
    await expect(preview.getByRole("link", { name: "Открыть в почтовой программе" })).toHaveAttribute(
      "href",
      /^mailto:mail@mosoblenergo\.ru\?subject=/,
    );
  });
});
