import { Spin } from "antd";
import styles from "./AsyncState.module.css";

/**
 * Три состояния любого списка из CMS: загрузка, ошибка, пусто.
 * Нужен, чтобы на страницах не было немого пустого экрана: раньше списки
 * при ошибке просто рисовали ноль элементов, и выглядело это как «данных нет».
 *
 * @param {boolean} loading — идёт загрузка
 * @param {string}  error   — текст ошибки (уже человеческий, из getErrorMessage)
 * @param {boolean} empty   — данные загрузились, но список пуст
 * @param {function} onRetry — если передать, в ошибке появится кнопка «Повторить»
 */
export default function AsyncState({
  loading = false,
  error = "",
  empty = false,
  emptyText = "Данных пока нет.",
  errorTitle = "Не удалось загрузить данные",
  retryText = "Повторить",
  onRetry,
  className = "",
  children,
}) {
  if (loading) {
    return (
      <div className={`${styles.state} ${className}`} role="status">
        <Spin size="large" />
        <p className={styles.text}>Загружаем данные…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${styles.state} ${className}`} role="alert">
        <p className={styles.title}>{errorTitle}</p>
        <p className={styles.text}>{error}</p>
        {onRetry ? (
          <button type="button" className={styles.retry} onClick={onRetry}>
            {retryText}
          </button>
        ) : null}
      </div>
    );
  }

  if (empty) {
    return (
      <div className={`${styles.state} ${className}`}>
        <p className={styles.text}>{emptyText}</p>
      </div>
    );
  }

  return children ?? null;
}
