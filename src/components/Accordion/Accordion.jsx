import React, { useEffect, useId, useRef, useState } from "react";
import styles from "./Accordion.module.css";

/**
 * Раскрывающийся блок (аккордеон).
 *
 * Оформление — старые классы `.accordion-row*` из App.css, чтобы внешний вид
 * остался прежним; компонент отвечает только за поведение:
 * - состояние в React, без `classList.toggle` и `querySelector` по документу;
 * - заголовок — настоящая кнопка: работает Enter/Space и Tab без JS-хелперов;
 * - `aria-expanded`, `aria-controls`, `role="region"` — скринридер знает,
 *   что блок раскрыт и где его содержимое;
 * - высота считается по факту (ResizeObserver), поэтому подгрузившиеся картинки
 *   не обрезают содержимое и не нужен запас «+1200px».
 */
export default function Accordion({
  title,
  children,
  defaultOpen = false,
  arrow = true,
  className = "",
  titleClassName = "",
  wrapperClassName = "accordion-row__wrapper",
  style,
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [maxHeight, setMaxHeight] = useState(0);
  const dropRef = useRef(null);
  const wrapperRef = useRef(null);
  const uid = useId();
  const headId = `${uid}-head`;
  const contentId = `${uid}-content`;

  useEffect(() => {
    if (!open) {
      setMaxHeight(0);
      return undefined;
    }
    const drop = dropRef.current;
    const wrapper = wrapperRef.current;
    if (!drop || !wrapper) return undefined;

    const measure = () => setMaxHeight(wrapper.offsetHeight);
    measure();

    // содержимое может дорасти после загрузки картинок/данных — держим высоту актуальной
    const observer = new ResizeObserver(measure);
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, [open, children]);

  return (
    <div
      className={`accordion-row${open ? " open-accordion" : ""}${className ? ` ${className}` : ""}`}
      style={style}
    >
      <button
        type="button"
        id={headId}
        className={`accordion-row__up ${styles.head}${open ? " active" : ""}`}
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className={`accordion-row__text${titleClassName ? ` ${titleClassName}` : ""}`}>
          {title}
        </span>
        {arrow && (
          <span className="accordion-row__wrap-arrow" aria-hidden="true">
            <svg className="accordion-row__arrow" viewBox="0 0 40 10" fill="none">
              <path d="M0 5H38M38 5L33 1M38 5L33 9" strokeWidth="1.5" />
            </svg>
          </span>
        )}
      </button>
      <div
        id={contentId}
        ref={dropRef}
        className="accordion-row__drop-down"
        style={{ maxHeight: open ? `${maxHeight}px` : 0 }}
        role="region"
        aria-labelledby={headId}
      >
        <div className={wrapperClassName} ref={wrapperRef}>
          {children}
        </div>
      </div>
    </div>
  );
}
