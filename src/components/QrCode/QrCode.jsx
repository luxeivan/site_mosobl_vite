import { QRCode } from "antd";
import styles from "./QrCode.module.css";

/**
 * QR-код на antd `QRCode` вместо картинок из `src/img`.
 *
 * Генерация — antd (это поведение: кодирование, уровень коррекции), оформление —
 * свой CSS-модуль. `type="svg"` — чтобы код оставался резким при любом масштабе
 * и в печати; `bgColor` белый и padding вокруг — это «тихая зона»: без неё
 * сканеры теряют код на цветном фоне и в тёмной теме.
 *
 * `role="img"` + `aria-label` — на внешнем блоке: у самого svg нет ни текста,
 * ни `<title>`, а скринридеру нужен один понятный объект.
 *
 * `className` вешается на внешний блок, а оформление — на внутренний: иначе
 * правило `.vacancies__img { display: none }` с телефона проигрывает нашему
 * `.box { display: inline-flex }` (одна и та же специфичность, но модуль
 * подключается позже). На телефоне QR и правда не нужен — его читают тем же
 * устройством, поэтому на узких экранах остаются ссылки.
 */
export default function QrCode({
  value,
  label,
  caption,
  size = 168,
  className,
}) {
  return (
    <div className={className} role="img" aria-label={label}>
      <div className={styles.box}>
        <QRCode
          type="svg"
          value={value}
          size={size}
          bordered={false}
          errorLevel="M"
          bgColor="#ffffff"
        />
        {caption && <span className={styles.caption}>{caption}</span>}
      </div>
    </div>
  );
}
