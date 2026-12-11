import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Button, Tooltip, Typography, theme } from "antd";
import {
  ArrowDownOutlined,
  CheckOutlined,
  CopyOutlined,
  SendOutlined,
  StopOutlined,
} from "@ant-design/icons";
import Markdown from "markdown-to-jsx";
import consultantImage from "../../img/answers/consultant.webp";
import {
  CHAT_INPUT_LIMIT,
  CHAT_SUGGESTIONS,
  clearChatError,
  resetChat,
  retryMessage,
  sendMessage,
  stopMessage,
  useChatBot,
} from "./chatStore";
import styles from "./ChatBot.module.css";

const { Text } = Typography;

/**
 * Обёртка markdown-ответа. Отдельная от общего `MarkDownText`: тот свёрстан для
 * страниц (отступ первой строки, кегль 16/27) и в пузыре чата выглядел бы
 * газетной колонкой. Здесь — компактная типографика сообщения.
 */
function ChatMarkdown({ children }) {
  return <div className={styles.markdown}>{children}</div>;
}

const markdownOptions = {
  forceWrapper: true,
  wrapper: ChatMarkdown,
  overrides: {
    a: { props: { rel: "noopener noreferrer", target: "_blank" } },
    table: { props: { className: styles.table } },
  },
};

const timeOf = (ts) =>
  new Date(ts).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });

const dayLabel = (ts) => {
  const date = new Date(ts);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const sameDay = (a, b) => a.toDateString() === b.toDateString();
  if (sameDay(date, today)) return "Сегодня";
  if (sameDay(date, yesterday)) return "Вчера";
  return date.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
};

/**
 * Окно переписки с консультантом. Перенесено с портала цифровых услуг
 * (`portal-main/frontend`, components/ChatBot/ChatBot.jsx) — вёрстка, разметка
 * сообщений и поведение те же; цвета берутся из antd-токенов сайта.
 */
export default function ChatBot({ suggestions = CHAT_SUGGESTIONS }) {
  const { token } = theme.useToken();

  const messages = useChatBot((s) => s.messages);
  const isLoading = useChatBot((s) => s.isLoading);
  const error = useChatBot((s) => s.error);

  const [draft, setDraft] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [showJump, setShowJump] = useState(false);

  const scrollRef = useRef(null);
  const bottomRef = useRef(null);
  const mountedRef = useRef(false);
  const inputRef = useRef(null);

  const hasDialog = useMemo(
    () => messages.some((m) => m.role === "user"),
    [messages],
  );

  // При открытии окна сразу показываем конец переписки — без анимации и без
  // «прыжка»: окно монтируется заново, поэтому хватает первого рендера.
  // Дальше прилипаем к низу только если пользователь уже внизу — иначе не мешаем читать.
  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;

    if (!mountedRef.current) {
      box.scrollTop = box.scrollHeight;
      // шрифты/картинки могут догрузиться и изменить высоту — догоняем в следующем кадре
      requestAnimationFrame(() => {
        if (box) box.scrollTop = box.scrollHeight;
      });
      mountedRef.current = true;
      return;
    }

    const distance = box.scrollHeight - box.scrollTop - box.clientHeight;
    if (distance < 120 || messages[messages.length - 1]?.role === "user") {
      bottomRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
    }
  }, [messages]);

  // простая textarea: высота растёт по содержимому, максимум 4 строки
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [draft]);

  const handleScroll = () => {
    const box = scrollRef.current;
    if (!box) return;
    setShowJump(box.scrollHeight - box.scrollTop - box.clientHeight > 160);
  };

  const jumpToBottom = () => {
    bottomRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  };

  const submit = (text) => {
    const value = String(text ?? draft).trim();
    if (!value || isLoading) return;
    sendMessage(value);
    if (text === undefined) setDraft("");
  };

  const onKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  const copyAnswer = async (message) => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopiedId(message.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      /* буфер обмена недоступен — не мешаем */
    }
  };

  return (
    <div className={styles.root}>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className={styles.scroll}
        style={{ background: token.colorBgLayout }}
        role="log"
        aria-live="polite"
        aria-label="История сообщений"
      >
        <div className={styles.flow}>
          {messages.map((message, index) => {
            const prev = messages[index - 1];
            const newDay =
              !prev ||
              new Date(prev.ts).toDateString() !== new Date(message.ts).toDateString();
            const isBot = message.role === "assistant";
            const waiting = isBot && message.streaming && !message.text;

            return (
              <React.Fragment key={message.id}>
                {newDay && (
                  <div className={styles.day}>
                    <span style={{ background: token.colorFillSecondary }}>
                      {dayLabel(message.ts)}
                    </span>
                  </div>
                )}

                <div className={`${styles.row} ${isBot ? styles.rowBot : styles.rowUser}`}>
                  {isBot && (
                    <img
                      src={consultantImage}
                      alt=""
                      className={styles.avatar}
                      aria-hidden
                    />
                  )}

                  <div className={styles.bubbleWrap}>
                    <div
                      className={`${styles.bubble} ${isBot ? styles.bubbleBot : styles.bubbleUser}`}
                      style={
                        isBot
                          ? {
                              background: token.colorBgContainer,
                              border: `1px solid ${token.colorBorderSecondary}`,
                            }
                          : undefined
                      }
                    >
                      {isBot ? (
                        waiting ? (
                          <span className={styles.typing} aria-label="Консультант печатает">
                            <i />
                            <i />
                            <i />
                          </span>
                        ) : (
                          <Markdown options={markdownOptions}>{message.text}</Markdown>
                        )
                      ) : (
                        <span className={styles.userText}>{message.text}</span>
                      )}

                      {isBot && message.streaming && !waiting && (
                        <span
                          className={styles.caret}
                          style={{ background: token.colorTextSecondary }}
                        />
                      )}
                    </div>

                    <div className={styles.meta}>
                      <Text type="secondary" className={styles.metaTime}>
                        {timeOf(message.ts)}
                      </Text>
                      {isBot && message.stopped && (
                        <Text type="secondary" className={styles.metaNote}>
                          остановлено
                        </Text>
                      )}
                      {isBot && !message.streaming && message.text && (
                        <Tooltip
                          title={
                            copiedId === message.id ? "Скопировано" : "Скопировать ответ"
                          }
                        >
                          <button
                            type="button"
                            className={styles.iconBtn}
                            onClick={() => copyAnswer(message)}
                            aria-label="Скопировать ответ"
                          >
                            {copiedId === message.id ? (
                              <CheckOutlined />
                            ) : (
                              <CopyOutlined />
                            )}
                          </button>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}

          {!hasDialog && (
            <div className={styles.suggestions}>
              <Text type="secondary" className={styles.suggestionsTitle}>
                Частые вопросы
              </Text>
              <div className={styles.chips}>
                {suggestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    className={styles.chip}
                    style={{
                      border: `1px solid ${token.colorBorder}`,
                      background: token.colorBgContainer,
                      color: token.colorText,
                    }}
                    onClick={() => submit(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <Alert
              type="error"
              showIcon
              className={styles.alert}
              message={error}
              action={
                <Button size="small" onClick={retryMessage}>
                  Повторить
                </Button>
              }
              closable
              onClose={clearChatError}
            />
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {showJump && (
        <button
          type="button"
          className={styles.jump}
          onClick={jumpToBottom}
          style={{
            background: token.colorBgContainer,
            border: `1px solid ${token.colorBorderSecondary}`,
            color: token.colorText,
          }}
          aria-label="К последнему сообщению"
        >
          <ArrowDownOutlined />
        </button>
      )}

      <div
        className={styles.composer}
        style={{
          background: token.colorBgContainer,
          borderTop: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <div
          className={styles.field}
          style={{
            border: `1px solid ${token.colorBorder}`,
            background: token.colorBgContainer,
          }}
        >
          <textarea
            ref={inputRef}
            className={styles.fieldInput}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Напишите вопрос…"
            rows={1}
            maxLength={CHAT_INPUT_LIMIT}
            aria-label="Вопрос консультанту"
          />
          {isLoading ? (
            <Tooltip title="Остановить ответ">
              <Button
                type="text"
                shape="circle"
                size="large"
                icon={<StopOutlined />}
                onClick={stopMessage}
                className={styles.fieldButton}
                aria-label="Остановить ответ"
              />
            </Tooltip>
          ) : (
            <Button
              type="primary"
              shape="circle"
              size="large"
              icon={<SendOutlined />}
              onClick={() => submit()}
              disabled={!draft.trim()}
              className={styles.fieldButton}
              aria-label="Отправить вопрос"
            />
          )}
        </div>

        <div className={styles.hintRow}>
          <Text type="secondary" className={styles.hint}>
            Enter — отправить, Shift+Enter — новая строка. Отвечает ИИ, важное
            уточняйте в контактном центре.
          </Text>
          {draft.length > CHAT_INPUT_LIMIT - 120 && (
            <Text type="secondary" className={styles.counter}>
              {draft.length}/{CHAT_INPUT_LIMIT}
            </Text>
          )}
        </div>
      </div>
    </div>
  );
}

export { resetChat };
