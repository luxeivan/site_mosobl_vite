import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import Disconnect from "../../components/Disconnect/Disconnect";
import TopImage from "../../components/TopImage";
import telegramQR from "../../img/planned/YQR.svg";
import maxQR from "../../img/planned/maxQR.svg";
import alarm from "../../img/planned/alarm_alert_bell.svg";
import './PlannedOutages.css';
import { externalApi } from "../../api/client";
import { endpoints } from "../../config";
import dayjs from "../../utils/date";

const emergencyOutagesUrl = endpoints.jtnEmergencyOutages;

const COLLAPSED_ADDRESS_LIMIT = 260;

export default function PlannedOutages() {
  const [disconnects, setDisconnects] = useState([]);
  const [countSubscriber, setCountSubscriber] = useState(null);
  const [expandedAddresses, setExpandedAddresses] = useState({});

  useEffect(() => {
    externalApi.get(emergencyOutagesUrl)
      .then(res => setDisconnects(res.data.data))
      .catch(err => console.error(err));

    externalApi.get(endpoints.subscribersCount)
      .then(res => setCountSubscriber(res.data.count))
      .catch(err => console.error(err));
  }, []);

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
      <TopImage
        // image={img1327b1c06a19e1362c9d6bc894981c97}
        title={"Плановые отключения"}
      />
      <div className="page-grid__content" id="content">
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
          <h2 style={{ marginBottom: "20px", color: "red" }}>
            Внеплановые отключения
          </h2>
          {disconnects.length < 1 && <h3>На данный момент отключений нет</h3>}
          {disconnects.length > 0 && (
            <div className="table-container">
              <table style={{ maxWidth: "200%" }}>
                <thead>
                  <tr>
                    <th scope="col" style={{
                      textAlign: "center",
                      padding: "10px",
                      backgroundColor: "#f2f2f2",
                      fontWeight: "bold",
                      fontSize: "1rem",
                      verticalAlign: "middle" /* Добавляем это свойство */
                    }}>
                      Городской<br /> округ
                    </th>
                    <th scope="col" style={{
                      textAlign: "center",
                      padding: "10px",
                      backgroundColor: "#f2f2f2",
                      fontWeight: "bold",
                      fontSize: "1rem",
                      verticalAlign: "middle" /* Добавляем это свойство */
                    }}>
                      Улицы
                    </th>
                    <th scope="col" style={{
                      textAlign: "center",
                      padding: "10px",
                      backgroundColor: "#f2f2f2",
                      fontWeight: "bold",
                      fontSize: "1rem",
                      verticalAlign: "middle" /* Добавляем это свойство */
                    }}>
                      Дата и время <br />отключения
                    </th>
                    <th scope="col" style={{
                      textAlign: "center",
                      padding: "10px",
                      backgroundColor: "#f2f2f2",
                      fontWeight: "bold",
                      fontSize: "1rem",
                      verticalAlign: "middle" /* Добавляем это свойство */
                    }}>
                      Прогнозируемое <br />время включения <br />в течение (часов)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {disconnects.sort((a, b) => {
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
                      <td style={{ textAlign: "center", padding: "10px" }}>{item.attributes.go}</td>
                      <td style={{ textAlign: "center", padding: "10px" }}>
                        {String(item.attributes.addressDisconnected || "").length > COLLAPSED_ADDRESS_LIMIT ? (
                          <div className="outage-address">
                            <div className={expandedAddresses[index] ? "outage-address__text" : "outage-address__text outage-address__text_collapsed"}>
                              {item.attributes.addressDisconnected}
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
                          item.attributes.addressDisconnected
                        )}
                      </td>
                      <td style={{ textAlign: "center", padding: "10px" }}>{dayjs(item.attributes.dateDisconnected).format("DD.MM.YYYY, HH:mm")}</td>
                      <td style={{ textAlign: "center", padding: "10px" }}>{item.attributes.durationSolution}</td>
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
                <img
                  src={telegramQR}
                  alt="QR-код: подписаться на уведомления в Telegram"
                  className="planned-notification__qr"
                  loading="lazy"
                  decoding="async"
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
                <img
                  src={maxQR}
                  alt="QR-код: подписаться на уведомления в MAX"
                  className="planned-notification__qr"
                  loading="lazy"
                  decoding="async"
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
