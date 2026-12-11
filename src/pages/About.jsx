import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { DocLine } from "../components/DocList/DocList";
import TopImage from "../components/TopImage";
import { addressServer } from "../config";
import img37550ba6c53ac1236dc634e6c4f22cc1 from "../img/37550ba6c53ac1236dc634e6c4f22cc1.jpg";
import styles from "./About.module.css";

/**
 * Текст и перечень направлений — прежние, с этой же страницы. Разбиты на блоки
 * по смыслу: создание компании → зачем создавали и что сегодня → направления.
 */
const INTRO =
  "Акционерное общество «Московская областная энергосетевая компания» создано на основании постановления Правительства Московской области от 19.07.2005 № 456/26 «Об участии Московской области в создании открытого акционерного общества «Московская областная энергосетевая компания». АО «Мособлэнерго» учреждено в соответствии с Федеральным законом «Об акционерных обществах», Гражданским кодексом Российской Федерации и иными нормативными правовыми актами Российской Федерации, регулирующими деятельность хозяйственных обществ, и зарегистрировано в качестве юридического лица 07 ноября 2005 года.";

const HISTORY = [
  "Создание АО «Мособлэнерго» в 2005 году со 100-процентным участием в уставном капитале Московской области было вызвано необходимостью решить накопившиеся проблемы в региональном электроснабжении, такие как дефицит электрической мощности, снижение надежности электроснабжения потребителей, высокий уровень потерь при передаче электрической энергии.",
  "Сегодня АО «Мособлэнерго» является одной из крупнейших энергосетевых компаний региона, которая обеспечивает потребности экономики в передающих мощностях, является надежным партнером государственных органов исполнительной власти Московской области и органов местного самоуправления в планировании и реализации программ территориального развития Московской области, добросовестным налогоплательщиком и работодателем.",
];

/**
 * «Паспорт» компании: два первых факта — из текста этой же страницы,
 * рейтинг — со страницы `/creditRating` (АКРА, АА+(RU), прогноз «Стабильный»).
 */
const PASSPORT = [
  { value: "2005", label: "год создания компании" },
  { value: "100 %", label: "акций — у Московской области" },
  {
    value: "AA+(RU)",
    label: "кредитный рейтинг АКРА, прогноз «Стабильный»",
    link: "/creditRating",
  },
];

const DIRECTIONS = [
  "Оказание услуг по передаче электроэнергии;",
  "Технологическое присоединение энергопринимающих устройств (энергетических установок) юридических и физических лиц к электрическим сетям Общества;",
  "Обеспечение надежности и бесперебойности энергоснабжения, обеспечение энергобезопасности;",
  "Повышение качества обслуживания, обеспечение удовлетворенности потребителей;",
  "Обеспечение доступности инфраструктуры и создание условий для экономического роста;",
  "Повышение эффективности функционирования электросетевого комплекса;",
  "Реализация программы консолидации электросетевых активов на территории Московской области (в том числе бесхозяйных сетей);",
  "Повышение уровня корпоративного управления;",
  "Обеспечение рациональной организации труда производственного персонала, повышение его лояльности;",
  "Снижение рисков травматизма персонала и сторонних лиц на объектах электросетевого комплекса.",
];

/** Дальше по разделу «О компании» — те же пункты, что в меню. */
const SECTION_LINKS = [
  { title: "Миссия компании", link: "/mission" },
  { title: "Цели и задачи", link: "/goals" },
  { title: "Основные направления деятельности", link: "/mainDirection" },
  { title: "Сертификаты и лицензии", link: "/certs" },
  { title: "Кредитный рейтинг", link: "/creditRating" },
  { title: "Раскрытие информации", link: "/informationDisclosures" },
];

export default function About() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <TopImage
        image={img37550ba6c53ac1236dc634e6c4f22cc1}
        title={"Информация о компании"}
      />

      <div className={styles.page}>
        {/* --- О компании: кто мы и паспорт компании --- */}
        <section className={styles.intro}>
          <div className={styles.introText}>
            <span className={styles.eyebrow}>С 2005 года</span>
            <h2 className={styles.lead}>
              Московская областная энергосетевая компания
            </h2>
            <p className={styles.text}>{INTRO}</p>
          </div>

          <aside className={styles.passport} aria-label="Компания в цифрах">
            <h3 className={styles.passportTitle}>Компания в цифрах</h3>
            <dl className={styles.passportList}>
              {PASSPORT.map((item) => (
                <div className={styles.passportRow} key={item.label}>
                  <dt className={styles.passportLabel}>
                    {item.link ? (
                      <Link className={styles.passportLink} to={item.link}>
                        {item.label}
                        <svg
                          className={styles.asideArrow}
                          viewBox="0 0 12 12"
                          aria-hidden="true"
                          focusable="false"
                        >
                          <path
                            d="M2 10 10 2M4 2h6v6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </Link>
                    ) : (
                      item.label
                    )}
                  </dt>
                  <dd className={styles.passportValue}>{item.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </section>

        {/* --- История: зачем создавали и что сегодня --- */}
        <section className={styles.section}>
          <div className={styles.history}>
            <div className={styles.historyText}>
              <span className={styles.eyebrow}>История</span>
              <h2 className={styles.sectionTitle}>
                Зачем компанию создавали и чем она живёт сегодня
              </h2>
              {HISTORY.map((paragraph) => (
                <p className={styles.text} key={paragraph.slice(0, 40)}>
                  {paragraph}
                </p>
              ))}
            </div>

            <nav className={styles.aside} aria-label="Раздел «О компании»">
              <h3 className={styles.asideTitle}>Ещё в разделе</h3>
              <ul className={styles.asideList}>
                {SECTION_LINKS.map((item) => (
                  <li key={item.link}>
                    <Link className={styles.asideLink} to={item.link}>
                      {item.title}
                      <svg
                        className={styles.asideArrow}
                        viewBox="0 0 12 12"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path
                          d="M2 10 10 2M4 2h6v6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </section>

        {/* --- Направления деятельности --- */}
        <section className={styles.section}>
          <span className={styles.eyebrow}>Чем занимаемся</span>
          <h2 className={styles.sectionTitle}>
            Основные направления деятельности
          </h2>
          <ol className={styles.directions}>
            {DIRECTIONS.map((item) => (
              <li className={styles.direction} key={item.slice(0, 32)}>
                {item}
              </li>
            ))}
          </ol>
          <Link className={styles.moreLink} to="/mainDirection">
            Подробнее о направлениях деятельности
            <svg
              className={styles.asideArrow}
              viewBox="0 0 12 12"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M2 10 10 2M4 2h6v6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </section>

        {/* --- Документы --- */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Документы</h2>
          <div className={styles.docs}>
            <DocLine
              href={`${addressServer}/uploads/Politika_obrabotki_personalnyh_dannyh_e5625323fd.pdf`}
              name="Политика обработки персональных данных АО «Мособлэнерго»"
              ext="pdf"
              size={4096}
            />
            <DocLine
              href={`${addressServer}/uploads/Prezentacziya1_409dd8cb05.pdf`}
              name="Политика в области качества"
              ext="pdf"
              size={1024}
            />
          </div>
        </section>
      </div>
    </motion.div>
  );
}
