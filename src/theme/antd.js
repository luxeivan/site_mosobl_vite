/**
 * Единая конфигурация antd: локаль и (дальше) токены бренда.
 *
 * Локаль задаётся здесь один раз — раньше `ConfigProvider locale={ru}` стоял
 * локально в трёх местах (Disconnect, ChargingStations, News2), и любой новый
 * DatePicker без обёртки показывал английские месяцы.
 *
 * Токены (палитра, шрифты, радиусы) появятся здесь же: значения берём из
 * `src/css/tokens.css`, чтобы antd и собственный CSS не расходились.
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

export default antdLocale;
