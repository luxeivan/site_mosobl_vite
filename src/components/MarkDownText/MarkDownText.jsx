import React from "react";
import Markdown from "markdown-to-jsx";
import styles from "./MarkDownText.module.css";

// Обёртка markdown-текста: нужна, чтобы правила списков в модуле не были
// глобальными (CSS-модули теги не скоупит). markdown-to-jsx ждёт в `wrapper`
// компонент/тег, а не объект с props.
function MarkdownRoot({ children }) {
  return <div className={styles.root}>{children}</div>;
}

export default function MarkDownText({ children, }) {
  if (typeof children !== "string") {
    return false;
  }
  return (
    <Markdown
      options={{
        forceWrapper: true,
        wrapper: MarkdownRoot,
        overrides: {
          p: {
            props: {
              className: styles.para,
            },
          },
          span: {
            props: {
              className: styles.text,
            },
          },
          text: {
            props: {
              className: styles.text,
            },
          },
          // Заголовки — обычными тегами: antd `Typography.Title` давал свои
          // поля/цвета, которые перебивали стили контента (`.text-area h2`).
          h2: { props: { className: styles.heading } },
          h3: { props: { className: styles.heading } },
          h4: { props: { className: styles.heading } },
          h5: { props: { className: styles.heading } },
          h6: { props: { className: styles.heading } },
          a: {
            props: {
              className: styles.link,
            },
          },
          table: {
            props: {
              className: styles.table,
            },
          },
          ul: {
            props: {
              className: styles.ul,
            },
          },
        },
      }}
    >
      {children}
    </Markdown>
  );
}
