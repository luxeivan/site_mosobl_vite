/**
 * Единая точка конфигурации адресов бэкендов и внешних сервисов.
 *
 * Значения берутся из переменных окружения Vite (файл `.env` в корне проекта),
 * а если переменная не задана — используются продовые адреса.
 * Список переменных — в `.env.example`.
 *
 * Внимание: всё, что начинается с `VITE_`, попадает в клиентский бандл.
 * Секреты (токены, пароли) здесь хранить нельзя.
 */

const env = import.meta.env;

/** Strapi CMS: контент, документы, новости. Без слэша в конце. */
export const addressServer =
  env.VITE_CMS_BASE_URL || "https://mosoblenergo.ru/back";

/** Данные по электрозарядным станциям (Strapi ЭЗС). */
export const chargingAddressServer =
  env.VITE_CHARGING_BASE_URL || "https://nopowersupply.mosoblenergo.ru/station";

/** Внешние сервисы, к которым обращается сайт. */
export const endpoints = {
  /** Плановые отключения (ЖТН / МКиМО) */
  jtnPlannedOutages:
    env.VITE_JTN_PLANNED_OUTAGES_URL ||
    "https://jtv.mosoblenergo.ru/services/site/planned-outages",
  /** Аварийные отключения (ЖТН / МКиМО) */
  jtnEmergencyOutages:
    env.VITE_JTN_EMERGENCY_OUTAGES_URL ||
    "https://jtv.mosoblenergo.ru/services/site/emergency-outages",
  /** Счётчик абонентов на главной странице отключений */
  subscribersCount:
    env.VITE_SUBSCRIBERS_COUNT_URL ||
    "https://subscribers.mosoblenergo.ru/api/countSubscriber",
  /**
   * Приём обращений из формы обратной связи (POST, JSON).
   * Пока адреса нет: если переменная не задана, форма работает по-старому —
   * формирует письмо и открывает почтовую программу пользователя.
   */
  feedback: env.VITE_FEEDBACK_URL || "",
  /** Вебхук ИИ-помощника (n8n) */
  robotWebhook:
    env.VITE_ROBOT_WEBHOOK_URL ||
    "https://n8n.mosoblenergo.ru/webhook/dcb1d216-fd9b-4bf7-828f-ddc58290803d",
};
