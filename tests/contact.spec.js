import { test, expect } from "@playwright/test";

// Страница контактов: разделы со своими якорями, рабочие tel:/mailto:,
// копирование адреса филиала и CTA, открывающий форму обращения.
test.describe("страница контактов", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "cookie", value: "Y", url: baseURL }]);
  });

  test("разделы и заголовки", async ({ page }) => {
    await page.goto("/contact", { waitUntil: "domcontentloaded" });

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(/Контакты/i);

    const sections = ["contact-ways", "contact-addresses", "contact-filials"];
    for (const id of sections) {
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
      // у каждой секции свой заголовок второго уровня
      await expect(page.locator(`#${id} h2`)).not.toHaveCount(0);
    }
  });

  test("телефоны и почта — рабочие ссылки", async ({ page }) => {
    await page.goto("/contact", { waitUntil: "domcontentloaded" });
    const ways = page.locator("#contact-ways");

    await expect(ways.locator("a[href^='tel:']")).toHaveCount(2);
    await expect(ways.locator("a[href^='mailto:']")).toHaveCount(2);
    await expect(ways.locator("a[href='tel:+74959950099']")).toHaveText(
      "8 (495) 99-500-99",
    );
    await expect(ways.locator("a[href='mailto:mail@mosoblenergo.ru']")).toHaveText(
      "mail@mosoblenergo.ru",
    );
  });

  test("адреса: маршрут открывается в новой вкладке", async ({ page }) => {
    await page.goto("/contact", { waitUntil: "domcontentloaded" });
    const routes = page.locator("#contact-addresses a:has-text('Построить маршрут')");
    await expect(routes).toHaveCount(2);
    for (let i = 0; i < 2; i += 1) {
      await expect(routes.nth(i)).toHaveAttribute("target", "_blank");
      await expect(routes.nth(i)).toHaveAttribute("rel", /noopener/);
    }
  });

  test("почта филиалов: список из CMS и копирование адреса", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/contact", { waitUntil: "domcontentloaded" });

    const items = page.locator("#contact-filials ul li");
    await expect(items.first()).toBeVisible({ timeout: 20000 });
    expect(await items.count()).toBeGreaterThan(5);

    // текст ссылки и её href — один и тот же адрес
    const firstMail = items.first().locator("a[href^='mailto:']");
    const mail = (await firstMail.textContent()).trim();
    await expect(firstMail).toHaveAttribute("href", `mailto:${mail}`);

    const copy = items.first().getByRole("button");
    await copy.click();
    await expect(copy).toHaveAttribute("aria-label", /скопирован/i);
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toBe(mail);
  });

  test("модалка «Реквизиты»: группы, копирование, закрытие по Esc", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/contact", { waitUntil: "domcontentloaded" });

    await page.getByRole("button", { name: "Реквизиты компании" }).click();
    const dialog = page.getByRole("dialog", { name: "Реквизиты компании" });
    await expect(dialog).toBeVisible();

    // три группы: основные, банковские, для техприсоединения
    await expect(dialog.getByRole("heading", { level: 3 })).toHaveCount(3);

    // ИНН — значение и его копирование
    const inn = dialog.locator("dl > div", { hasText: "ИНН" }).first();
    await expect(inn.locator("dd")).toContainText("5032137342");
    await inn.getByRole("button").click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "5032137342",
    );

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("старый адрес /requisites ведёт на /contact", async ({ page }) => {
    await page.goto("/requisites", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.locator("h1")).toHaveText("Контакты и реквизиты");
  });

  test("CTA открывает форму обращения", async ({ page }) => {
    await page.goto("/contact", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Напишите нам" }).click();
    await expect(
      page.getByRole("dialog", { name: /Форма обращения/i }),
    ).toBeVisible();
  });

  test("390px: одна колонка и нет горизонтального скролла", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/contact", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#contact-ways")).toBeVisible();

    const layout = await page.evaluate(() => {
      const cards = document.querySelector("#contact-ways ul");
      const boxes = [...cards.children].map((el) =>
        Math.round(el.getBoundingClientRect().left),
      );
      return {
        scrollX:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
        columns: new Set(boxes).size,
      };
    });
    expect(layout.scrollX).toBe(0);
    expect(layout.columns, "карточки в одну колонку").toBe(1);
  });
});
