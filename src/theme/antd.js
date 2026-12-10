/**
 * Единая конфигурация antd: локаль + токены бренда.
 *
 * Значения продублированы из `src/css/tokens.css` (CSS не умеет отдавать их в JS).
 * При смене палитры править оба файла — или сначала tokens.css, потом здесь.
 *
 * Политика по antd (AGENTS.md): библиотека отвечает за поведение, оформление —
 * за своими CSS-модулями. Поэтому здесь только то, что реально должно совпадать
 * с брендом: акцентный цвет, ссылки, текст, радиусы, шрифт контролов.
 */
import ruRU from "antd/locale/ru_RU";
import dayjs from "../utils/date";

// antd читает локаль dayjs для календарей и относительных дат
dayjs.locale("ru");

export const antdLocale = ruRU;

/** Русская локаль с подписью «Посмотреть» у увеличения картинок. */
export const antdLocaleWithPreview = {
  ...ruRU,
  Image: {
    ...ruRU.Image,
    preview: "Посмотреть",
  },
};

/** Токены бренда — копия значений из src/css/tokens.css */
export const brandTokens = {
  colorBrand: "#e37021",
  colorLink: "#0061aa",
  colorInk: "#3a4558",
  colorTextMuted: "#697080",
  colorDanger: "#df0f0f",
  borderRadius: 4,
};

export const antdTheme = {
  token: {
    ...brandTokens,
    colorPrimary: brandTokens.colorBrand,
    colorInfo: brandTokens.colorLink,
    colorError: brandTokens.colorDanger,
    colorText: brandTokens.colorInk,
    colorTextSecondary: brandTokens.colorTextMuted,
    colorTextDescription: brandTokens.colorTextMuted,
    colorLink: brandTokens.colorLink,
    colorLinkHover: brandTokens.colorBrand,
    // Сайт набран Arial; заголовки — Oswald, но это классы сайта, не antd
    fontFamily: "Arial, sans-serif",
    fontSize: 14,
    borderRadius: brandTokens.borderRadius,
  },
  components: {
    Button: {
      // фирменные кнопки на сайте — прямоугольные, без «таблетки»
      borderRadius: brandTokens.borderRadius,
      fontWeight: 600,
    },
    DatePicker: {
      borderRadius: brandTokens.borderRadius,
    },
    Modal: {
      borderRadiusLG: 6,
    },
    Table: {
      headerBg: "#f2f2f2",
      headerColor: brandTokens.colorInk,
      rowHoverBg: "#faf9f7",
    },
  },
};

export default antdTheme;
