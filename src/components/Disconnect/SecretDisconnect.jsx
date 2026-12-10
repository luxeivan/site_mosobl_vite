import React, { useEffect, useState } from "react";
import { externalApi } from "../../api/client";
import dayjs from "../../utils/date";
import { endpoints } from "../../config";
import { motion } from "framer-motion";
import TopImage from "../../components/TopImage";
import { DatePicker } from "antd";
import styles from "./SecretDisconnect.module.css";

export default function SecretDisconnect() {
  const [disconnects, setDisconnects] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    dayjs().add(1, "day")
  );

  const plannedOutagesUrl = endpoints.jtnPlannedOutages;

  useEffect(() => {
    const selectedDateISO = dayjs(selectedDate).format("YYYY-MM-DD");

    externalApi
      .get(plannedOutagesUrl, {
        params: {
          date: selectedDateISO,
        },
      })
      .then((response) => {
        
        const rows = Array.isArray(response?.data?.data)
          ? response.data.data
          : [];

        const groupedData = rows.reduce((acc, item) => {
          const city =
            item.attributes.uzel_podklyucheniya.data.attributes.gorod.data.attributes.name.replace(
              /^г\s/,
              ""
            );

          let streets =
            item.attributes.uzel_podklyucheniya.data.attributes.uliczas.data
              .map(
                (street) =>
                  street.attributes.name + ` ` + street.attributes.comment
              )
              .join(", ");

          const cityPattern = new RegExp(
            `(ул\\.\\s*г\\s*${city},\\s*)|(г\\s*${city},\\s*)|(ул\\.\\s*г\\s*${city})|(г\\s*${city})`,
            "gi"
          );

          streets = streets.replace(cityPattern, "").trim();

          const comment = item.attributes.comment || "Без комментария";

          const begin = dayjs(item.attributes.begin).format(
            "DD.MM.YYYY (HH:mm"
          );

          const end = dayjs(item.attributes.end).format("HH:mm");

          const addedAt = dayjs(item.attributes.updatedAt).format(
            "DD.MM.YYYY HH:mm"
          );

          const addedAtTimestamp = dayjs(item.attributes.updatedAt).valueOf(); // время обновления в таймстамп

          const formattedDisconnect = {
            text: `${begin}-${end}) г. о. ${city}, ${streets}.${comment}`,
            addedAt,
            addedAtTimestamp,
          };

          if (!acc[city]) {
            acc[city] = [];
          }

          if (
            !acc[city].some((disconnect) => disconnect.text.includes(streets))
          ) {
            acc[city].push(formattedDisconnect);
          }

          return acc;
        }, {});

        setDisconnects(groupedData);
      })
      .catch((err) => {
        console.error(err);
      });
  }, [selectedDate, plannedOutagesUrl]);

  const prefix =
    "«Мособлэнерго» информирует о возможных плановых отключениях электроэнергии. На энергообъектах, обслуживаемых компанией, будут проводиться технические работы для повышения надежности электроснабжения потребителей.  Для обеспечения безопасного выполнения работ отключение электричества планируется:";

  const sufix =
    "По вопросам отключений и качества электроснабжения обращаться на «Горячую линию» АО «Мособлэнерго» по телефону 8(495) 99-500-99. Информацию об аварийных отключениях Вы найдете на сайте компании. АО «Мособлэнерго» - официальный сайт (mosoblenergo.ru).";

  const highlightStyle = {
    backgroundColor: "#FFA07A",
    animation: "blink 1s infinite",
  };

  const isToday = (timestamp) => {
    return dayjs().isSame(dayjs(timestamp), "day");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <TopImage title={" "} />

      <div style={{ whiteSpace: "pre-wrap", padding: "20px" }}>
        <div style={{ marginBottom: "20px" }}>
          <span style={{ fontWeight: 700 }}>Дата отключений: </span>

          <DatePicker
            value={selectedDate}
            onChange={(date) => setSelectedDate(date || dayjs())}
            allowClear={false}
            format="DD.MM.YYYY"
            aria-label="Дата отключений"
          />
        </div>

        {Object.keys(disconnects).length === 0 ? (
          <p>Нет запланированных отключений на выбранную дату.</p>
        ) : (
          Object.entries(disconnects).map(([city, disconnects]) => (
            <div
              key={city}
              style={{
                marginBottom: "20px",
                borderBottom: "1px solid #ddd",
                paddingBottom: "10px",
              }}
            >
              <h2>
                {`В городском округе ${city} ${dayjs(selectedDate).format(
                  "D MMMM"
                )} возможны плановые отключения электроэнергии`}
              </h2>

              <p>{prefix}</p>

              {disconnects.map((disconnect, index) => (
                <div
                  key={index}
                  style={{ display: "flex", alignItems: "center" }}
                >
                  <p
                    style={{
                      flex: 1,
                      marginRight: "10px",
                      ...(isToday(disconnect.addedAtTimestamp)
                        ? highlightStyle
                        : {}),
                    }}
                  >
                    {disconnect.text}
                  </p>

                  <span
                    style={{
                      color: "gray",
                      marginLeft: "10px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {disconnect.addedAt}
                  </span>
                </div>
              ))}

              <p>{sufix}</p>

              <button
                className={styles.button}
                onClick={() => {
                  let text = `В городском округе ${city} ${dayjs(selectedDate).format(
                    "D MMMM"
                  )} возможны плановые отключения электроэнергии\r\n\r\n`;

                  text = text + prefix + "\r\n\r\n";

                  disconnects.forEach((item) => {
                    text = text + item.text + "\r\n\r\n";
                  });

                  text = text + sufix;

                  navigator.clipboard.writeText(text);
                }}
              >
                Копировать в буфер
              </button>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
