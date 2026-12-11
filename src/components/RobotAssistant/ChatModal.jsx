import React, { useEffect, useState } from "react";
import { Button, Modal, Popconfirm, Tooltip, Typography } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import ChatBot from "./ChatBot";
import { resetChat, useChatBot } from "./chatStore";
import consultantImage from "../../img/answers/consultant.webp";
import styles from "./ChatModal.module.css";

const { Text } = Typography;

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 640px)").matches,
  );

  useEffect(() => {
    const query = window.matchMedia("(max-width: 640px)");
    const onChange = (event) => setIsMobile(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return isMobile;
};

/**
 * Окно консультанта: на десктопе — модалка по центру, на телефоне — на весь
 * экран (как мессенджер). Переписка живёт в `chatStore`, поэтому окно можно
 * закрыть и вернуться к разговору позже.
 *
 * Перенесено с портала цифровых услуг (`components/ChatBot/ChatModal.jsx`).
 * Отличие для antd 5: слоты `styles` называются `content` (не `container`),
 * а полноэкранный режим на телефоне задаётся CSS-модулем через `wrapClassName`.
 */
export default function ChatModal({
  open,
  onClose,
  suggestions,
  title = "Консультант «Мособлэнерго»",
}) {
  const isMobile = useIsMobile();

  // antd закрывает окно по Esc, только когда фокус внутри него, а после клика по
  // плавающей кнопке фокус остаётся на странице — Esc не срабатывал.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      // открыт Popconfirm «Новый диалог» — пусть сначала закроется он
      if (document.querySelector(".ant-popover:not(.ant-popover-hidden)")) return;
      onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const hasHistory = useChatBot((s) => s.messages.some((m) => m.role === "user"));
  const isLoading = useChatBot((s) => s.isLoading);

  const header = (
    <div className={styles.header}>
      <img src={consultantImage} alt="" className={styles.avatar} aria-hidden />
      <div className={styles.headerText}>
        <Text strong className={styles.title}>
          {title}
        </Text>
        <span className={styles.status}>
          <i className={styles.dot} />
          {isLoading ? "печатает…" : isMobile ? "онлайн" : "онлайн, отвечает сразу"}
        </span>
      </div>

      {hasHistory && (
        <Popconfirm
          title="Начать новый диалог?"
          description="Текущая переписка удалится из этого браузера."
          okText="Начать заново"
          cancelText="Оставить"
          onConfirm={resetChat}
        >
          <Tooltip title="Новый диалог" placement="bottomRight">
            <Button
              size="small"
              type="text"
              icon={<ReloadOutlined />}
              aria-label="Новый диалог"
            >
              {isMobile ? null : "Новый диалог"}
            </Button>
          </Tooltip>
        </Popconfirm>
      )}
    </div>
  );

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      title={header}
      width={isMobile ? "100%" : 820}
      centered={!isMobile}
      wrapClassName={isMobile ? styles.mobileWrap : undefined}
      style={isMobile ? { top: 0, maxWidth: "100vw", margin: 0, padding: 0 } : undefined}
      styles={{
        // справа от шапки antd рисует крестик закрытия поверх контента —
        // без отступа кнопка «Новый диалог» заезжает под него
        header: isMobile
          ? { padding: "12px 44px 12px 14px", marginBottom: 0 }
          : { paddingRight: 48, marginBottom: 0, paddingBottom: 12 },
        body: {
          padding: 0,
          display: "flex",
          flexDirection: "column",
          height: isMobile ? undefined : "min(620px, calc(100vh - 180px))",
        },
      }}
      destroyOnHidden
    >
      <ChatBot suggestions={suggestions} />
    </Modal>
  );
}
