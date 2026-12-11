import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Modal } from "antd";
import telIcon from "../img/contacts-icon2.svg";
import mailIcon from "../img/contacts-icon4.svg";
import pinIcon from "../img/contacts-icon1.svg";
import heroImage from "../img/heroes/contacts.webp";
import TopImage from "../components/TopImage";
import FeedbackForm from "../components/FeedbackForm/FeedbackForm";
import AsyncState from "../components/AsyncState/AsyncState";
import { strapiGet } from "../api/client";
import styles from "./Contact.module.css";

/**
 * Каналы связи. Номера и адреса — из ТЗ/рассылки, не выдумываем: это публичный
 * сайт энергокомпании. Меняются только вместе с контентом.
 */
const CONTACTS = [
  {
    id: "hotline",
    kind: "phone",
    label: "Горячая линия «Мособлэнерго»",
    value: "8 (495) 99-500-99",
    href: "tel:+74959950099",
    hint: "Круглосуточно, звонок по России бесплатный",
  },
  {
    id: "letters",
    kind: "phone",
    label: "Справки по письмам",
    value: "8 (495) 780-39-61",
    href: "tel:+74957803961",
    hint: "По обращениям, отправленным через форму и по почте",
  },
  {
    id: "general",
    kind: "mail",
    label: "По общим вопросам",
    value: "mail@mosoblenergo.ru",
    href: "mailto:mail@mosoblenergo.ru",
    hint: "Общие обращения и запросы",
  },
  {
    id: "services",
    kind: "mail",
    label: "Дополнительные услуги",
    value: "uslugi@mosoblenergo.ru",
    href: "mailto:uslugi@mosoblenergo.ru",
    hint: "Только вопросы по дополнительным услугам",
  },
];

const ADDRESSES = [
  {
    id: "office",
    name: "АО «Мособлэнерго»",
    text: "143421, Красногорский р-н, 26 км автодороги «Балтия», Бизнес Центр «RigaLand», строение 5, подъезд 3.",
    hint: "Аппарат управления",
  },
  {
    id: "cok",
    name: "ЦОК «Центральный»",
    text: "143421, Красногорский р-н, 26 км автодороги «Балтия», Бизнес Центр «RigaLand», строение 6, подъезд 4.",
    hint: "Центр обслуживания клиентов",
  },
];

/**
 * Реквизиты компании. Отдельной страницы нет — она открывается модалкой
 * с этой страницы; при изменении данных править только этот массив.
 */
const REQUISITES = [
  {
    id: "company",
    title: "Основные",
    items: [
      { label: "ИНН", value: "5032137342" },
      { label: "КПП", value: "502401001" },
      { label: "ОГРН", value: "1055006353478" },
      { label: "ОКПО", value: "78100576" },
      { label: "ОКТМО", value: "46628101" },
      {
        label: "Юридический адрес",
        value:
          "143421, Московская область, г.о. Красногорск, тер. Автодорога Балтия, км 26-й, д. 5 стр. 5/3, помещ. 2, ком. 1",
      },
      {
        label: "Адрес для корреспонденции",
        value:
          "143421, Московская область, г.о. Красногорск, тер. Автодорога Балтия, км 26-й, д. 5 стр. 5/3, помещ. 2, ком. 1",
      },
    ],
  },
  {
    id: "bank",
    title: "Банковские реквизиты",
    items: [
      { label: "Расчётный счёт", value: "40702810492000006024" },
      { label: "Банк", value: "Банк ГПБ (АО), г. Москва" },
      { label: "Корреспондентский счёт", value: "30101810200000000823" },
      { label: "БИК", value: "044525823" },
    ],
  },
  {
    id: "tp",
    title: "Для департамента технологических присоединений",
    items: [
      { label: "Расчётный счёт", value: "40602810500760000043" },
      {
        label: "Банк",
        value: "Филиал «Центральный» Банка ВТБ (ПАО), г. Москва",
      },
      { label: "Корреспондентский счёт", value: "30101810145250000411" },
      { label: "БИК", value: "044525411" },
    ],
  },
];

const ROUTE_BASE = "https://2gis.ru/search/";

function routeUrl(address) {
  return ROUTE_BASE + encodeURIComponent(address);
}

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch (error) {
      // в небезопасном контексте (http) буфер недоступен — адрес остаётся
      // обычной ссылкой mailto:, так что сценарий не ломается
      console.error("Не удалось скопировать адрес:", error);
    }
  };

  return (
    <button
      type="button"
      className={
        copied ? `${styles.copyButton} ${styles.copyButtonDone}` : styles.copyButton
      }
      onClick={handleCopy}
      aria-label={copied ? `Скопировано: ${label}` : `Скопировать: ${label}`}
    >
      <svg
        className={styles.copyIcon}
        viewBox="0 0 16 16"
        aria-hidden="true"
        focusable="false"
      >
        {copied ? (
          <path
            d="M2 8.5 6 12.5 14 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M5.5 5.5V3a1 1 0 0 1 1-1H13a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-2.5M3 5.5h6.5a1 1 0 0 1 1 1V13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </button>
  );
}

export default function Contact() {
  const [filials, setFilials] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [requisitesOpen, setRequisitesOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    setIsLoading(true);
    setLoadError("");
    strapiGet(`/api/filialies/?fields[0]=name&fields[1]=email`)
      .then((data) => {
        if (!alive) return;
        // филиал без адреса в списке бесполезен — такие записи пропускаем
        setFilials(
          (data.data || []).filter((item) => Boolean(item.email))
        );
      })
      .catch((error) => {
        console.error(error);
        if (!alive) return;
        setFilials([]);
        setLoadError(
          "Не удалось загрузить почту филиалов. Попробуйте обновить страницу чуть позже."
        );
      })
      .finally(() => {
        if (alive) setIsLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <TopImage image={heroImage} title={"Контакты и реквизиты"} />

      <div className={styles.page}>
        {/* --- Телефоны и почта --- */}
        <section className={styles.section} id="contact-ways">
          <h2 className={styles.sectionTitle}>Телефоны и электронная почта</h2>
          <p className={styles.sectionNote}>
            Горячая линия принимает звонки круглосуточно, письма — в любое время.
            Справки по уже отправленным обращениям — по второму номеру.
          </p>
          <ul className={styles.cards}>
            {CONTACTS.map((contact) => (
              <li className={styles.card} key={contact.id}>
                <img
                  className={styles.cardIcon}
                  src={contact.kind === "phone" ? telIcon : mailIcon}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <div className={styles.cardBody}>
                  <span className={styles.cardLabel}>{contact.label}</span>
                  <a
                    className={
                      contact.kind === "mail"
                        ? `${styles.cardValue} ${styles.cardValueMail}`
                        : styles.cardValue
                    }
                    href={contact.href}
                  >
                    {contact.value}
                  </a>
                  <span className={styles.cardHint}>{contact.hint}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* --- Адреса --- */}
        <section className={styles.section} id="contact-addresses">
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>Адреса и реквизиты</h2>
            <button
              type="button"
              className={styles.requisitesButton}
              onClick={() => setRequisitesOpen(true)}
            >
              Реквизиты компании
            </button>
          </div>
          <p className={styles.sectionNote}>
            Приём по предварительной записи. Схема проезда откроется на карте.
          </p>
          <div className={styles.cards}>
            {ADDRESSES.map((address) => (
              <div className={styles.addressCard} key={address.id}>
                <img
                  className={styles.cardIcon}
                  src={pinIcon}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <div className={styles.addressBody}>
                  <h3 className={styles.addressName}>{address.name}</h3>
                  <address className={styles.addressText}>
                    {address.text}
                  </address>
                  <span className={styles.cardHint}>{address.hint}</span>
                  <a
                    className={styles.routeLink}
                    href={routeUrl(`${address.name}, ${address.text}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Построить маршрут
                    <svg
                      className={styles.routeArrow}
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
                    <span className="visually-hidden">(откроется в новой вкладке)</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* --- Почта филиалов --- */}
        <section className={styles.section} id="contact-filials">
          <h2 className={styles.sectionTitle}>Почта филиалов</h2>
          <p className={styles.sectionNote}>
            Пишите напрямую в филиал, который обслуживает ваш адрес — так вопрос
            решится быстрее. Адрес можно скопировать одной кнопкой.
          </p>

          {isLoading || loadError || !filials.length ? (
            <AsyncState
              loading={isLoading}
              error={loadError}
              empty={!filials.length}
              emptyText="Почта филиалов пока не заполнена."
              onRetry={() => setReloadKey((key) => key + 1)}
            />
          ) : (
            <ul className={styles.filials}>
              {filials.map((item) => (
                <li className={styles.filial} key={item.id}>
                  <div className={styles.filialBody}>
                    <span className={styles.filialName}>{item.name}</span>
                    <a
                      className={styles.filialMail}
                      href={`mailto:${item.email}`}
                    >
                      {item.email}
                    </a>
                  </div>
                  <CopyButton value={item.email} label={`адрес почты «${item.name}»`} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* --- Написать нам --- */}
        <section id="contact-form">
          <div className={styles.cta}>
            <div className={styles.ctaText}>
              <h2 className={styles.ctaTitle}>Не нашли нужный контакт?</h2>
              <p className={styles.ctaNote}>
                Заполните форму — обращение зарегистрируют и ответят на указанную
                электронную почту.
              </p>
            </div>
            <div className={styles.ctaAction}>
              <FeedbackForm />
            </div>
          </div>
        </section>
      </div>

      <Modal
        open={requisitesOpen}
        onCancel={() => setRequisitesOpen(false)}
        title="Реквизиты компании"
        footer={null}
        width={720}
        className={styles.requisitesModal}
        centered
      >
        <p className={styles.modalNote}>
          АО «Мособлэнерго». Значение копируется кнопкой рядом с реквизитом.
        </p>
        {REQUISITES.map((group) => (
          <div className={styles.requisiteGroup} key={group.id}>
            <h3 className={styles.requisiteGroupTitle}>{group.title}</h3>
            <dl className={styles.requisiteList}>
              {group.items.map((item) => (
                <div className={styles.requisiteRow} key={item.label}>
                  <dt className={styles.requisiteLabel}>{item.label}</dt>
                  <dd className={styles.requisiteValue}>
                    <span className={styles.requisiteText}>{item.value}</span>
                    <CopyButton
                      value={item.value}
                      label={`${group.title}: ${item.label}`}
                    />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </Modal>
    </motion.div>
  );
}
