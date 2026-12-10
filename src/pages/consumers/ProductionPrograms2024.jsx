import React, { useEffect, useState } from "react";
import MapView from "../../components/Map/MapView";
import { motion } from "framer-motion";
import TopImage from "../../components/TopImage";
import img37550ba6c53ac1236dc634e6c4f22cc1 from "../../img/37550ba6c53ac1236dc634e6c4f22cc1.jpg";
import { addressServer } from "../../config";
import { strapiGet } from "../../api/client";

export default function ProductionPrograms2024() {
  const [productionPrograms, setProductionPrograms] = useState([]);

  useEffect(() => {
    strapiGet(`/api/proizvodstvennye-programmies?populate=*&pagination[pageSize]=100`)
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
        title={"Производственные программы на 2024 год"}
      />
      <div className="page-grid__content" id="content">
        <div className="text-area">
          <MapView
            center={[55.754475, 37.621869]}
            zoom={8}
            markers={(productionPrograms || []).map((item, index) => ({
              id: index,
              coordinates: [item.latitude, item.longitude],
              hint: item.name,
              label: item.name,
              labelColor: "#e37021",
              popup: `<div>
                <p style="margin-bottom: 5px">Производственная программа ${item.name}</p>
                <a href="${addressServer}${item.file[0].url}" rel="noopener noreferrer" target="_blank">Посмотреть</a>
              </div>`,
            }))}
          />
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
        </div>
      </div>
    </motion.div>
  );
}
