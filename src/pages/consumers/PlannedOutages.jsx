import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import Disconnect from "../../components/Disconnect/Disconnect";
import TopImage from "../../components/TopImage";
import heroPlannedOutages from "../../img/heroes/plannedOutages.webp";
import AsyncState from "../../components/AsyncState/AsyncState";
import QrCode from "../../components/QrCode/QrCode";
import tableStyles from "../../components/DataTable/DataTable.module.css";
import alarm from "../../img/planned/alarm_alert_bell.svg";
import './PlannedOutages.css';
import { externalApi } from "../../api/client";
import { endpoints } from "../../config";
import dayjs from "../../utils/date";

const emergencyOutagesUrl = endpoints.jtnEmergencyOutages;

const COLLAPSED_ADDRESS_LIMIT = 260;

/**
 * Адреса приходят строкой вида «Васютинская ул., 3,5,7; Героя Кудряшова ул., з/у 3».
 * Браузер не переносит строку после запятой, поэтому перечисление номеров домов
 * становится одним «словом» в несколько сотен символов и растягивает колонку.
 * Вставляем <wbr> после запятых и точек с запятой — это невидимая точка переноса,
 * в отличие от пробела и U+200B она не попадает в скопированный текст.
 */
function AddressText({ text }) {
  const value = String(text ?? "");
  const parts = value.split(/(?<=[,;])/g);
  return parts.map((part, index) => (
    <React.Fragment key={index}>
      {part}
      <wbr />
    </React.Fragment>
  ));
}

export default function PlannedOutages() {
  const [disconnects, setDisconnects] = useState([]);
  const [countSubscriber, setCountSubscriber] = useState(null);
  const [expandedAddresses, setExpandedAddresses] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    setIsLoading(true);
    setLoadError("");
    externalApi.get(emergencyOutagesUrl)
      .then(res => {
        if (alive) setDisconnects(res.data.data || []);
      })
      .catch(err => {
        console.error(err);
        if (alive) {
          setDisconnects([]);
          setLoadError(
            "Сервис отключений временно недоступен. Попробуйте обновить страницу чуть позже."
          );
        }
      })
      .finally(() => {
        if (alive) setIsLoading(false);
      });

    externalApi.get(endpoints.subscribersCount)
      .then(res => {
        if (alive) setCountSubscriber(res.data.count);
      })
      .catch(err => console.error(err));

    return () => {
      alive = false;
    };
  }, [reloadKey]);

  const toggleAddress = (key) => {
    setExpandedAddresses((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <TopImage image={heroPlannedOutages} title={"Плановые отключения"} />
      <div className="page-grid__content">
        <div
          className="text-area creditRating"
          style={{
            margin: "0 auto",
            padding: "10px",
            flexDirection: "column",
            maxWidth: "100%",
            marginBottom: "40px",
          }}
        >
          <h2 style={{ marginBottom: "20px", color: "var(--color-danger)" }}>
            Внеплановые отключения
          </h2>
          {isLoading || loadError || disconnects.length < 1 ? (
            <AsyncState
              loading={isLoading}
              error={loadError}
              empty={disconnects.length < 1}
              emptyText="На данный момент отключений нет"
              onRetry={() => setReloadKey((key) => key + 1)}
            />
          ) : (
            <div className="table-container">
              <table className={tableStyles.table}>
                <thead>
                  <tr>
                    <th scope="col" className={tableStyles.headCell}>
                      Городской<br /> округ
                    </th>
                    <th scope="col" className={tableStyles.headCell}>
                      Улицы
                    </th>
                    <th scope="col" className={tableStyles.headCell}>
                      Дата и время <br />отключения
                    </th>
                    <th scope="col" className={tableStyles.headCell}>
                      Прогнозируемое <br />время включения <br />в течение (часов)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[...disconnects].sort((a, b) => {
                    const nameA = a.go?.toUpperCase(); // ignore upper and lowercase
                    const nameB = b.go?.toUpperCase(); // ignore upper and lowercase
                    if (nameA < nameB) {
                      return -1;
                    }
                    if (nameA > nameB) {
                      return 1;
                    }

                    // names must be equal
                    return 0;
                  }).map((item, index) =>
                    <tr key={index}>
                      <td data-label="Городской округ">{item.attributes.go}</td>
                      <td data-label="Улицы">
                        {String(item.attributes.addressDisconnected || "").length > COLLAPSED_ADDRESS_LIMIT ? (
                          <div className="outage-address">
                            <div className={expandedAddresses[index] ? "outage-address__text" : "outage-address__text outage-address__text_collapsed"}>
                              <AddressText text={item.attributes.addressDisconnected} />
                            </div>
                            <button
                              type="button"
                              className="outage-address__button"
                              onClick={() => toggleAddress(index)}
                            >
                              {expandedAddresses[index] ? "Свернуть" : "Показать полностью"}
                            </button>
                          </div>
                        ) : (
                          <AddressText text={item.attributes.addressDisconnected} />
                        )}
                      </td>
                      <td data-label="Дата и время отключения">{dayjs(item.attributes.dateDisconnected).format("DD.MM.YYYY, HH:mm")}</td>
                      <td data-label="Прогнозируемое время включения, часов">{item.attributes.durationSolution}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="subscription-block">
          <h2 style={{ marginBottom: "20px", textAlign: "center" }}>
            Плановые отключения
          </h2>
          <div className="planned-notification">
            <div className="planned-notification__area planned-notification__area_col">
              <div className="planned-notification__title-area">
                <img src={alarm} className="planned-notification__picture" alt="" loading="lazy" decoding="async"/>
                <h3 className="planned-notification__title">
                  Уведомления в Telegram о возможных плановых отключениях по
                  указанному адресу
                </h3>
              </div>
              <div className="planned-notification__text">
                <p>
                  Уважаемые потребители! АО «Мособлэнерго» предлагает вам
                  воспользоваться удобным способом получения информации о
                  возможных <span style={{ fontWeight: "700" }}>плановых</span> отключениях электроэнергии в сетях компании
                  через специальный{" "}
                  <a
                    style={{
                      color: "#0061aa",
                      textDecorationColor: "#85a0b5",
                      textDecorationLine: "underline",
                    }}
                    href="https://t.me/Mosoblenergo24_bot"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Telegram-бот
                  </a>{" "}
                </p>
                {countSubscriber &&
                  <p>На данный момент подписчиков: <span style={{ fontWeight: 600 }}>{countSubscriber}</span></p>
                }
                <p style={{ fontWeight: 600 }}>Подписывайтесь!</p>
              </div>
            </div>
            <div className="planned-notification__area">
              <div className="planned-notification__link-area">
                <QrCode
                  value="https://t.me/Mosoblenergo24_bot"
                  label="QR-код: подписаться на уведомления в Telegram"
                  className="planned-notification__qr"
                />
                <a
                  type="button"
                  className="planned-notification__link"
                  href="https://t.me/Mosoblenergo24_bot"
                  target="_blank" rel="noopener noreferrer"
                >
                  Перейти в Telegram
                </a>
              </div>
            </div>
            <div className="planned-notification__area">
              <div className="planned-notification__link-area">
                <QrCode
                  value="https://max.ru/mosoblenergo24"
                  label="QR-код: подписаться на уведомления в MAX"
                  className="planned-notification__qr"
                />
                <a
                  type="button"
                  className="planned-notification__link"
                  href="https://max.ru/mosoblenergo24"
                  target="_blank" rel="noopener noreferrer"
                >
                  Перейти в MAX
                </a>
              </div>
            </div>
          </div>
          <Disconnect />
          <div className="text-area">
            <p>
              Актуальную информацию о плановых отключениях можно получить в
              соцсетях компании:
            </p>
            <ul>
              <li>
                <a
                  href="https://max.ru/mosoblenergo24"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  https://max.ru/mosoblenergo24
                </a>
              </li>
              <li>
                <a
                  href="https://vk.com/mosoblenergo24"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  https://vk.com/mosoblenergo24
                </a>
              </li>
              <li>
                <a
                  href="https://ok.ru/mosoblenergo24"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  https://ok.ru/mosoblenergo24
                </a>
              </li>
              <li>
                <a
                  href="https://t.me/mosoblenergo24"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  https://t.me/mosoblenergo24
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
