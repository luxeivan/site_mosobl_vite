import { useSyncExternalStore } from "react";
import { endpoints } from "../../config";

/**
 * Чат-консультант: единое состояние на всё приложение.
 *
 * Перенесено с портала цифровых услуг (`portal-main/frontend`, stores/useChatBot.js),
 * где диалог живёт вне компонентов: закрытие окна и переходы по сайту его не
 * трогают, копия пишется в localStorage — переписка переживает перезагрузку
 * страницы. Отличие одно: на сайте нет zustand, поэтому стор на
 * `useSyncExternalStore` — API тот же (`useChatBot(selector)`).
 *
 * Хранится только в браузере пользователя: на сервер ничего не уходит, кроме
 * самих вопросов в вебхук ИИ-помощника. Ограничения (срок, число сообщений,
 * размер) — ниже, чтобы localStorage не переполнился.
 */

const STORAGE_KEY = "mosoblenergo.chat.v1";
const MAX_MESSAGES = 80; // сколько последних сообщений храним
const MAX_BYTES = 200 * 1024; // предохранитель: localStorage ~5 МБ на домен
const TTL_MS = 30 * 24 * 60 * 60 * 1000; // диалог живёт 30 дней
const MAX_INPUT = 600; // символов в одном вопросе

const webhookUrl = endpoints.robotWebhook;

export const CHAT_GREETING =
  "Здравствуйте! Я консультант «Мособлэнерго». Спросите про подключение к сетям, приборы учёта, документы или отключения — постараюсь ответить сразу. Если вопрос про деньги или сроки по вашей заявке, лучше позвонить в контактный центр: +7 (495) 785-00-00.";

export const CHAT_SUGGESTIONS = [
  "Как подключить дом к электрическим сетям?",
  "Что делать, если нужно поменять прибор учёта?",
  "Какие документы нужны для заявки?",
  "Где посмотреть плановые отключения?",
];

export const CHAT_INPUT_LIMIT = MAX_INPUT;

let abortController = null;
let saveTimer = null;

const uid = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `m_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};

const newSessionId = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
};

const greeting = () => ({
  id: uid(),
  role: "assistant",
  text: CHAT_GREETING,
  ts: Date.now(),
  greeting: true,
});

// ── localStorage ────────────────────────────────────────────────────────────

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.v !== 1 || !Array.isArray(data.messages)) return null;
    if (!data.updatedAt || Date.now() - data.updatedAt > TTL_MS) return null;

    const messages = data.messages
      .filter(
        (m) =>
          m &&
          (m.role === "user" || m.role === "assistant") &&
          typeof m.text === "string" &&
          m.text.length > 0,
      )
      // недописанный ответ после закрытия вкладки помечаем как остановленный
      .map((m) => ({ ...m, streaming: false, stopped: m.streaming || m.stopped }))
      .slice(-MAX_MESSAGES);

    if (!messages.length) return null;
    return { sessionId: data.sessionId || newSessionId(), messages };
  } catch {
    return null; // приватный режим, битые данные, запрет storage — живём в памяти
  }
}

function writeStorage(state) {
  try {
    const messages = state.messages
      .filter((m) => m.text)
      .slice(-MAX_MESSAGES)
      .map(({ id, role, text, ts, stopped }) => ({ id, role, text, ts, stopped }));

    let payload = JSON.stringify({
      v: 1,
      sessionId: state.sessionId,
      updatedAt: Date.now(),
      messages,
    });
    while (payload.length > MAX_BYTES && messages.length > 2) {
      messages.shift();
      payload = JSON.stringify({
        v: 1,
        sessionId: state.sessionId,
        updatedAt: Date.now(),
        messages,
      });
    }
    window.localStorage.setItem(STORAGE_KEY, payload);
  } catch {
    /* переполнение или запрет — молча работаем без сохранения */
  }
}

const restored = typeof window !== "undefined" ? readStorage() : null;

// ── разбор потока n8n ───────────────────────────────────────────────────────

/**
 * Поток приходит как JSON-объекты подряд, иногда разрезанные по границам чанков,
 * например {"type":"item","content":"Здрав"}{"type":"item","content":"ствуйте"}.
 * Поэтому копим буфер и вытаскиваем только завершённые объекты. Если поток
 * оказался обычным текстом (стрим от другой ноды) — отдаём его как есть.
 */
function createStreamParser(onDelta) {
  let buffer = "";
  let rawMode = false;

  const takeJson = () => {
    for (;;) {
      const start = buffer.indexOf("{");
      if (start === -1) {
        buffer = "";
        return;
      }
      if (start > 0) buffer = buffer.slice(start);

      let depth = 0;
      let inString = false;
      let escaped = false;
      let end = -1;

      for (let i = 0; i < buffer.length; i += 1) {
        const ch = buffer[i];
        if (inString) {
          if (escaped) escaped = false;
          else if (ch === "\\") escaped = true;
          else if (ch === '"') inString = false;
          continue;
        }
        if (ch === '"') inString = true;
        else if (ch === "{") depth += 1;
        else if (ch === "}") {
          depth -= 1;
          if (depth === 0) {
            end = i;
            break;
          }
        }
      }
      if (end === -1) return; // объект ещё не доехал целиком

      const chunk = buffer.slice(0, end + 1);
      buffer = buffer.slice(end + 1);
      try {
        const event = JSON.parse(chunk);
        const delta = extractDelta(event);
        if (delta) onDelta(delta);
      } catch {
        /* невалидный кусок — просто выбрасываем */
      }
    }
  };

  return {
    push(text) {
      if (rawMode) {
        onDelta(text);
        return;
      }
      buffer += text;
      const trimmed = buffer.trimStart();
      if (trimmed && trimmed[0] !== "{") {
        rawMode = true;
        const rest = buffer;
        buffer = "";
        if (rest) onDelta(rest);
        return;
      }
      takeJson();
    },
    flush() {
      if (!rawMode && buffer.trim()) onDelta(buffer);
      buffer = "";
    },
  };
}

function extractDelta(event) {
  if (!event || typeof event !== "object") return "";
  if (typeof event.content === "string") return event.content;
  if (typeof event.delta === "string") return event.delta;
  if (typeof event.output === "string") return event.output;
  if (
    typeof event.text === "string" &&
    event.type !== "begin" &&
    event.type !== "end"
  ) {
    return event.text;
  }
  return "";
}

const EMPTY_ANSWER =
  "Не получил текст ответа. Попробуйте переформулировать вопрос или позвоните в контактный центр: +7 (495) 785-00-00.";

// ── стор ────────────────────────────────────────────────────────────────────

let state = {
  sessionId: restored?.sessionId || newSessionId(),
  messages: restored?.messages || [greeting()],
  isLoading: false,
  error: null,
};

const listeners = new Set();

const getState = () => state;

function setState(patch) {
  state = {
    ...state,
    ...(typeof patch === "function" ? patch(state) : patch),
  };
  listeners.forEach((listener) => listener());
}

const scheduleSave = () => {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => writeStorage(getState()), 400);
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Подписка на срез состояния: `useChatBot((s) => s.messages)`. */
export function useChatBot(selector = (s) => s) {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state),
  );
}

export async function sendMessage(rawText) {
  const text = String(rawText || "").trim().slice(0, MAX_INPUT);
  if (!text || state.isLoading) return;

  if (!webhookUrl) {
    setState({ error: "Чат не настроен: не задан адрес вебхука помощника." });
    return;
  }

  const sessionId = state.sessionId || newSessionId();
  const userId = uid();
  const botId = uid();

  setState((prev) => ({
    sessionId,
    error: null,
    isLoading: true,
    messages: [
      ...prev.messages,
      { id: userId, role: "user", text, ts: Date.now() },
      { id: botId, role: "assistant", text: "", ts: Date.now(), streaming: true },
    ],
  }));
  scheduleSave();

  abortController = new AbortController();
  const append = (delta) => {
    if (!delta) return;
    setState((prev) => ({
      messages: prev.messages.map((m) =>
        m.id === botId ? { ...m, text: m.text + delta } : m,
      ),
    }));
  };

  try {
    const response = await fetch(
      `${webhookUrl}?message=${encodeURIComponent(text)}&sessionId=${encodeURIComponent(sessionId)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, sessionId }),
        signal: abortController.signal,
      },
    );

    if (!response.ok) throw new Error(`Сервер ответил ${response.status}`);
    if (!response.body) throw new Error("Пустой ответ сервера");

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const parser = createStreamParser(append);

    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parser.push(decoder.decode(value, { stream: true }));
    }
    parser.flush();

    setState((prev) => ({
      isLoading: false,
      messages: prev.messages.map((m) =>
        m.id === botId
          ? { ...m, streaming: false, text: m.text || EMPTY_ANSWER }
          : m,
      ),
    }));
  } catch (error) {
    const aborted = error?.name === "AbortError";
    if (!aborted) console.error("Ошибка чата с консультантом:", error);
    setState((prev) => ({
      isLoading: false,
      error: aborted
        ? null
        : "Не удалось получить ответ. Проверьте соединение и попробуйте ещё раз.",
      messages: prev.messages.map((m) =>
        m.id === botId
          ? {
              ...m,
              streaming: false,
              stopped: aborted,
              // текст уже мог прийти частично — тогда оставляем его
              failed: !aborted && !m.text,
            }
          : m,
      ),
    }));
  } finally {
    abortController = null;
    scheduleSave();
  }
}

/** Остановить генерацию: пришедший текст остаётся в диалоге. */
export function stopMessage() {
  abortController?.abort();
}

/** Повторить последний вопрос (кнопка в сообщении об ошибке). */
export function retryMessage() {
  const { messages, isLoading } = state;
  if (isLoading) return;
  let index = -1;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i].role === "user") {
      index = i;
      break;
    }
  }
  if (index === -1) return;
  const text = messages[index].text;
  setState({ messages: messages.slice(0, index), error: null });
  sendMessage(text);
}

/** Новый диалог: чистим историю и начинаем с нового sessionId. */
export function resetChat() {
  abortController?.abort();
  abortController = null;
  setState({
    sessionId: newSessionId(),
    messages: [greeting()],
    isLoading: false,
    error: null,
  });
  scheduleSave();
}

export function clearChatError() {
  setState({ error: null });
}
