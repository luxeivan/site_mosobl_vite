/**
 * Боковое меню раздела: список пунктов, содержимое меняется на месте.
 *
 * Раньше это были `<a>` без `href` с `onClick` — такая ссылка не получает фокус
 * с клавиатуры и не реагирует на Enter, то есть раздел был доступен только мышью.
 * Теперь это `<button>`: Tab/Enter/Space работают без JS, активный пункт помечен
 * `aria-current`. Внутри кнопки только phrasing-контент (`<span>` вместо `<div>`),
 * иначе разметка невалидна.
 */
export default function SideNav({ items, current, onChange }) {
  return (
    <div className="link-block">
      <div className="link-block__drop-down">
        <ul className="link-block__list">
          {items.map((item) => {
            const active = current === item.id;
            return (
              <li
                key={item.id}
                className={
                  active ? "link-block__item link-block__item--active" : "link-block__item"
                }
              >
                <button
                  type="button"
                  className="link-block__link-row"
                  aria-current={active ? "true" : undefined}
                  onClick={() => onChange(item.id)}
                >
                  <span className="link-block__text">{item.title}</span>
                  <span className="link-block__wrap-hover">
                    <span className="link-block__hover-arrow">
                      <svg
                        className="nav-menu__arrow"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path
                          d="M34.7143 9L39 5M39 5L34.7143 0.999999M39 5L1 5"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
