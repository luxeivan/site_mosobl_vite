import React from "react";
import styles from "./ErrorBoundary.module.css";

/**
 * Ловит ошибки рендера/жизненного цикла любого компонента внутри себя
 * и показывает понятный экран вместо белой страницы.
 *
 * Не ловит: ошибки в обработчиках событий, асинхронный код (промисы,
 * setTimeout), SSR — их нужно обрабатывать отдельно (try/catch, .catch()).
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.handleReload = this.handleReload.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    // Пока логируем в консоль; здесь же позже подключается Sentry/лог-сервер.
    console.error("[ErrorBoundary]", error, errorInfo?.componentStack);
  }

  handleReload() {
    window.location.reload();
  }

  render() {
    const { error } = this.state;

    if (!error) return this.props.children;

    return (
      <div className={styles.wrapper}>
        <div className={styles.card}>
          <span className={styles.accent} />
          <h1 className={styles.title}>Что-то пошло не так</h1>
          <p className={styles.text}>
            Страница не загрузилась из-за технической ошибки. Мы уже получили
            информацию о ней. Попробуйте обновить страницу — обычно помогает.
          </p>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.button}
              onClick={this.handleReload}
            >
              Обновить страницу
            </button>
            <a className={styles.link} href="/">
              На главную
            </a>
          </div>

          <p className={styles.hint}>
            Если ошибка повторяется, напишите нам:{" "}
            <a href="mailto:mail@mosoblenergo.ru">mail@mosoblenergo.ru</a>
          </p>

          {import.meta.env.DEV && (
            <pre className={styles.details}>{String(error?.stack || error)}</pre>
          )}
        </div>
      </div>
    );
  }
}
