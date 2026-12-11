/**
 * Яндекс.Метрика подключается только после согласия на cookie.
 *
 * Раньше счётчик грузился прямо из `index.html`, то есть до любого выбора
 * пользователя — кнопка «Отклонить» в плашке ничего не отключала. Счётчик
 * (90999336) остался тот же, но тег вставляется из кода и только при
 * `cookie=Y`; отказ означает, что запросов на `mc.yandex.ru` не будет вовсе.
 */
export const METRIKA_ID = 90999336;

/** Согласие пользователя: `cookie=Y` (значение ставит плашка Cookie). */
export function metrikaAllowed() {
  if (typeof document === "undefined") return false;
  return /(?:^|;\s*)cookie=Y(?:;|$)/.test(document.cookie);
}

/** Вставка счётчика. Повторные вызовы безопасны. */
export function initMetrika(id = METRIKA_ID) {
  if (typeof window === "undefined" || window.__metrikaInit) return;
  window.__metrikaInit = true;

  (function (m, e, t, r, i, k, a) {
    m[i] =
      m[i] ||
      function () {
        (m[i].a = m[i].a || []).push(arguments);
      };
    m[i].l = 1 * new Date();
    for (let j = 0; j < document.scripts.length; j += 1) {
      if (document.scripts[j].src === r) return;
    }
    k = e.createElement(t);
    a = e.getElementsByTagName(t)[0];
    k.async = 1;
    k.src = r;
    a.parentNode.insertBefore(k, a);
  })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

  window.ym(id, "init", {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: true,
  });
}

/** Вызывается при загрузке приложения: возвращающийся пользователь уже ответил. */
export function initMetrikaIfConsented() {
  if (metrikaAllowed()) initMetrika();
}
