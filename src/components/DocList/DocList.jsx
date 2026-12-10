import React from "react";
import styles from "./DocList.module.css";
import pdf from "../../img/pdf.svg";
import doc from "../../img/doc.svg";
import docx from "../../img/docx.svg";
import xls from "../../img/xls.svg";
import xlsx from "../../img/xlsx.svg";
import rtf from "../../img/rtf.svg";
import rar from "../../img/rar.svg";
import jpg from "../../img/jpg.svg";

/** Иконки по расширению. Нет в списке — показываем pdf.svg как нейтральный документ. */
export const FILE_ICONS = { pdf, doc, docx, xls, xlsx, rtf, rar, jpg };

const EXT_ALIASES = { jpeg: "jpg", png: "jpg", gif: "jpg", zip: "rar", "7z": "rar" };

/** Расширение файла: сначала из явного поля (Strapi отдаёт `.pdf`), потом из имени/URL. */
export function fileExt({ ext, name, url } = {}) {
  const fromField = (ext || "").replace(/^\./, "");
  if (fromField) return fromField.toLowerCase();
  const source = name || url || "";
  const match = String(source).split("?")[0].match(/\.([a-z0-9]{1,5})$/i);
  return match ? match[1].toLowerCase() : "";
}

/** Размер приходит в килобайтах (так его хранит Strapi). */
export function formatFileSize(sizeKb) {
  const kb = Number(sizeKb);
  if (!Number.isFinite(kb) || kb <= 0) return "";
  if (kb >= 1024) return `${(kb / 1024).toFixed(1).replace(".", ",")} МБ`;
  return `${Math.round(kb)} КБ`;
}

function fileIcon(ext) {
  return FILE_ICONS[EXT_ALIASES[ext] || ext] || pdf;
}

/**
 * Одна строка списка документов: иконка формата, название, тип и размер.
 * `href` — абсолютный адрес; внешние отдаём в новой вкладке.
 */
export function DocLine({ href, name, ext, size, download = true, onOpen }) {
  if (!href) return null;
  const extension = fileExt({ ext, name, url: href });
  // формат уже написан на самой иконке, поэтому в подписи только размер
  const meta = formatFileSize(size);
  const isExternal = /^https?:\/\//i.test(href);

  return (
    <a
      className={styles.line}
      href={href}
      download={download ? "" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      target={isExternal ? "_blank" : undefined}
      onClick={onOpen}
    >
      <span className={styles.icon}>
        {/* формат нарисован на самой иконке — словами он не дублируется, но для
            скринридера добавляем скрытую подпись (см. .visually-hidden) */}
        <img src={fileIcon(extension)} alt="" loading="lazy" decoding="async" />
      </span>
      <span className={styles.text}>
        <span className={styles.name}>
          {extension && <span className="visually-hidden">{extension.toUpperCase()}, </span>}
          {name}
        </span>
        {meta && <span className={styles.info}>{meta}</span>}
      </span>
    </a>
  );
}

/**
 * Список документов. `items` — массив `{ url, name, ext, size }` (формат Strapi)
 * либо объектов с готовым `href`.
 */
export default function DocList({ items, empty = "Нет доступных файлов", className = "" }) {
  if (!Array.isArray(items) || items.length === 0) {
    return <p className={styles.empty}>{empty}</p>;
  }

  return (
    <ul className={`${styles.list} ${className}`.trim()}>
      {items.map((item, index) => (
        <li key={item.id ?? item.url ?? index}>
          <DocLine
            href={item.href || item.url}
            name={item.name || item.title}
            ext={item.ext}
            size={item.size}
          />
        </li>
      ))}
    </ul>
  );
}
