import { test, expect } from "@playwright/test";

/**
 * Чат-консультант (перенесён с портала цифровых услуг).
 *
 * Вебхук n8n подменяем маршрутом Playwright: тесты не должны ходить на боевой
 * адрес и зависеть от его ответов. Формат ответа — тот же, что отдаёт n8n:
 * подряд идущие JSON-объекты `{"type":"item","content":"…"}`, иногда обычный
 * текст (см. `createStreamParser` в chatStore.js).
 */
const WEBHOOK = "**/webhook/**";

const ANSWER = [
  '{"type":"item","content":"Здравствуйте! Заявка подаётся "}',
  '{"type":"item","content":"через **личный кабинет**."}',
].join("");

const openChat = async (page, path = "/about") => {
  await page.goto(path, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Открыть чат с консультантом" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  return dialog;
};

const ask = async (page, dialog, text) => {
  await dialog.getByLabel("Вопрос консультанту").fill(text);
  await dialog.getByRole("button", { name: "Отправить вопрос" }).click();
};

test.describe("чат-консультант", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "cookie", value: "Y", url: baseURL }]);
  });

  test("кнопка открывает окно с приветствием и частыми вопросами", async ({ page }) => {
    const dialog = await openChat(page);

    await expect(dialog.getByText(/Я консультант «Мособлэнерго»/)).toBeVisible();
    await expect(dialog.getByText("Частые вопросы")).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Как подключить дом к электрическим сетям?" }),
    ).toBeVisible();

    // окно закрывается с клавиатуры и кнопка возвращается
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Открыть чат с консультантом" }),
    ).toBeVisible();
  });

  test("вопрос уходит в вебхук, ответ печатается и размечается markdown", async ({
    page,
  }) => {
    let requestUrl = "";
    await page.route(WEBHOOK, async (route) => {
      requestUrl = route.request().url();
      await route.fulfill({ status: 200, contentType: "text/event-stream", body: ANSWER });
    });

    const dialog = await openChat(page);
    await ask(page, dialog, "Как подключиться к сетям?");

    await expect(dialog.getByText("Как подключиться к сетям?")).toBeVisible();
    // ответ дописывается по чанкам и рендерится как markdown
    await expect(dialog.locator("strong", { hasText: "личный кабинет" })).toBeVisible({
      timeout: 10000,
    });

    const url = new URL(requestUrl);
    expect(url.searchParams.get("message")).toBe("Как подключиться к сетям?");
    expect(url.searchParams.get("sessionId")).toBeTruthy();

    // ответ можно скопировать
    await expect(
      dialog.getByRole("button", { name: "Скопировать ответ" }).first(),
    ).toBeVisible();
  });

  test("чип частого вопроса отправляет вопрос одним нажатием", async ({ page }) => {
    await page.route(WEBHOOK, (route) =>
      route.fulfill({ status: 200, contentType: "text/event-stream", body: ANSWER }),
    );

    const dialog = await openChat(page);
    await dialog
      .getByRole("button", { name: "Где посмотреть плановые отключения?" })
      .click();

    await expect(
      dialog.getByText("Где посмотреть плановые отключения?", { exact: true }),
    ).toBeVisible();
    await expect(dialog.locator("strong", { hasText: "личный кабинет" })).toBeVisible({
      timeout: 10000,
    });
  });

  test("переписка переживает перезагрузку страницы", async ({ page }) => {
    await page.route(WEBHOOK, (route) =>
      route.fulfill({ status: 200, contentType: "text/event-stream", body: ANSWER }),
    );

    const dialog = await openChat(page);
    await ask(page, dialog, "Вопрос, который надо сохранить");
    await expect(dialog.locator("strong", { hasText: "личный кабинет" })).toBeVisible({
      timeout: 10000,
    });
    // запись в localStorage отложена на 400 мс после ответа
    await page.waitForTimeout(700);

    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Открыть чат с консультантом" }).click();

    const again = page.getByRole("dialog");
    await expect(again.getByText("Вопрос, который надо сохранить")).toBeVisible();
    await expect(again.locator("strong", { hasText: "личный кабинет" })).toBeVisible();
    // приветствие не дублируется — оно уже было первым сообщением
    await expect(again.getByText(/Я консультант «Мособлэнерго»/)).toHaveCount(1);
  });

  test("«Новый диалог» очищает историю", async ({ page }) => {
    await page.route(WEBHOOK, (route) =>
      route.fulfill({ status: 200, contentType: "text/event-stream", body: ANSWER }),
    );

    const dialog = await openChat(page);
    await ask(page, dialog, "Старый вопрос");
    await expect(dialog.locator("strong", { hasText: "личный кабинет" })).toBeVisible({
      timeout: 10000,
    });

    await dialog.getByRole("button", { name: "Новый диалог" }).click();
    await page.getByRole("button", { name: "Начать заново" }).click();

    await expect(dialog.getByText("Старый вопрос")).toHaveCount(0);
    await expect(dialog.getByText(/Я консультант «Мособлэнерго»/)).toBeVisible();
    await expect(dialog.getByText("Частые вопросы")).toBeVisible();
  });

  test("ошибка вебхука показывается и повторяется кнопкой", async ({ page }) => {
    let fail = true;
    await page.route(WEBHOOK, (route) =>
      fail
        ? route.fulfill({ status: 500, body: "n8n is down" })
        : route.fulfill({ status: 200, contentType: "text/event-stream", body: ANSWER }),
    );

    const dialog = await openChat(page);
    await ask(page, dialog, "Вопрос при недоступном вебхуке");

    await expect(dialog.getByText(/Не удалось получить ответ/)).toBeVisible({
      timeout: 10000,
    });

    fail = false;
    await dialog.getByRole("button", { name: "Повторить" }).click();
    await expect(dialog.locator("strong", { hasText: "личный кабинет" })).toBeVisible({
      timeout: 10000,
    });
    await expect(dialog.getByText("Вопрос при недоступном вебхуке")).toHaveCount(1);
  });

  test("при открытом окне шапка и подвал доходят до края", async ({ page }) => {
    await openChat(page);

    // antd при открытии модалки вставляет в head своё правило для body:
    // pretend-скроллбар он компенсирует ужатием body. Воспроизводим его
    // последним в каскаде — наше правило должно перебить его по специфичности,
    // иначе справа появлялась полоса и подвал не доходил до края окна.
    await page.addStyleTag({
      content: "html body { overflow-y: hidden; width: calc(100% - 15px); }",
    });

    const box = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      bodyWidth: Math.round(document.body.getBoundingClientRect().width),
      footerRight: Math.round(
        document.querySelector(".page-footer").getBoundingClientRect().right,
      ),
    }));

    expect(box.bodyWidth).toBe(box.clientWidth);
    expect(box.footerRight).toBe(box.clientWidth);
  });
});
