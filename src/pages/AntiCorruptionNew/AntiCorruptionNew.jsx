import React from "react";
import { motion } from "framer-motion";
import { addressServer } from "../../config";
import TopImage from "../../components/TopImage";
import Container1600 from "../../components/Container1600";
import heroImage from "../../img/645bacfd778f59d52bde903ed23400dd.jpg";
import pdfIcon from "../../img/pdf.svg";
import iconFacts from "../../img/anticorruption/facts-corruption.png";
import iconProcurement from "../../img/anticorruption/procurement.png";
import iconBribe from "../../img/anticorruption/bribe.png";
import iconAbuse from "../../img/anticorruption/abuse.png";
import iconDamage from "../../img/anticorruption/damage.png";
import iconPhone from "../../img/anticorruption/phone.png";
import iconMail from "../../img/anticorruption/mail.png";
import styles from "./AntiCorruptionNew.module.css";

const PHONE_TEXT = "8 (495) 780-39-62";
const PHONE_EXTRA = "доб. 3336, 3339";
const PHONE_HREF = "tel:+74957803962";
const EMAIL = "sb@mosoblenergo.ru";

const violations = [
  {
    icon: iconFacts,
    title: "Факты коррупции и хищений",
    text: "О готовящихся или совершившихся фактах коррупции, мошенничества, хищений и других угрозах безопасности людей и объектов.",
  },
  {
    icon: iconProcurement,
    title: "Закупочные процедуры",
    text: "О нарушениях при проведении закупочных процедур в АО «Мособлэнерго».",
  },
  {
    icon: iconAbuse,
    title: "Злоупотребление полномочиями",
    text: "О злоупотреблениях служебным положением, превышении полномочий и фактах вымогательства при технологическом присоединении.",
  },
  {
    icon: iconDamage,
    title: "Ущерб и репутация",
    text: "О совершении иных действий, которые наносят материальный ущерб или причиняют вред деловой репутации компании.",
  },
];

const corruptionDocs = [
  {
    name: "Памятка «Что нужно знать о коррупции?»",
    meta: "pdf, 1 МБ",
    href: `${addressServer}/uploads/846ab2624384624e15d406bfa509493c_compressed_64f929ccf4.pdf?updated_at=2022-10-28T11:19:26.393Z`,
  },
  {
    name: "Антикоррупционная политика АО «Мособлэнерго»",
    meta: "pdf, 5,4 МБ",
    href: `${addressServer}/uploads/Antikorrupczionnaya_politika_AO_Mosoblenergo_6a0ae390ad.pdf`,
  },
  {
    name: "Антикоррупционные стандарты АО «Мособлэнерго»",
    meta: "pdf, 205 КБ",
    href: `${addressServer}/uploads/Antikorrupczionnye_standarty_AO_Mosoblenergo_7271b39359.pdf`,
  },
];

const antiterrorDocs = [
  {
    name: "Памятка работнику АО «Мособлэнерго» / гражданину при совершении террористического акта с применением химических и отравляющих веществ",
    meta: "pdf, 126 КБ",
    href: `${addressServer}/uploads/d795d364887f3cf09a4b919d12bdb3a5_compressed_eda29f5cdd.pdf?updated_at=2022-10-28T11:19:25.991Z`,
  },
  {
    name: "Памятка работнику АО «Мособлэнерго» / гражданину при обнаружении подозрительного предмета, который может оказаться взрывным устройством, а также при захвате в заложники и получении информации о готовящемся террористическом акте",
    meta: "pdf, 118 КБ",
    href: `${addressServer}/uploads/b29330c4733153e1db70e06af28b0944_compressed_d299ff6d67.pdf?updated_at=2022-10-28T11:19:25.812Z`,
  },
];

const reportTopics = [
  { icon: iconFacts, title: "Факты коррупции и мошенничества" },
  { icon: iconProcurement, title: "Нарушения в закупках" },
  { icon: iconBribe, title: "Коммерческий подкуп" },
  { icon: iconAbuse, title: "Злоупотребления и превышение полномочий" },
  { icon: iconDamage, title: "Ущерб и вред репутации" },
];

const faqCards = [
  {
    num: "01",
    title: "Что такое коррупция?",
    text: "Согласно ФЗ № 273 «О противодействии коррупции», коррупцией признаются следующие действия:",
    list: [
      "злоупотребление полномочиями и положением",
      "дача и получение взятки",
      "коммерческий подкуп",
      "иное незаконное использование положения ради выгоды",
    ],
    note: "Выгода может быть в виде денег, имущества, прав или услуг.",
    footer: "Федеральный закон № 273-ФЗ от 25.12.2008",
  },
  {
    num: "02",
    title: "Ответственность и штрафы",
    text: "Уголовный кодекс РФ предусматривает строгое наказание:",
    penalties: [
      ["Получение взятки (ст. 290 УК РФ)", "Штраф до 5 млн ₽ или до 15 лет лишения свободы"],
      ["Дача взятки (ст. 291 УК РФ)", "Штраф до 4 млн ₽ или до 15 лет лишения свободы"],
      ["Посредничество (ст. 291.1 УК РФ)", "Штраф до 3 млн ₽ или до 12 лет лишения свободы"],
      ["Мелкая взятка до 10 тыс. ₽ (ст. 291.2)", "Штраф до 1 млн ₽ или до 3 лет лишения свободы"],
    ],
    footer: "Уголовный кодекс Российской Федерации",
  },
  {
    num: "03",
    title: "Как избежать наказания?",
    text: "Лицо, давшее взятку или совершившее посредничество, освобождается от уголовной ответственности, если:",
    ordered: [
      "активно способствовало раскрытию преступления",
      "имело место вымогательство взятки",
      "добровольно сообщило о преступлении в органы",
    ],
    footer: "Добровольное сообщение освобождает от ответственности",
  },
  {
    num: "04",
    title: "Куда сообщить о фактах?",
    text: "Вы можете остановить коррупцию и помочь сохранить репутацию компании:",
    contacts: true,
    footer: "Не молчи, если знаешь! • АО «Мособлэнерго»",
  },
];

function DocCard({ name, meta, href }) {
  return (
    <li>
      <a
        className={styles.docCard}
        href={href}
        download=""
        rel="noopener noreferrer"
        target="_blank"
      >
        <img className={styles.docIcon} src={pdfIcon} alt="" loading="lazy" decoding="async"/>
        <span>
          <span className={styles.docName}>{name}</span>
          <span className={styles.docMeta}>{meta}</span>
        </span>
      </a>
    </li>
  );
}

export default function AntiCorruptionNew() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <TopImage
        image={heroImage}
        title={"Антикоррупционная деятельность"}
      />

      <Container1600>
        <div className={styles.page}>
          <section className={styles.intro}>
            <p className={styles.introLead}>Уважаемые посетители!</p>
            <p className={styles.introText}>
              Обеспечение безопасности энергетических объектов и работников
              компании, антикоррупционная и антитеррористическая деятельность, а
              также обеспечение экономической и информационной безопасности
              являются одними из важнейших задач АО «Мособлэнерго». Если Вам
              стало известно о нарушениях или угрозах безопасности — сообщите
              нам, конфиденциальность гарантируем.
            </p>
          </section>

          <section className={styles.section}>
            <header className={styles.sectionHead}>
              <h2 className={`${styles.h2} ${styles.h2Accent}`}>
                Мы против коррупции
              </h2>
              <p className={styles.sectionLead}>
                Сообщите, если Вам стало известно о нарушениях или угрозах
                безопасности АО «Мособлэнерго»:
              </p>
            </header>

            <div className={styles.reportLayout}>
              <ul className={styles.reportGrid}>
                {violations.map((item) => (
                  <li className={styles.reportCard} key={item.title}>
                    <h3 className={styles.reportCardTitle}>{item.title}</h3>
                    <p className={styles.reportCardText}>{item.text}</p>
                  </li>
                ))}
              </ul>

              <aside className={styles.hotline}>
                <p className={styles.hotlineLabel}>
                  Просим незамедлительно сообщить
                </p>
                <a className={styles.hotlinePhone} href={PHONE_HREF}>
                  {PHONE_TEXT}
                </a>
                <p className={styles.hotlineExtra}>{PHONE_EXTRA}</p>
                <div className={styles.hotlineDivider} />
                <p className={styles.hotlineNote}>
                  Или напишите нам — каждое обращение проверяется, анонимность и
                  конфиденциальность гарантируем.
                </p>
                <a className={styles.hotlineEmail} href={`mailto:${EMAIL}`}>
                  <img src={iconMail} alt="" loading="lazy" decoding="async" width={512} height={512}/>
                  {EMAIL}
                </a>
              </aside>
            </div>

            <ul className={styles.docsGrid}>
              {corruptionDocs.map((doc) => (
                <DocCard key={doc.name} {...doc} />
              ))}
            </ul>
          </section>

          <section className={styles.section}>
            <header className={styles.sectionHead}>
              <h2 className={styles.h2}>
                Антитеррористическая деятельность
              </h2>
              <p className={styles.sectionLead}>
                Памятки по поведению работников и граждан при угрозе
                террористического акта.
              </p>
            </header>
            <ul className={styles.docsGrid}>
              {antiterrorDocs.map((doc) => (
                <DocCard key={doc.name} {...doc} />
              ))}
            </ul>
          </section>

          <section className={styles.section}>
            <header className={styles.sectionHead}>
              <h2 className={styles.h2}>
                Сообщи о коррупции и нарушениях в АО «Мособлэнерго»
              </h2>
            </header>

            <div className={styles.reportContent}>
              <div className={styles.reportLeft}>
                <ul className={styles.topicGrid}>
                  {reportTopics.map((topic) => (
                    <li className={styles.topic} key={topic.title}>
                      <img
                        className={styles.topicIcon}
                        src={topic.icon}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                      <span className={styles.topicTitle}>{topic.title}</span>
                    </li>
                  ))}
                </ul>

                <div className={styles.contactCard}>
                  <p className={styles.contactCardTitle}>Как сообщить?</p>
                  <div className={styles.contactRow}>
                    <div className={styles.contactItem}>
                      <img
                        className={styles.contactIcon}
                        src={iconPhone}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        width={512}
                        height={512}
                      />
                      <span>
                        <span className={styles.contactLabel}>
                          По телефону
                        </span>
                        <a className={styles.contactValue} href={PHONE_HREF}>
                          {PHONE_TEXT}
                        </a>
                        <span className={styles.contactHint}>
                          {PHONE_EXTRA}
                        </span>
                      </span>
                    </div>
                    <div className={styles.contactItem}>
                      <img
                        className={styles.contactIcon}
                        src={iconMail}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        width={512}
                        height={512}
                      />
                      <span>
                        <span className={styles.contactLabel}>По e-mail</span>
                        <a
                          className={styles.contactValue}
                          href={`mailto:${EMAIL}`}
                        >
                          {EMAIL}
                        </a>
                        <span className={styles.contactHint}>
                          ФИО, e-mail, тема, сообщение
                        </span>
                      </span>
                    </div>
                  </div>
                  <span className={styles.slogan}>Не молчи, если знаешь!</span>
                </div>
              </div>

              <ul className={styles.faqGrid}>
                {faqCards.map((card) => (
                  <li className={styles.faqCard} key={card.num}>
                    <span className={styles.faqNum}>{card.num}</span>
                    <h3 className={styles.faqTitle}>{card.title}</h3>
                    <p className={styles.faqText}>{card.text}</p>

                    {card.list && (
                      <ul className={styles.faqList}>
                        {card.list.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}

                    {card.note && (
                      <p className={styles.faqNote}>{card.note}</p>
                    )}

                    {card.penalties && (
                      <ul className={styles.penaltyList}>
                        {card.penalties.map(([label, value]) => (
                          <li key={label}>
                            <span className={styles.penaltyLabel}>{label}</span>
                            <span className={styles.penaltyValue}>{value}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {card.ordered && (
                      <ol className={styles.faqOrdered}>
                        {card.ordered.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ol>
                    )}

                    {card.contacts && (
                      <ul className={styles.penaltyList}>
                        <li>
                          <span className={styles.penaltyLabel}>
                            Телефон горячей линии
                          </span>
                          <a
                            className={styles.penaltyLink}
                            href={PHONE_HREF}
                          >
                            {PHONE_TEXT}, {PHONE_EXTRA}
                          </a>
                        </li>
                        <li>
                          <span className={styles.penaltyLabel}>E-mail</span>
                          <a
                            className={styles.penaltyLink}
                            href={`mailto:${EMAIL}`}
                          >
                            {EMAIL}
                          </a>
                        </li>
                        <li>
                          <span className={styles.penaltyLabel}>
                            Прокуратура Московской области
                          </span>
                          <a
                            className={styles.penaltyLink}
                            href="https://mosoblproc.ru"
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            mosoblproc.ru — «Написать обращение»
                          </a>
                        </li>
                      </ul>
                    )}

                    <span className={styles.faqFooter}>{card.footer}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </Container1600>
    </motion.div>
  );
}
