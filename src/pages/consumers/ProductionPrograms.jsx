import React, { useEffect, useState } from "react";
import { YMaps, Map, Placemark, ZoomControl } from "@pbe/react-yandex-maps";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import TopImage from "../../components/TopImage";
import img37550ba6c53ac1236dc634e6c4f22cc1 from "../../img/37550ba6c53ac1236dc634e6c4f22cc1.jpg";
import { addressServer } from "../../config";
import { strapiGet } from "../../api/client";

export default function ProductionPrograms() {
  const [productionPrograms, setProductionPrograms] = useState([]);

  useEffect(() => {
    strapiGet(`/api/programma-povysheniya-nadyozhnosti-elektrosnabzheniyas?populate=*&pagination[pageSize]=100`)
      .then((data) => {
        console.log(data);
        setProductionPrograms(
          data.data.sort((a, b) => {
            if (a.name < b.name) {
              return -1;
            }
            if (a.name > b.name) {
              return 1;
            }
            return 0;
          })
        );
      })
      .catch((err) => {
        console.log(err);
        setProductionPrograms([]);
      });
  }, []);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <TopImage
        image={img37550ba6c53ac1236dc634e6c4f22cc1}
        title={"Программа повышения надёжности электроснабжения"}
      />
      <div className="page-grid__content" id="content">
        <div className="text-area">
          <YMaps>
            <Map
              state={{
                center: [55.754475, 37.621869],
                zoom: 8,
                behaviors: ["scrollZoom", "drag"],
              }}
              className="yandex-map"
              modules={["geoObject.addon.balloon", "geoObject.addon.hint"]}
            >
              <ZoomControl />
              {productionPrograms?.map((item, index) => {
                return (
                  <Placemark
                    key={index}
                    geometry={{
                      type: "Point",
                      coordinates: [item.latitude, item.longitude],
                    }}
                    properties={{
                      balloonContent: `<div className="ballon-down">
                                            <p style="color: #000; margin-bottom: 5px">Производственная программа ${item.name}</p>
                                            <a href="${addressServer}${item.file[0].url}" rel="noopener noreferrer" target="_blank" >Посмотреть</a>
                                            </div>`,

                      iconContent: `${item.name}`,
                      hintContent: `${item.name}`,
                    }}
                    options={{
                      preset: "islands#orangeStretchyIcon",
                    }}
                  />
                );
              })}
            </Map>
          </YMaps>
          <ul
            style={{
              marginTop: "20px",

              columnWidth: "300px",
            }}
          >
            {productionPrograms?.map((item, index) => (
              <li style={{}} key={index}>
                <a
                  href={`${addressServer}${item.file[0].url}`}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {item.name}
                </a>
              </li>
            ))}
          </ul>
          <div
            style={{
              display: "flex",
              gap: "16px",
              flexWrap: "wrap",
              justifyContent: "center",
              marginTop: "30px",
            }}
          >
            <Link
              to="/productionPrograms2024"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: "180px",
                padding: "12px 20px",
                border: "1px solid #0061aa",
                borderRadius: "6px",
                color: "#0061aa",
                textDecoration: "none",
                fontWeight: 600,
              }}
            >
              Архив 2024 год
            </Link>
            <Link
              to="/productionPrograms2025"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: "180px",
                padding: "12px 20px",
                border: "1px solid #0061aa",
                borderRadius: "6px",
                color: "#0061aa",
                textDecoration: "none",
                fontWeight: 600,
              }}
            >
              Архив 2025 год
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
