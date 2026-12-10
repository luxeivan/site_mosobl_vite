/**
 * Единая точка работы с датами в проекте.
 *
 * Используем dayjs: он уже есть в бандле как зависимость antd, поэтому
 * отдельные luxon/date-fns для форматирования не нужны.
 * Локаль задана один раз здесь (месяцы в родительном падеже — «9 декабря»).
 *
 * Форматы: DD.MM.YYYY, HH:mm, YYYY-MM-DD — см. таблицу токенов dayjs.
 */
import dayjs from "dayjs";
import "dayjs/locale/ru";

dayjs.locale("ru");

export default dayjs;
