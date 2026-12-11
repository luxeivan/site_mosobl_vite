/**
 * Метаданные страниц: title, description, canonical.
 *
 * Ключ — путь маршрута. `:id` — динамический сегмент (карточка новости, филиала и т. п.).
 * Порядок важен: точное совпадение проверяется первым, затем шаблоны с `:id`, затем префиксы.
 * Страницы, которые не должны попадать в поиск, помечены `noindex: true`.
 */

export const SITE_NAME = "АО «Мособлэнерго»";
export const SITE_URL = "https://mosoblenergo.ru";

const DEFAULT_TITLE = `${SITE_NAME} — официальный сайт`;
const DEFAULT_DESCRIPTION =
  "Официальный сайт АО «Мособлэнерго»: передача и распределение электроэнергии в Московской области, технологическое присоединение, отключения, тарифы и документы.";

/** Страница → метаданные. */
export const routesMeta = {
  "/": {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },

  // О компании
  "/about": {
    title: `О компании — ${SITE_NAME}`,
    description:
      "История, структура и направления деятельности АО «Мособлэнерго»: электросетевой комплекс Московской области, 10 филиалов, зона обслуживания.",
  },
  "/mission": {
    title: `Миссия компании — ${SITE_NAME}`,
    description:
      "Миссия, ценности и стратегические приоритеты АО «Мособлэнерго» в электроснабжении потребителей Московской области.",
  },
  "/goals": {
    title: `Цели и задачи — ${SITE_NAME}`,
    description:
      "Цели и задачи развития АО «Мособлэнерго»: надёжность электроснабжения, снижение потерь, доступность технологического присоединения.",
  },
  "/mainDirection": {
    title: `Основные направления деятельности — ${SITE_NAME}`,
    description:
      "Передача электроэнергии, строительство и ремонт электросетей, технологическое присоединение — ключевые направления работы АО «Мособлэнерго».",
  },
  "/certs": {
    title: `Сертификаты и лицензии — ${SITE_NAME}`,
    description:
      "Сертификаты соответствия, лицензии и разрешительные документы АО «Мособлэнерго».",
  },
  "/consolidationOfElectric": {
    title: `Консолидация электросетевых активов — ${SITE_NAME}`,
    description:
      "Консолидация электросетевых активов Московской области: порядок передачи сетей и имущества на баланс АО «Мособлэнерго».",
  },
  "/informationOnBonds": {
    title: `Информация об облигациях — ${SITE_NAME}`,
    description:
      "Информация об облигационных займах АО «Мособлэнерго»: выпуски, выплаты, документы для инвесторов.",
  },
  "/creditRating": {
    title: `Кредитный рейтинг — ${SITE_NAME}`,
    description:
      "Кредитные рейтинги АО «Мособлэнерго» от аккредитованных рейтинговых агентств, отчёты и пресс-релизы.",
  },

  // Инвесторам и раскрытие информации
  "/investors": {
    title: `Инвесторам — ${SITE_NAME}`,
    description:
      "Информация для акционеров и инвесторов АО «Мособлэнерго»: отчётность, дивиденды, существенные факты, документы.",
  },
  "/investors/:id": {
    title: `Инвесторам — ${SITE_NAME}`,
    description:
      "Документы и сведения для акционеров и инвесторов АО «Мособлэнерго».",
  },
  "/informationDisclosures": {
    title: `Раскрытие информации — ${SITE_NAME}`,
    description:
      "Раскрытие информации АО «Мособлэнерго» как субъекта естественных монополий и сетевой организации: отчёты, тарифы, документы.",
  },
  "/informationDisclosures/:id": {
    title: `Раскрытие информации — ${SITE_NAME}`,
    description:
      "Документы и сведения в рамках раскрытия информации АО «Мособлэнерго».",
  },
  "/informationDisclosures/companyratings": {
    title: `Рейтинги компании — ${SITE_NAME}`,
    description:
      "Рейтинговые оценки деятельности АО «Мособлэнерго» и документы рейтинговых агентств.",
  },
  "/informationDisclosures/companyratings/expert": {
    title: `Экспертные рейтинги — ${SITE_NAME}`,
    description:
      "Экспертные рейтинги и заключения по деятельности АО «Мособлэнерго».",
  },

  // Потребителям
  "/consumers": {
    title: `Потребителям сетевой организации — ${SITE_NAME}`,
    description:
      "Услуги для потребителей АО «Мособлэнерго»: технологическое присоединение, учёт электроэнергии, отключения, документы и контакты.",
  },
  "/additionalServices": {
    title: `Дополнительные услуги — ${SITE_NAME}`,
    description:
      "Дополнительные услуги АО «Мособлэнерго» для физических и юридических лиц: перечень, стоимость и порядок оформления.",
  },
  "/passportscommercialservices": {
    title: `Паспорта коммерческих услуг — ${SITE_NAME}`,
    description:
      "Паспорта дополнительных (коммерческих) услуг АО «Мособлэнерго» с описанием, сроками и стоимостью.",
  },
  "/servicePassports": {
    title: `Паспорта услуг — ${SITE_NAME}`,
    description:
      "Паспорта услуг АО «Мособлэнерго»: состав работ, сроки выполнения и стоимость.",
  },
  "/technologicalConnection": {
    title: `Технологическое присоединение — ${SITE_NAME}`,
    description:
      "Технологическое присоединение к электрическим сетям АО «Мособлэнерго»: порядок подачи заявки, документы, сроки и стоимость.",
  },
  "/electricityAccounting": {
    title: `Учёт электроэнергии — ${SITE_NAME}`,
    description:
      "Учёт электроэнергии и приборы учёта: требования, порядок допуска, замена и снятие показаний.",
  },
  "/customerService": {
    title: `Обслуживание клиентов — ${SITE_NAME}`,
    description:
      "Центры обслуживания клиентов и порядок подачи заявок на технологическое присоединение в АО «Мособлэнерго».",
  },
  "/regulatoryLegalActs": {
    title: `Нормативно-правовые акты — ${SITE_NAME}`,
    description:
      "Действующие нормативно-правовые акты, регулирующие деятельность АО «Мособлэнерго» и технологическое присоединение.",
  },
  "/plannedOutages": {
    title: `Плановые и аварийные отключения — ${SITE_NAME}`,
    description:
      "Плановые и аварийные отключения электроэнергии в Московской области: поиск по адресу и дате, уведомления.",
  },
  "/territory": {
    title: `Зона обслуживания — ${SITE_NAME}`,
    description:
      "Территория обслуживания АО «Мособлэнерго»: города и районы Московской области по филиалам, поиск по адресу.",
  },
  "/productionPrograms": {
    title: `Производственная программа — ${SITE_NAME}`,
    description:
      "Производственная программа АО «Мособлэнерго»: мероприятия по передаче электроэнергии и обслуживанию сетей.",
  },
  "/productionPrograms2024": {
    title: `Производственная программа 2024 — ${SITE_NAME}`,
    description:
      "Производственная программа АО «Мособлэнерго» на 2024 год: мероприятия, объёмы и финансирование.",
  },
  "/productionPrograms2025": {
    title: `Производственная программа 2025 — ${SITE_NAME}`,
    description:
      "Производственная программа АО «Мособлэнерго» на 2025 год: мероприятия, объёмы и финансирование.",
  },
  "/chargingStations": {
    title: `Зарядные станции для электромобилей — ${SITE_NAME}`,
    description:
      "Карта зарядных станций АО «Мособлэнерго» для электромобилей в Московской области: фильтры по мощности, статусы, приложение «PUNKT E».",
  },
  "/gardeners": {
    title: `Садоводам и дачникам — ${SITE_NAME}`,
    description:
      "Электроснабжение садовых некоммерческих товариществ: порядок технологического присоединения, документы и контакты.",
  },
  "/saleOfItems": {
    title: `Продажа имущества — ${SITE_NAME}`,
    description:
      "Реализация имущества АО «Мособлэнерго»: перечни, документация и порядок участия.",
  },
  "/attentionFraud": {
    title: `Внимание, мошенники — ${SITE_NAME}`,
    description:
      "Как распознать мошенников, которые представляются сотрудниками АО «Мособлэнерго», и куда обращаться при подозрении.",
  },

  // Новости и проекты
  "/news": {
    title: `Новости — ${SITE_NAME}`,
    description:
      "Новости и события АО «Мособлэнерго»: работы на сетях, присоединения, социальные проекты и заявления компании.",
  },
  "/news/:id": {
    title: `Новость — ${SITE_NAME}`,
    description: "Новости и события АО «Мособлэнерго».",
  },
  "/specialProjects": {
    title: `Специальные проекты — ${SITE_NAME}`,
    description:
      "Специальные проекты АО «Мособлэнерго»: социальные и образовательные инициативы, мероприятия и партнёрства.",
  },
  "/specialProjects/:id": {
    title: `Специальные проекты — ${SITE_NAME}`,
    description:
      "Специальные проекты АО «Мособлэнерго»: социальные и образовательные инициативы.",
  },
  "/20years": {
    title: `20 лет «Мособлэнерго» — ${SITE_NAME}`,
    description:
      "20 лет АО «Мособлэнерго»: история компании с 2005 года, ключевые этапы и достижения.",
  },
  "/universities": {
    title: `Учебные заведения-партнёры — ${SITE_NAME}`,
    description:
      "Вузы и колледжи — партнёры АО «Мособлэнерго»: целевое обучение и подготовка кадров для энергетики.",
  },

  // Кадры и СМИ
  "/mycareer": {
    title: `Моя карьера — ${SITE_NAME}`,
    description:
      "Работа в АО «Мособлэнерго»: актуальные вакансии, целевое обучение, молодые специалисты и условия трудоустройства.",
  },
  "/contactForMedia": {
    title: `Для СМИ — ${SITE_NAME}`,
    description:
      "Контакты пресс-службы АО «Мособлэнерго», порядок запроса комментариев и материалов для журналистов.",
  },

  // Контакты и филиалы
  "/contact": {
    title: `Контакты и реквизиты — ${SITE_NAME}`,
    description:
      "Контакты и реквизиты АО «Мособлэнерго»: горячая линия 8 (495) 99-500-99, адреса офисов, почта филиалов, банковские реквизиты компании.",
  },
  "/filials": {
    title: `Филиалы — ${SITE_NAME}`,
    description:
      "Филиалы АО «Мособлэнерго» в Московской области: адреса, телефоны и зоны обслуживания.",
  },
  "/filials/:id": {
    title: `Филиал — ${SITE_NAME}`,
    description:
      "Информация о филиале АО «Мособлэнерго»: контакты, руководство и зона обслуживания.",
  },

  // Антикоррупция
  "/antiCorruption": {
    title: `Антикоррупционная деятельность — ${SITE_NAME}`,
    description:
      "Антикоррупционная политика АО «Мособлэнерго»: нормативные документы, порядок уведомления о коррупционных нарушениях.",
  },
  "/anti-corruption": {
    title: `Противодействие коррупции — ${SITE_NAME}`,
    description:
      "Как сообщить о коррупционных нарушениях в АО «Мособлэнерго»: телефон и почта службы безопасности, документы.",
    noindex: true,
  },

  // Служебные страницы — не индексируются
  "/secret": { title: `Отключения — ${SITE_NAME}`, description: "", noindex: true },
  "/secrethr": { title: `Отключения — ${SITE_NAME}`, description: "", noindex: true },
  "/test": { title: `Тестовая страница — ${SITE_NAME}`, description: "", noindex: true },
};

/**
 * Алиасы и старые адреса → канонический адрес.
 * Нужно, чтобы поисковик не склеивал дубли, а вес шёл на основную страницу.
 */
export const canonicalAliases = {
  "/news2": "/news",
  "/news2/:id": "/news/:id",
  "/territoryOfService": "/territory",
  "/consumer/planovye-raboty/planovye-otklyucheniya": "/plannedOutages",
  // реквизиты теперь в модалке на странице контактов
  "/requisites": "/contact",
};

const normalize = (pathname) => {
  if (!pathname) return "/";
  const clean = pathname.split("?")[0].split("#")[0].replace(/\/+$/, "");
  return clean === "" ? "/" : clean;
};

const matchPattern = (pattern, pathname) => {
  if (!pattern.includes(":")) return pattern === pathname;
  const re = new RegExp(
    `^${pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/:id/g, "[^/]+")}$`,
  );
  return re.test(pathname);
};

/**
 * Метаданные для текущего пути.
 * @returns {{title: string, description: string, canonicalPath: string, noindex: boolean}}
 */
export function resolveMeta(pathname) {
  const path = normalize(pathname);

  const entry = routesMeta[path] || null;
  const patternEntry = entry
    ? null
    : Object.entries(routesMeta).find(([key]) => matchPattern(key, path))?.[1];

  const aliasEntry = Object.entries(canonicalAliases).find(([key]) =>
    matchPattern(key, path),
  );
  const canonicalPath = aliasEntry
    ? aliasEntry[1].replace(":id", path.split("/").pop())
    : path;

  // Для алиасов берём метаданные основной страницы, а не дефолтные
  const aliasMeta = aliasEntry
    ? routesMeta[canonicalPath] ||
      Object.entries(routesMeta).find(([key]) =>
        matchPattern(key, canonicalPath),
      )?.[1]
    : null;

  const meta = entry || patternEntry || aliasMeta;
  // Путь, которого нет ни в карте, ни среди алиасов, — это 404: такую страницу
  // не индексируем и не ставим канонической ссылкой саму себя.
  const known = Boolean(entry || patternEntry || aliasEntry);

  return {
    title: known ? meta?.title || DEFAULT_TITLE : `Страница не найдена — ${SITE_NAME}`,
    description: known ? meta?.description || DEFAULT_DESCRIPTION : "",
    canonicalPath: known ? canonicalPath : "/",
    canonicalUrl: `${SITE_URL}${!known || canonicalPath === "/" ? "" : canonicalPath}`,
    noindex: known ? Boolean(meta?.noindex || aliasEntry) : true,
  };
}

/**
 * Уточняет title для карточек (новость, филиал, проект), когда заголовок известен
 * только после загрузки данных из CMS. RouteMeta выполняется при смене маршрута,
 * поэтому установленный здесь title не перетирается.
 */
export function setPageTitle(title) {
  if (!title) return;
  document.title = `${title} — ${SITE_NAME}`;
}

export { DEFAULT_TITLE, DEFAULT_DESCRIPTION };
