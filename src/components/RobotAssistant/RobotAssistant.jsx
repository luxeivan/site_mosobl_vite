import React, { useState } from "react";
import { useLocation } from "react-router-dom";

import styles from "./RobotAssistant.module.css";
import consultantImage from "../../img/answers/consultant.webp";
import ChatModal from "./ChatModal";

/** Плавающая кнопка с консультантом: открывает чат. Подписи рядом нет —
 * только персонаж, который мягко увеличивается при наведении. */
export const RobotButton = ({ onClick, isVisible = true }) => {
  if (!isVisible) return null;

  return (
    <button
      type="button"
      className={styles.robotWidget}
      onClick={onClick}
      aria-label="Открыть чат с консультантом"
    >
      <img
        className={styles.robotFigure}
        src={consultantImage}
        alt=""
        draggable={false}
        aria-hidden
      />
    </button>
  );
};

/** Окно одно на весь сайт: переписка лежит в `chatStore`, а не в компоненте. */
export const RobotChatModal = ({ isOpen, onClose }) => (
  <ChatModal open={isOpen} onClose={onClose} />
);

// Где персонаж уже стоит на самой странице — плавающую кнопку не показываем,
// иначе он дублируется.
const HIDE_ON = [];

export const RobotAssistant = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { pathname } = useLocation();
  const hideWidget = HIDE_ON.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  if (hideWidget) return null;

  return (
    <>
      <RobotButton onClick={() => setIsModalOpen(true)} isVisible={!isModalOpen} />
      <RobotChatModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
};

export default RobotAssistant;
