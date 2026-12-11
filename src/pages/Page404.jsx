import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import styles from "./Page404.module.css";

/**
 * Страница 404. Хедера-картинки нет намеренно: пустая синяя полоса сверху
 * выглядела как сломанная вёрстка. Вместо неё — крупная цифра и понятный
 * следующий шаг: главная, контакты и шесть разделов, которые ищут чаще всего.
 */
const POPULAR = [
  {
    title: "Отключения электроэнергии",
    text: "Плановые и аварийные работы по адресу",
    link: "/plannedOutages",
  },
  {
    title: "Технологическое присоединение",
    text: "Заявка, документы и сроки подключения к сетям",
    link: "/technologicalConnection",
  },
  {
    title: "Раскрытие информации",
    text: "Отчётность, тарифы и документы компании",
    link: "/informationDisclosures",
  },
  {
    title: "Филиалы",
    text: "Адреса, телефоны и зоны обслуживания",
    link: "/filials",
  },
  {
    title: "Новости",
    text: "Что происходит в компании и в сетях",
    link: "/news",
  },
  {
    title: "Контакты и реквизиты",
    text: "Телефоны, почта филиалов, банковские реквизиты",
    link: "/contact",
  },
];

export default function Page404() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Тёмная полоса под шапкой: у сайта шапка с белым текстом, на белом
          фоне она не читается. Заодно цифра и заголовок работают как обложка. */}
      <div className={styles.hero}>
        <div className={styles.heroInner}>
          <span className={styles.code} aria-hidden="true">
            4<span className={styles.codeAccent}>0</span>4
          </span>
          <h1 className={styles.title}>Страница не найдена</h1>
          <p className={styles.text}>
            Возможно, адрес набран с ошибкой или страница переехала. Начните с
            главной — или посмотрите, что ищут чаще всего.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primary} to="/">
              На главную
            </Link>
            <Link className={styles.secondary} to="/contact">
              Все контакты
              <svg
                className={styles.arrow}
                viewBox="0 0 12 12"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M2 10 10 2M4 2h6v6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      <nav className={styles.help} aria-labelledby="popular-title">
        <h2 className={styles.helpTitle} id="popular-title">
          Часто ищут
        </h2>
        <ul className={styles.links}>
          {POPULAR.map((item) => (
            <li key={item.link}>
              <Link className={styles.link} to={item.link}>
                <span className={styles.linkTitle}>
                  {item.title}
                  <svg
                    className={styles.arrow}
                    viewBox="0 0 12 12"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      d="M2 10 10 2M4 2h6v6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className={styles.linkText}>{item.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </motion.div>
  );
}
