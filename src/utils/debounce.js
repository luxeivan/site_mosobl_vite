/**
 * Простой debounce без lodash.
 *
 * Возвращает функцию, которая откладывает вызов на `wait` мс, сбрасывая таймер
 * при каждом новом вызове. У возвращаемой функции есть метод `cancel()` —
 * вызывать в `useEffect` при размонтировании.
 */
export default function debounce(fn, wait = 300) {
  let timer = null;

  const debounced = (...args) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, wait);
  };

  debounced.cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };

  return debounced;
}
