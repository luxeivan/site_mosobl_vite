import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Modal } from "antd";
import styles from "./HeroCards.module.css";
import useEscToClose from "../../utils/useEscToClose";

// значки светлые (белый + оранжевый) — рисуются только на тёмном фоне,
// поэтому и в карточке, и в модалке они стоят в тёмном медальоне
import servicesIcon from "../../img/hero-cards/services.svg";
import outagesIcon from "../../img/hero-cards/outages.svg";
import fraudIcon from "../../img/hero-cards/fraud.svg";
import mailIcon from "../../img/hero-cards/mail.svg";

/**
 * Четыре карточки на первом экране: два сервиса и два предупреждения.
 *
 * Требование заказчика — эта информация должна быть видна сразу при открытии
 * сайта. Раньше это были три белые плашки на классах `.creditRating` с текстами
 * по 400–600 символов и красным заголовком «ВНИМАНИЕ МОШЕННИКИ!!!», а текст про
 * блокировку почты бежал бегущей строкой ниже. Теперь формат один: иконка,
 * заголовок, суть в две строки и «Подробнее» — полный текст открывается в
 * модальном окне, где есть место и абзацам, и кнопке действия.
 */
const CARDS = [
  {
    id: "services",
    icon: servicesIcon,
    title: "Дополнительные услуги",
    short:
      "Топографическая съёмка и техусловия — заявка через сервис «ВсеСети».",
    lead: "Платные услуги АО «Мособлэнерго»: топографическая съёмка участка, подготовка и согласование технических условий, проверка соответствия объектов электросетевого хозяйства.",
    paragraphs: [
      "Согласовать топографическую съёмку для подтверждения наличия или отсутствия инженерных сетей на территории земельного участка можно в электронном виде через сервис «ВсеСети» на Портале государственных и муниципальных услуг Московской области.",
      "Требования к организациям по защите объектов электросетевого хозяйства АО «Мособлэнерго» от механических повреждений при пересечении или параллельном следовании со строящимися объектами — в документе по ссылке ниже.",
    ],
    note: "Справки по поступившим заявкам и результатам их рассмотрения: 8 (495) 780-39-62, доб. 10-96.",
    action: {
      label: "Перейти на «ВсеСети»",
      href: "https://uslugi.mosreg.ru/services/20809?step=110530&target=66979&applicant=15267",
      external: true,
    },
    secondary: {
      label: "Требования к защите объектов (PDF)",
      href: "https://mosoblenergo.ru/back/uploads/123_b62382d23f.pdf",
      external: true,
    },
  },
  {
    id: "outages",
    icon: outagesIcon,
    title: "Внеплановые отключения",
    short:
      "Плановые работы и технарушения: адрес, время и причина отключения.",
    lead: "Сервис информирования населения о перерывах электроснабжения: плановые работы и технологические нарушения в сетях.",
    paragraphs: [
      "Укажите адрес — сервис покажет, попадает ли он в зону работ, на какое время отключение и по какой причине.",
      "Информация обновляется по мере поступления от филиалов. Если отключение затянулось, звоните в контактный центр: 8 (495) 99-500-99.",
    ],
    action: { label: "Узнать об отключениях", to: "/plannedOutages" },
  },
  {
    id: "fraud",
    icon: fraudIcon,
    title: "Осторожно, мошенники",
    short:
      "По телефону мы не спрашиваем паспорт, СНИЛС и коды из СМС.",
    lead: "Работники АО «Мособлэнерго» и наши представители НИКОГДА не запрашивают персональные данные по телефону.",
    paragraphs: [
      "Никто из сотрудников компании не спрашивает по телефону номер паспорта, СНИЛС, коды из СМС и не просит перевести деньги за «перерасчёт», «поверку счётчика» или «срочное подключение».",
      "Передача персональных данных возможна только в личном кабинете или в офисе при подаче заявок.",
      "Берегите себя и своих близких!",
    ],
    action: { label: "Контакты и реквизиты", to: "/contact" },
  },
  {
    id: "mail",
    icon: mailIcon,
    title: "Письма из США и ЕС не принимаются",
    short:
      "Домены gmail.com, outlook.com, yahoo.com блокируются по требованиям безопасности.",
    lead: "Для предотвращения угроз информационной безопасности компания блокирует доставку и приём писем от ряда доменов-отправителей.",
    paragraphs: [
      "Блокировка действует для доменов, страной происхождения которых являются США и страны Европейского союза: gmail.com, outlook.com, yahoo.com.",
      "Письма с этих адресов не дойдут до сотрудников и не получат ответа. Чтобы написать в компанию, используйте почту mail@mosoblenergo.ru или форму обратной связи на странице «Контакты и реквизиты».",
    ],
    action: { label: "Контакты и реквизиты", to: "/contact" },
    secondary: {
      label: "mail@mosoblenergo.ru",
      href: "mailto:mail@mosoblenergo.ru",
    },
  },
];

function CardAction({ action }) {
  if (!action) return null;
  if (action.to) {
    return (
      <Link className={styles.modalAction} to={action.to}>
        {action.label}
      </Link>
    );
  }
  return (
    <a
      className={styles.modalAction}
      href={action.href}
      {...(action.external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    >
      {action.label}
    </a>
  );
}

export default function HeroCards() {
  const [opened, setOpened] = useState(null);
  const close = () => setOpened(null);

  useEscToClose(Boolean(opened), close);

  return (
    <>
      <ul className={styles.cards}>
        {CARDS.map((card) => (
          <li className={styles.card} key={card.id}>
            <p className={styles.cardTitle}>{card.title}</p>
            <p className={styles.cardText}>{card.short}</p>
            <div className={styles.cardFoot}>
              <button
                type="button"
                className={styles.cardButton}
                onClick={() => setOpened(card)}
              >
                Подробнее
              </button>
              <span className={styles.cardBadge}>
                <img
                  className={styles.cardIcon}
                  src={card.icon}
                  alt=""
                  width="288"
                  height="288"
                  loading="eager"
                  decoding="async"
                />
              </span>
            </div>
          </li>
        ))}
      </ul>

      <Modal
        open={Boolean(opened)}
        onCancel={close}
        footer={null}
        width={760}
        destroyOnHidden
        className={styles.modal}
        title={null}
      >
        {opened && (
          <div className={styles.modalBody}>
            <div className={styles.modalHead}>
              <span className={styles.modalBadge}>
                <img
                  className={styles.modalIcon}
                  src={opened.icon}
                  alt=""
                />
              </span>
              <div className={styles.modalHeadText}>
                <h2 className={styles.modalTitle}>{opened.title}</h2>
                <p className={styles.modalLead}>{opened.lead}</p>
              </div>
            </div>

            {opened.paragraphs.map((paragraph) => (
              <p className={styles.modalText} key={paragraph}>
                {paragraph}
              </p>
            ))}

            {opened.note && <p className={styles.modalNote}>{opened.note}</p>}

            <div className={styles.modalActions}>
              <CardAction action={opened.action} />
              {opened.secondary && (
                <a
                  className={styles.modalSecondary}
                  href={opened.secondary.href}
                  {...(opened.secondary.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  {opened.secondary.label}
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
