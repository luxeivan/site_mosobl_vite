import React, { useEffect, useState } from "react";
import { DocLine } from "../../../components/DocList/DocList";
import { addressServer } from "../../../config";
import { motion } from "framer-motion";
import TopImage from "../../../components/TopImage";
import imgb04877a3110d6b586d064fc3a2853c70 from "../../../img/b04877a3110d6b586d064fc3a2853c70.jpg";
import { strapiGet } from "../../../api/client";
import AsyncState from "../../../components/AsyncState/AsyncState";

export default function CompanyRatings() {
  const [ratings, setRatings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    setIsLoading(true);
    setLoadError("");
    strapiGet(`/api/rejtingi-kompaniis?populate=files`)
      .then((data) => {
        if (!alive) return;
        // без файла строку не отрисовать — такие записи отбрасываем
        const sortedData = (data.data || [])
          .filter((item) => item.files?.length)
          .sort((a, b) => a.sort - b.sort);
        setRatings(sortedData);
      })
      .catch((err) => {
        console.error("Ошибка загрузки данных:", err);
        if (!alive) return;
        setRatings([]);
        setLoadError(
          "Не удалось загрузить рейтинги. Попробуйте обновить страницу чуть позже."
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
      <TopImage
        image={imgb04877a3110d6b586d064fc3a2853c70}
        title={"Рейтинговое агентство АКРА"}
      />
      <div className="page-grid__content">
        {isLoading || loadError || !ratings.length ? (
          <AsyncState
            loading={isLoading}
            error={loadError}
            empty={!ratings.length}
            emptyText="Документов пока нет."
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        ) : (
        <ul>
          {ratings.map((rating, index) => (
            <li key={index} className="page-grid__content__li">
              <DocLine
                href={`${addressServer}${rating.files[0].url}`}
                name={rating.title}
                ext={rating.files[0].ext}
                size={rating.files[0].size}
              />
            </li>
          ))}
        </ul>
        )}
      </div>
    </motion.div>
  );
}

// import React, { useEffect, useState } from "react";
// import { Link } from "react-router-dom";
// import { addressServer } from "../../../config";
// import { motion } from "framer-motion";

// import TopImage from "../../../components/TopImage";
// import imgb04877a3110d6b586d064fc3a2853c70 from "../../../img/b04877a3110d6b586d064fc3a2853c70.jpg";
// import imgf4f40bee4b8a3fb6f95707a4da41d873 from "../../../img/f4f40bee4b8a3fb6f95707a4da41d873.jpg";

// export default function CompanyRatings() {
//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       transition={{ duration: 0.5 }}
//     >
//       <TopImage
//         image={imgb04877a3110d6b586d064fc3a2853c70}
//         title={"Рейтинги Компании"}
//       />
//       <div className="page-grid__content">
//         <h1>123</h1>
//         <p>Вот тут вёрстка</p>
//       </div>
//     </motion.div>
//   );
// }
