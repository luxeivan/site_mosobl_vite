# AGENTS.md — Официальный сайт АО «Мособлэнерго»

Контекст для ИИ-агентов и разработчиков. Читать перед правками.

## Что это

Публичный SPA-сайт энергокомпании АО «Мособлэнерго» (mosoblenergo.ru): новости, филиалы,
раскрытие информации, техприсоединение, плановые/аварийные отключения, вакансии,
спецпроекты («20 лет»), зарядные станции. ~50 маршрутов, весь контент — из внешней Strapi CMS.

Итерация на Vite (перенос с CRA — см. «Наследие CRA»).

## Расположение и стек

- Путь: `D:\projects\01-mosoblenergo\site-vite`
- npm-пакет: `site_mosobl_vite`, версия 0.0.0
- Стек: React 19 + Vite 6 (SPA, `react-router-dom` 7, Redux Toolkit, antd 5, axios, framer-motion)
- Git: https://github.com/luxeivan/site_mosobl_vite.git (ветки: `master`, `ivan`, `Stas`, `changeHeader`)
- Статус: 🟡 спящий
- **Источник:** `D:\web\site_mosobl_vite`

## Запуск / проверка

```bash
npm install
npm run dev      # http://localhost:5174 (порт задан в vite.config.js)
npm run build    # dist/ (в git не попадает)
npm run preview  # локальный просмотр сборки
npm run lint     # eslint 9, плоский конфиг
```

Тестов нет. **Линт сейчас красный (≈118 error) — это унаследованный baseline.**
Правило: не увеличивать число ошибок; править чужой код под линт только по задаче.
`.env` в репозитории нет и быть не должно; шаблон — `.env.example` (закоммичен).

## Точка входа и сквозная обвязка

- `src/main.jsx` → `Provider(store)` → `App` (StrictMode).
- `src/App.jsx` — все роуты в одном файле + постоянная обвязка:
  `CookiesProvider` → `Cookie` (баннер согласия на cookie), `Header`, `<Routes>`,
  `RobotAssistant` (ИИ-чат, плавающая кнопка), `GosuslugiBanner`, `Footer`.
- `src/store/menu.js` — статическое дерево главного меню (`mainMenu`), из него рисуются
  Header и Footer. **Новый раздел = правка `menu.js` + `Route` в `App.jsx`.**
- `src/store/store.js` + `mosoblSlice.js` — Redux подключён, но фактически мёртв
  (ни один компонент не читает `useSelector`). Новое состояние лучше держать локально.

## Структура

```
src/
  App.jsx            роуты и сквозные компоненты
  main.jsx           вход
  config.js          адреса бэкендов (единственное место!)
  store/             menu.js (меню), redux (мёртвый)
  components/        Header (1047 строк!), Footer, Cookie, TopImage, Container1600,
                     Cookie, GosuslugiBanner, RobotAssistant, FeedbackForm/, Disconnect/,
                     TechnologicalConnection/, MainDirections/, ServicePassports/, MarkDownText/
  pages/             страницы по разделам; крупные разделы — подкаталоги
                     (Vacancy/, InformationDisclosures/, SpecialProjects/, TwentyYears/,
                     consumers/, Investors/, Certs/, Test/)
  css/               Normalize.css, App.css (~12 300 строк, основная масса стилей), Custom.css
  img/               картинки/иконки/шрифты, ~109 МБ (включая 20years/, vacancies/, charging/)
public/              favicon, manifest.json, robots.txt, 20years/pages/
```

Соглашение об именах: `pages/<Раздел>.jsx` — верхний уровень раздела,
`pages/<раздел>/<Страница>.jsx` — вложенные. CSS-модули (`*.module.css`) есть только
у новых компонентов; остальное — глобальные классы в `css/App.css`.

## Маршруты (главное)

| Путь | Компонент | Комментарий |
|---|---|---|
| `/` | `pages/Main` | главная, меню и блоки из `main-page-menus` |
| `/antiCorruption` | `pages/AntiCorruption` | текущая страница (в меню) |
| `/anti-corruption` | `pages/AntiCorruptionNew/AntiCorruptionNew` | новая версия по ТЗ СБ, **скрытая** — в `menu.js` не добавлена |
| `/informationDisclosures` | `pages/Test/Test` | **новое** раскрытие информации |
| `/informationDisclosures/:id` | `InformationDisclosuresItem` | старое раскрытие (в шапке помечено как legacy) |
| `/informationDisclosures/companyratings[/expert]` | `CompanyRatings[/Expert]` | рейтинги |
| `/consumers`… | `pages/consumers/*` | техприсоединение, отключения, услуги |
| `/plannedOutages` и `/consumer/planovye-raboty/planovye-otklyucheniya` | `PlannedOutages` | два пути на одну страницу (внешние ссылки) |
| `/territory`, `/territoryOfService` | `TerritoryOfService` | дубль-алиасы |
| `/news`, `/news2` | `News2` | `pages/News.jsx` не используется |
| `/mycareer`, `/secrethr` | `Vacancies`, `VacanciesTwo` | |
| `/secret` | `SecretDisconnect` | служебная страница отключений для внутренних ссылок |
| `/20years` | `TwentyYears` | флипбук, картинки в `public/20years` и `src/img/20years` |
| `/*` | `Page404` | 404: свой CSS-модуль, тёмная полоса под шапку, `noindex` |

При добавлении роута проверять, нет ли уже алиаса: исторически один и тот же экран
живёт на 2–3 URL, потому что старые ссылки и SEO нельзя ломать.

## Данные и внешние сервисы

Страницы подключаются через `React.lazy` + `Suspense` (`src/App.jsx`) — каждая в своём чанке.
Новую страницу добавлять так же; тяжёлые виджеты (карты, таблицы) не импортировать в общие компоненты.

Даты — только через `src/utils/date.js` (настроенный `dayjs`, локаль `ru`). `luxon`, `date-fns`,
`react-datepicker`, `react-date-picker` из проекта удалены — не возвращать. Выбор даты — `antd DatePicker`
(работает с `dayjs`-значениями, локаль задана глобально).

Все адреса — в `src/config.js`: `addressServer` (Strapi), `chargingAddressServer` (ЭЗС) и `endpoints`
(плановые/аварийные отключения, счётчик абонентов, вебхук ИИ-помощника). Значения читаются из
`import.meta.env.VITE_*` с продовым фолбэком; список переменных — в `.env.example`.
Менять адреса только в `config.js`, не в компонентах.

HTTP-запросы — только через `src/api/client.js`: `api` / `strapiGet` (Strapi: `baseURL`, таймаут 15 с,
2 ретрая на GET) и `externalApi` / `externalGet` (внешние сервисы), `getErrorMessage` — текст ошибки
для интерфейса. `fetch`/`axios` в компонентах не использовать (исключение — стриминг ответа в
`RobotAssistant.jsx`).

- **Strapi CMS**: `https://mosoblenergo.ru/back/api/*` (`filialies`, `news`, `information-disclosures`,
  `investorams`, `main-page-menus`, `proizvodstvennye-programmies`, …), файлы — `${addressServer}/uploads/...`.
  Формат — Strapi: `data[].attributes`, `populate[...]`, пагинация `pagination[page]`.
- **Отключения (JTN)**: `https://jtv.mosoblenergo.ru/services/site/planned-outages` и `.../emergency-outages`
  (`endpoints.jtnPlannedOutages` / `endpoints.jtnEmergencyOutages`).
- **Зарядные станции / PlugMe**: `https://nopowersupply.mosoblenergo.ru/station/api/...` (+ `@strapi/client`),
  `https://plugme.ru/oauth2/token` и `https://plugme.ru/api/v1/charge_point/list`.
- **Робот-ассистент**: webhook n8n `https://n8n.mosoblenergo.ru/webhook/...` (POST, потоковый ответ).
- **Прочее**: `https://subscribers.mosoblenergo.ru/api/countSubscriber` (счётчик), виджеты
  `pos.gosuslugi.ru` (banner + форма) — подключены в `index.html`.
- **Яндекс.Метрика** (id 90999336) в `index.html` больше **не** подключается: счётчик
  вставляется из `src/utils/metrika.js` только при согласии (`cookie=Y`). Вызов —
  `initMetrika()` при клике «Согласен» в `Cookie` и `initMetrikaIfConsented()` при
  старте приложения (для возвращающихся). При «Отклонить» запросов на `mc.yandex.ru`
  нет вообще — это проверяет `tests/metrika.spec.js`. Новый счётчик/скрипт аналитики
  подключать так же, а не тегом в `index.html`.
- Форма обратной связи (`components/FeedbackForm`): если задан `endpoints.feedback`
  (`VITE_FEEDBACK_URL`) — отправляет обращение POST-ом и показывает состояния «отправляем / отправлено /
  ошибка»; если не задан — собирает письмо и даёт ссылку `mailto:` на `mail@mosoblenergo.ru`
  (автоперехода по `mailto:` больше нет: браузер уходил по внешнему протоколу и страница терялась).
  **Адрес приёма должен выдать заказчик** — без него реальной отправки нет.

Слоя API нет: каждый компонент сам грузит данные (`fetch` или `axios`, без единого паттерна),
состояния загрузки/ошибки — локальные `useState`. Повторяющиеся вещи копипастятся — при правке
проверять соседние компоненты того же раздела.

## Доступность

- У каждой страницы должен быть **один `h1`**. `TopImage` рисует его сам (в том числе когда
  картинки-хедера нет — тогда это синяя полоса `.first-screen-inner--plain`); на главной `h1`
  скрытый (`.visually-hidden`) — герой там из картинок и блоков.
- `App.jsx` оборачивает страницы в `<main id="content">` и даёт ссылку «Перейти к содержимому»
  (`.skip-link`) — не удалять, на ней держится клавиатурная навигация.
- Всё, что кликается, должно быть доступно с клавиатуры: либо `<button>`/`<a>`, либо
  `role="button"` + `tabIndex={0}` + обработка Enter/Space. Для «аккордеонов» есть
  `src/utils/accordion.js` → `handleActivationKey` (вызывает `click()`, поэтому работает и с
  обработчиком на родителе). Не дублировать логику раскрытия в обработчике клавиш.
- Формы: `<label htmlFor>` обязателен, связывать через `useId()` (пример —
  `components/FeedbackForm/ModalFeedbackForm/ComponentsForm/*`). Иконки-кнопки — с `aria-label`.
- Картинки: декоративные — `alt=""`, смысловые (QR, логотипы, документы) — с описанием.
  `alt="icon"` / `alt="logo"` не использовать.
- Контраст текста — не ниже AA (4.5:1): вторичный текст — `var(--color-text-muted)` (4.96:1
  на белом), на тёмном фоне — `var(--color-text-muted-on-dark)` (4.55:1). Старые `#767d8b`
  и `#b2bbcb` для текста не использовать (для рамок и фонов `--color-border` — можно).
- Видимый фокус — глобально в `css/Custom.css` (`:focus-visible`), новые компоненты не должны
  его гасить через `outline: none`.
- Мобильная шапка (`≤767px`): полоса телефонов `.mob-contact` — **одна строка** сразу под линией
  шапки, в каждом пункте номер и под ним мелкая подпись (`order: 2`, в разметке подпись идёт первой —
  для скринридера; у ссылок `aria-label`). Своей линии сверху полоса не рисует — она уже есть у шапки.
  Отсюда высоты: хедер с картинкой `min-height: 280px; padding-top: 118px`, синяя полоса без
  картинки — `170px`/`120px`. Меняешь высоту полосы телефонов — пересчитай эти два правила,
  иначе `h1` снова уедет под телефоны (`tests/layout.spec.js` это ловит).
- Проверка: `agentDialog/check-a11y.mjs` (рабочий скрипт, в git не попадает) — skip-link, `main`,
  Enter/Space на бургере/аккордеонах/подвале, `aria-expanded`, `scope` у `th`, контраст.

## antd: что берём, что нет

Официальная политика (согласована с заказчиком): **antd — слой поведения, а не конструктор вёрстки.**
Оформление (цвета, шрифты, отступы, вид карточек и списков) — свои CSS-модули на токенах бренда.

| Слой | antd | свои CSS-модули |
|---|---|---|
| Поведение: фокус-трап, клавиатура, валидация, пагинация, сортировка, загрузка файлов | ✅ | ❌ |
| Оформление: цвета, шрифты, радиусы, отступы, «вид» блока | ❌ (только токены) | ✅ |

**Берём:** `Modal`, `Drawer`, `Form` + поля, `Table`, `Select`, `DatePicker`, `Upload`, `Segmented`, `Tabs`,
`Collapse`, `Checkbox/Radio/Switch`, `Tooltip/Popconfirm`, `message/notification`, `Spin`, `Pagination`,
`ConfigProvider` + `theme`.

**Не берём в новом коде:** `Typography` (→ `<p>`/`<h2>` + класс), `Flex`/`Space`/`Row`/`Col` (→ CSS в модуле),
`Card` (→ свой `.card`), `Image` (→ `<img>`), `List` (→ своя разметка), `Grid.useBreakpoint` (→ медиа-запросы).

Уже написанное на `Typography`/`Flex` не переписываем — трогаем только если рядом правим.

`ConfigProvider` **один** — в `src/main.jsx`, локаль и токены в `src/theme/antd.js`. Свои `ConfigProvider`
в страницах не добавлять (раньше их было три с локалью — новые `DatePicker` без обёртки показывали
английские месяцы).

## Стили и UI

### Паттерн-компоненты

Общие блоки страниц живут в `src/components/<Имя>/` и владеют своими стилями
(CSS-модуль), чтобы не тянуть глобальный `App.css`.

**Таблицы данных** (`src/components/DataTable/DataTable.module.css`) — общий слой
для «сырых» `<table>` (не antd): `.table`, `.headCell`, `.badge` + `.dot`.

- В ячейках не должно быть `style={{…}}`: в `/plannedOutages` каждый `<th>`
  повторял восемь свойств четыре раза, а `<td>` — `{ textAlign, padding }`.
- Цвет не заливает ячейку целиком: мощность и статус ЭЗС — точка `.dot` того же
  цвета, что станция на карте (`POWER_DOTS`), текст читаемый. Сплошные
  `#00ff00`/`#0000ff` давали контраст ниже AA и не совпадали с картой.
- Паддинги и типографику внутри `.text-area` задаёт глобальное правило
  `.text-area table td/th` — оно специфичнее классов модуля, и это нормально:
  модуль описывает только то, чего нет в общем слое (фон шапки, бейджи).

**`SideNav`** (`src/components/SideNav/`) — боковое меню раздела:

```jsx
<SideNav items={submenu} current={currentPage} onChange={setCurrentPage} />
```

- Пункты — `<button type="button">`, а не `<a onClick>` без `href`: такая ссылка
  не получает фокус с клавиатуры и не реагирует на Enter. Активный пункт —
  `aria-current="true"`. Внутри кнопки только phrasing-контент (`<span>`, не `<div>`).
- Оформление — старые классы `.link-block__*`; растяжку и `text-align` кнопке
  возвращает правило `button.link-block__link-row` в `App.css`.
- Используется на `/mainDirection`, `/technologicalConnection`, `/servicePassports`
  (раньше в каждом файле лежала своя копия списка на 20+ строк).

**`InfoCard`** (`src/components/InfoCard/`) — карточка-баннер (фото с затемнением
и заголовок поверх): `<InfoCard image={img} title="Контакт-центр" alt="Контакт-центр" />`.
Классы остались старыми (`.block-info__*`): на них завязаны сетка под карточкой
и 30 медиа-правил в `App.css`. `<picture>` внутри нужен — затемнение и скругление
нарисованы на `.block-info__wrap-img picture::before`.

**`QrCode`** (`src/components/QrCode/`) — все QR-коды сайта рисует antd `QRCode`:

```jsx
import QrCode from "../../components/QrCode/QrCode";

<QrCode value="https://t.me/Mosoblenergo24_bot" label="QR-код: подписаться в Telegram" />
```

- Картинок с QR (`src/img/**/qr*.png|svg`) больше нет и заводить их не нужно:
  раньше в `src/img/planned/YQR.svg`/`maxQR.svg` и др. было захардкожено содержимое,
  которое никто не мог прочитать глазами. Теперь адрес виден в коде страницы.
- `value` — то, что закодировано, `label` — текст для скринридера (`role="img"` на
  внешнем блоке, у самого svg нет ни текста, ни `<title>`).
- `type="svg"` — резкость при любом масштабе и в печати; `bgColor` белый плюс
  padding 16px вокруг — это «тихая зона», без неё сканеры теряют код на цветном фоне.
- `size` по умолчанию 168: с padding блок ровно 200px, поэтому продолжают работать
  старые правила вида `.vacancies__img { width: 200px }` / `{ display: none }` на телефоне.
  `className` вешается на **внешний** блок, оформление — на внутренний (иначе модуль
  перебивает `display: none` из `Custom.css` — специфичность одинаковая, порядок нет).

**`Cookie`** (`src/components/Cookie.jsx`) — плашка согласия:

- Две равные кнопки: «Согласен» (`cookie=Y`) и «Отклонить» (`cookie=N`). Плашка без
  кнопки отказа — согласие несвободное; так делать нельзя.
- Выбор живёт 30 дней, после любого из вариантов плашка не показывается
  (`if (cookies.cookie === "Y" || cookies.cookie === "N") return null`).

**`Accordion`** (`src/components/Accordion/`) — раскрывающийся блок:

```jsx
import Accordion from "../../components/Accordion/Accordion";

<Accordion title="Вопрос">…содержимое…</Accordion>
```

- Оформление — старые классы `.accordion-row*` из `App.css`, поведение — в компоненте.
- Заголовок — настоящая `<button>`: Enter/Space и Tab работают без JS-хелперов,
  есть `aria-expanded`, `aria-controls`, содержимое — `role="region"` с `aria-labelledby`.
- Высота считается по факту через `ResizeObserver` — не нужен запас «+1200 px» и клики
  по `classList.toggle`/`querySelector`. Ссылки внутри раскрытого блока не переключают блок.
- Стрелка рисуется инлайновым svg (`arrow` по умолчанию `true`). Старая разметка
  ссылалась на несуществующий символ `arrow-nav.svg#arrow-nav`, поэтому стрелок не было
  видно нигде; теперь они есть во всех аккордеонах. `arrow={false}` — только если
  стрелка действительно мешает.
- `onClick` вешать на внешний блок нельзя: клик по содержимому тоже переключал бы блок.

**`AsyncState`** (`src/components/AsyncState/`) — три состояния любого списка из CMS:

```jsx
<AsyncState loading={isLoading} error={loadError} empty={!items.length}
            emptyText="Новостей пока нет." onRetry={reload}>
  <Список />
</AsyncState>
```

Раньше при ошибке запроса список отрисовывался пустым — неотличимо от «данных нет».
Без `onRetry` кнопки «Повторить» нет. Текст ошибки — человеческий, не `error.message`.
Подключён на `/investors`, `/investors/:id`, `/filials`, `/filials/:id`, `/news2`,
`/informationDisclosures`, `/informationDisclosures/:id`, `/companyratings`, `/regulatoryLegalActs`,
`/productionPrograms`, `/chargingStations`, `/plannedOutages` (и плановые, и внеплановые).
Правило: новая страница со списком из CMS — сразу через `AsyncState`.

**Страница «Информация о компании»** (`/about`, `pages/About.jsx` + `About.module.css`) — текст прежний,
но разбит на блоки: крупный лид, тёмная плашка «Компания в цифрах» справа (2005 / 100 % /
AA+(RU) АКРА — два факта из текста страницы, рейтинг ведёт на `/creditRating`), история с навигацией
по разделу, нумерованный список направлений (01–10, две колонки) и документы через `DocLine`.
Двухколоночные блоки («текст + плашка») выровнены по центру (`align-items: center`).
Оформление своё, композицию портала не копируем. Мелкий брендовый текст (надзаголовки, номера) не красить в `--color-brand`:
оранжевый на белом даёт 3,2:1 и не проходит AA — бренд показывается чертой/крупным кеглем.

**Страница «Контакты и реквизиты»** (`/contact`, `pages/Contact.jsx` + `Contact.module.css`) — на своём
CSS-модуле, без antd-вёрстки: сетка карточек «телефон/почта», адреса с маршрутом на 2ГИС, список
почты филиалов с копированием адреса кнопкой и модалка «Реквизиты компании» (antd `Modal`) с
копированием каждого значения. Данные каналов связи и реквизиты — константы в начале файла (менять
только вместе с контентом, это публичные телефоны и банковские счета), почта филиалов — из Strapi
через `AsyncState`. Отдельной страницы `/requisites` больше нет (редирект на `/contact`), пункт меню
«Контакты» — обычная ссылка без подменю.

**`HeroCards`** (`src/components/HeroCards/`) — четыре карточки на первом экране главной (внутри
`.first-screen`, в `Header.jsx`). Два сервиса («Дополнительные услуги», «Внеплановые отключения») и два
предупреждения («Осторожно, мошенники», «Письма из США и ЕС не принимаются»): заголовок, суть в две
строки, кнопка «Подробнее» и значок справа в нижней строке. Полный текст — в antd `Modal`.
Раньше это были три белые плашки (классы `.creditRating`, красный `color: red` инлайном) и бегущая
строка, которая нарушала WCAG 2.2.2; бегущую строку и пустое синее поле `.containeruptariff` удалили.

- Значки — **свои SVG** в `src/img/hero-cards/`: плоская графика, оранжевая заливка `#e37021` + белые
  детали, `viewBox 0 0 64 64`. Светлые, поэтому рисуются только на тёмном: в карточке — без подложки,
  в модалке — в тёмном круге (`--color-surface-dark-2`). Растровые варианты не использовать:
  сгенерированные картинки «плывут» на 44 px.
- В карточке значок стоит в одной строке с кнопкой (`align-items: center`), а не у заголовка.
- Закрытие по Esc — `src/utils/useEscToClose.js` (antd слушает Esc только при фокусе внутри окна).

**Фон главной** (`src/img/hero-main.jpg`, 1920×1080) — `background-position: 30% 100%`, на
`max-width: 640px` — `70% 30%`: на узком экране в кадр попадает шкаф с автоматикой, а не каска
крупным планом. Подменяя фото, сохраняем палитру (синий + оранжевый) и проверяем контраст белого
заголовка по 90-му перцентилю фона (нужно ≥ 4,5:1).

**`DocList` / `DocLine`** (`src/components/DocList/`) — строка и список документов:

```jsx
import { DocLine } from "../../components/DocList/DocList";

<DocLine href={`${addressServer}${item.url}`} name={item.name} ext={item.ext} size={item.size} />
```

- `ext` — с точкой или без (`"pdf"`/`".pdf"`); если не передать, определится из имени/URL.
- `size` — **в килобайтах** (так его хранит Strapi). Вывод: `205 КБ`, от 1024 КБ — `МБ`.
- Формат файла **не дублируется словами** — он нарисован на иконке; для скринридера
  добавлена скрытая подпись `.visually-hidden`.
- Внешние адреса открываются в новой вкладке, локальные — с `download`.
- Список целиком: `<DocList items={[{ url, name, ext, size }]} />` — сам рисует `<ul>`
  и заглушку «Нет доступных файлов».

Старой разметки `<a className="doc-line">` на сайте **больше нет** — все 33 строки
переведены на `DocLine`, CSS-правила `.doc-line*` удалены из `App.css` и `Custom.css`.
Не возвращать: список документов всегда `DocLine`/`DocList`.

- Строки подряд без `<ul>` (в `.row-docs-age`) получают отступ через
  `.line + .line` в модуле; внутри `<ul>` отступ даёт `<li>`, поэтому правило
  не срабатывает и отступы не удваиваются.
- Внешняя ссылка (не файл, а НПА на стороннем сайте) — `DocLine` не подходит:
  он показывает размер файла. Для таких мест берутся классы модуля напрямую
  (пример — `TCNormativeDocuments.jsx`).

### Горизонтальный скролл: не парковать панели за краем экрана

Страница не должна ездить вправо ни на одной ширине (проверяет
`tests/layout.spec.js`: 6 маршрутов × 390/768/1024/1440).

- Скрытые через `opacity: 0` панели **остаются в раскладке** и растягивают страницу.
  Так было с поиском (`left: 100%`), с подсказкой у телефонов (`min-width: 360px`
  от правого края) и с мега-меню у правых пунктов шапки. Скрывать надо так, чтобы
  элемент не вылезал: уменьшать ширину/отступы или раскрывать в другую сторону,
  а не «спрятать за экран».
- `overflow-x: clip` на `html` проблему **не решает** (прокрутка остаётся) и лишь
  маскирует причину — не использовать как заглушку.
- Отступы шапки: боковой отступ пункта меню — переменная `--nav-item-pad`
  (37px, ≤1200px — 20px). От неё зависят отступ списка и позиция выпадающего
  подменю: уменьшать только её, иначе меню разъедется относительно пунктов.

### Широкие селекторы и `!important`

Старый `App.css` писался под конкретную вёрстку: правила вида `.text-area span`,
`.text-line h3`, `.post-text-area img` задают стили тегам **внутри контейнера**.
Такие правила неизбежно задевают antd-компоненты, вложенные в контент. Договорённость:

- Для контентных контейнеров (`.text-area`, `.text-block`, `.text-line`, `.post-text-area`,
  `.grid-list`, `.wrap-table`, `.image-content`, `.company-details__wrap`,
  `.subscription-block__wrapper`) широкие правила заканчиваются защитой
  `:not(:where([class*="ant-"], [class*="ant-"] *))` — правило работает на своём HTML,
  но не трогает antd-узлы и всё внутри них. `:where()` даёт нулевую специфичность,
  поэтому каскад остальных правил не меняется.
- Если antd-компонент нужен внутри `.text-area` и должен выглядеть «по-своему» — не
  усиливайте CSS, а **не используйте `Typography`**: обычные `<h3>`/`<h4>`/`<span>`
  получают стили контента, как и ожидается (так сделано в `MarkDownText`,
  `TwentyYears`, `ChargingStations`).
- `!important` в проекте не применяется. Единственное исключение — `.visually-hidden`
  (`position: absolute !important`, стандартный sr-only). Если кажется, что без
  `!important` не обойтись — почти всегда это порядок правил в файле или лишняя
  вложенность, а не «слабый» селектор.

### Модалка antd и полоса справа

При открытии **любого** antd-`Modal` (бот, реквизиты, форма) `@rc-component/portal`
(`useScrollLocker`) вставляет в `<head>` правило:

```css
html body { overflow-y: hidden; width: calc(100% - 15px); }
```

Он думает, что спрятал скроллбар, но на сайте прокручивается `html`, а не `body`
(`body, html { overflow-x: hidden }`), поэтому скроллбар остаётся, а `body` реально
становится на 15px уже: справа вылезала белая полоса и шапка с подвалом переставали
доходить до края окна. Лечится в `src/css/Custom.css` правилом `html body#app { width: auto }`
(`<body id="app">` в `index.html`): специфичность выше, чем у `html body`, `!important`
не нужен. Не удалять — иначе баг вернётся во всех модалках.

Вторая ловушка: antd закрывает `Modal` по Esc, только когда фокус внутри окна.
После клика по плавающей кнопке фокус остаётся на странице, и Esc молча не
работал — `ChatModal` вешает свой обработчик `keydown` (пропускает Esc, если
открыт `Popconfirm`).

### Особенность сброса: `* { display: block }`

`src/css/Normalize.css` содержит универсальное правило `* { padding: 0; border: 0;
margin: 0; display: block; outline: none }`. Отсюда два следствия:

- `display: block` у `<span>` — это **сброс**, а не ошибка вёрстки; старый контент на
  него опирается. Менять сброс нельзя.
- `outline: none` глушит фокусные рамки у всех элементов, поэтому видимый фокус
  задан отдельно в `Custom.css` через `:focus-visible` (оранжевая рамка 3px, на тёмном
  фоне — белая). Новые интерактивные элементы получают фокус автоматически.
- В `src/css/app/01-content.css` первый же блок задаёт `a, body, button, cite, input, li, p,
  select, span, textarea { font-size: 14px; font-family: Arial }`. То есть `<span>` **не наследует**
  кегль и шрифт родителя: если внутри заголовка нужен крупный `<span>`, задавайте
  `font: inherit` (или явные размеры) — иначе получите 14px Arial.

### Токены — единственный источник правды по палитре

`src/css/tokens.css` (подключается **первым** в `App.jsx`) объявляет CSS-переменные:
`--color-brand` (#e37021), `--color-link` (#0061aa), `--color-ink` (#3a4558),
`--color-text-muted` (#697080), `--color-border` (#767d8b), `--color-danger` (#df0f0f),
`--color-surface-*`, `--font-heading` / `--font-body`, `--container-max` / `--container-pad`,
радиусы. Для прозрачных вариантов — `--color-*-rgb` (`rgba(var(--color-brand-rgb), 0.2)`).

**Хардкодить hex в CSS и в `style={{}}` больше не нужно** — используйте `var(--...)`
(в inline-стилях React тоже работает). Все 444 вхождения брендовых цветов в CSS уже
переведены на токены; визуально страницы не изменились (проверено пиксельным сравнением).

Те же значения продублированы в `src/theme/antd.js` (`brandTokens` → тема antd): CSS не умеет
отдавать их в JS. **При смене палитры править оба файла.**

- Шрифт: локальный **Oswald** (`src/fonts/Oswald`) + системный стек из `src/index.css`.
- Основные стили — глобальные классы в `src/css/app/*.css`; точечные оверрайды — `Custom.css`.
  Для новых независимых компонентов предпочтительны `*.module.css`.
- `src/css/App.css` — **только `@import` частей** `src/css/app/01..12`. Раньше это был один файл
  на 12 000 строк; нарезан на непрерывные куски (скрипт `agentDialog/split-css.mjs`, в git не входит),
  поэтому порядок правил и каскад прежние. Имя файла — по преобладающей области
  (`header`, `footer`, `content`, `blocks`, `forms`, `pages`), в первой строке — ключевые классы:
  ищи нужный класс по `grep -l "\\.имя-класса" src/css/app/*.css`. Новые глобальные стили
  добавляй в подходящую часть, а не в конец `App.css`.
- `antd` v5 используется в Header/Cookie/формах; тема — через `theme.useToken()`.
- Анимации — `framer-motion`, галереи — `react-photo-album` / `yet-another-react-lightbox`,
  флипбук — `react-pageflip`, markdown — `markdown-to-jsx`, xlsx — с CDN sheetjs.
- Вёрстка должна оставаться рабочей на мобильных: Header рисует отдельное мобильное меню
  (второй проход по `mainMenu` в том же файле).

## SEO

- `src/seo/meta.js` — карта «маршрут → title/description/canonical» для всех страниц, плюс
  `canonicalAliases` (дубли-адреса вроде `/news2` → `/news`) и `setPageTitle(title)` для карточек.
- `src/components/RouteMeta/RouteMeta.jsx` подключён в `App.jsx` внутри `BrowserRouter`; на каждой
  смене пути обновляет `document.title`, `meta[name=description]`, `robots`, `og:*` и `link[rel=canonical]`.
- Новый раздел: добавить запись в `routesMeta` **и** адрес в `public/sitemap.xml`; служебные страницы —
  с `noindex: true` + `Disallow` в `public/robots.txt`.
- Карточки (новость, филиал, проект) уточняют title через `setPageTitle()` после загрузки данных из CMS.
- `index.html` (корень) — единственный HTML-шаблон: там метаданные по умолчанию, og-теги, `manifest.json`
  и стили виджетов госуслуг. `%PUBLIC_URL%` в Vite **не работает** — пути только абсолютные (`/favicon-32x32.png`).

## Тестовый стенд (согласование с заказчиком)

Ветки с правками показываются заказчику не на проде, а на тестовом стенде:
**https://mosobl.luxeivan.ru** — это сборка из текущей ветки.

- Сервер `192.168.1.65`, пользователь `werstakoff`, ключ `~/.ssh/bitrix_deploy`
  (sudo без пароля). На нём же в Docker крутится десяток других проектов —
  **их не трогать**: стенд сайта это просто статика, ни контейнеров, ни портов
  ему не нужно.
- nginx (на хосте, не в контейнере): `/etc/nginx/sites-available/mosobl.luxeivan.ru`,
  корень `/srv/mosobl/current`, SPA-фолбэк `try_files $uri /index.html`,
  сертификат Let's Encrypt (`certbot --nginx`, HTTP-01, продлевается сам).
  Стенд отдаётся с `X-Robots-Tag: noindex, nofollow` — чтобы копия прода не
  попала в поиск.
- Выкладка: `npm run deploy:test` (запускает `scripts/deploy-test.sh`) —
  собирает `dist/`, одним ssh-потоком заливает в `/srv/mosobl/releases/<дата>-<время>`
  и переставляет симлинк `current`. Хранятся три последних релиза.
- Откат: `ssh werstakoff@192.168.1.65 'ln -sfn /srv/mosobl/releases/<нужный> /srv/mosobl/current'`.
- Сервер ограничивает частоту новых ssh-подключений: быстрые повторы начинают
  отваливаться по таймауту. Поэтому выкладка идёт одним сеансом и с паузами,
  а `scp` для крупных файлов лучше не использовать.
- Сборка стенда — с продовыми адресами из `config.js` (в `.env` лежит только
  `POLZA_TOKEN`): стенд ходит в настоящие Strapi/ЖТН/n8n, иначе показывать
  заказчику нечего.

## Наследие CRA и известные ловушки

- Виджеты госуслуг инициализируются по событию `rendered`, которое `App.jsx` рассылает через
  `document.dispatchEvent` в `useEffect`. Не удалять этот эффект.
- `process.env.REACT_APP_*` в Vite **не работает** (обращение даёт `undefined`). Для новых переменных —
  `import.meta.env.VITE_*` и запись в `src/config.js` + `.env.example`.
- Мёртвый код почищен (P2-8): CRA-наследие (`index.js.old`, `reportWebVitals`), старые дубли страниц
  (`pages/consumers/AdditionalServices.jsx` на 5 900 строк, `pages/News.jsx`), Redux. Если файл нигде
  не импортируется — это повод удалить его, а не «оставить на всякий случай».
- `src/img` — ~49 МБ ассетов с хеш-именами и кириллицей в путях; не переименовывать и не «оптимизировать»
  без явного запроса (сломаются ссылки и git-история).
- Иконки для `/anti-corruption` сгенерированы (прозрачный PNG, палитра #E37021/#3A4558) и лежат в
  `src/img/anticorruption/`; размеры выровнены.
- `dist/`, `node_modules/`, `.playwright-cli/`, `agentDialog/`, `test-results/`, `playwright-report/` —
  локальные артефакты, в git не попадают (см. `.gitignore`).
- `console.log` в коде не оставлять: ошибки в `catch` — `console.error`, отладочные дампы удалять.

## Правила работы

- Перед правками — `git status`; коммиты делать осмысленными, сообщения по-русски (как в истории).
- Секреты (`.env`, токены, строки подключения) в git не коммитить и не выводить в чат.
- Не менять чужие каталоги вне этого проекта; общие вещи (`D:\tools\*`) не трогать.
- Контент и URL-структуру сайта согласовывать с заказчиком: это продакшн-сайт энергокомпании,
  цены/тарифы/документы/телефоны берутся только из CMS или из ТЗ, не придумывать.
- Правки в `Header.jsx` (1000+ строк), `App.css` (12k строк), `App.jsx` (все роуты) делать точечно,
  через уникальные фрагменты, а не переписыванием файла.
- После изменений минимум: `npm run build` (сборка должна проходить) + ручная проверка затронутых
  страниц в браузере на десктопе и мобильной ширине.

> git: github.com/luxeivan/site_mosobl_vite
