/**
 * Маршруты для смоук-тестов.
 *
 * PAGE_ROUTES — все статические маршруты из src/App.jsx (без :id и прочих
 * параметров). Проверяем, что страница отдала контент и не уронила приложение.
 */

export const PAGE_ROUTES = [
  "/",
  "/contact",
  "/informationDisclosures",
  "/informationDisclosures/companyratings",
  "/informationDisclosures/companyratings/expert",
  "/filials",
  "/investors",
  "/about",
  "/mission",
  "/goals",
  "/mainDirection",
  "/requisites",
  "/mycareer",
  "/antiCorruption",
  "/anti-corruption",
  "/certs",
  "/informationOnBonds",
  "/gardeners",
  "/contactForMedia",
  "/specialProjects",
  "/news",
  "/news2",
  "/consumers",
  "/additionalServices",
  "/passportscommercialservices",
  "/servicePassports",
  "/territory",
  "/territoryOfService",
  "/technologicalConnection",
  "/electricityAccounting",
  "/regulatoryLegalActs",
  "/customerService",
  "/plannedOutages",
  "/consumer/planovye-raboty/planovye-otklyucheniya",
  "/consolidationOfElectric",
  "/chargingStations",
  "/saleOfItems",
  "/attentionFraud",
  "/productionPrograms",
  "/productionPrograms2024",
  "/productionPrograms2025",
  "/creditRating",
  "/secret",
  "/secrethr",
  "/test",
  "/20years",
  "/universities",
];

/** Страницы с картами (OpenLayers + тайлы 2ГИС). */
export const MAP_ROUTES = [
  "/filials",
  "/productionPrograms",
  "/productionPrograms2024",
  "/productionPrograms2025",
  "/chargingStations",
];

/**
 * Консольные ошибки, которые приходят не из нашего кода.
 * Всё, чего здесь нет, считается регрессией.
 */
export const KNOWN_CONSOLE_ERRORS = [
  /subscribers\.mosoblenergo\.ru/i, // истёк TLS-сертификат на стороне сервиса
  /ERR_CERT_DATE_INVALID/i,
  /rutube\.ru/i, // oEmbed не отдаёт CORS-заголовки
  /Permissions policy violation: unload/i, // браузерное предупреждение
  /\[antd: /i, // deprecation-варнинги библиотеки
  /Invalid DOM property/i, // antd-компоненты ставят class вместо className
  /Each child in a list should have a unique "key" prop/i,
  /net::ERR_(?:CONNECTION|NAME_NOT_RESOLVED|TIMED_OUT|EMPTY_RESPONSE|BLOCKED)/i,
  /Failed to load resource/i,
  /AxiosError/i,
  /The above error occurred/i,
];
