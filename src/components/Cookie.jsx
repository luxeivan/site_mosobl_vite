import { useCookies } from "react-cookie";
import { initMetrika } from "../utils/metrika";
import styles from "./Cookie.module.css";

/**
 * Плашка согласия на обработку cookie.
 *
 * Согласие не может быть «единственной кнопкой»: рядом должна быть равная по
 * доступности возможность отказаться. Выбор запоминается на 30 дней значением
 * `Y`/`N`, повторно плашка не показывается. Метрика грузится только при `Y` —
 * см. `src/utils/metrika.js`, отказ означает полное отсутствие счётчика.
 */
export default function Cookie() {
  const [cookies, setCookie] = useCookies(["cookie"]);

  if (cookies.cookie === "Y" || cookies.cookie === "N") return null;

  const answer = (value) => {
    setCookie("cookie", value, { maxAge: 30 * 24 * 60 * 60 });
    // счётчик стартует сразу, без перезагрузки страницы
    if (value === "Y") initMetrika();
  };

  return (
    <div
      className={styles.banner}
      role="region"
      aria-label="Согласие на обработку файлов cookie"
    >
      <p className={styles.text}>
        Мы обрабатываем файлы cookie, в том числе с помощью Яндекс Метрики, чтобы
        понимать, какими разделами пользуются. Можно согласиться или отказаться — на
        работу сайта отказ не влияет.
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.accept} onClick={() => answer("Y")}>
          Согласен
        </button>
        <button type="button" className={styles.decline} onClick={() => answer("N")}>
          Отклонить
        </button>
      </div>
    </div>
  );
}
