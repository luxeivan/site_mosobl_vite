import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import { addressServer } from "../../config";
import TopImage from "../../components/TopImage";
import img0ee8b84173f27d6237b20317168e863e from "../../img/0ee8b84173f27d6237b20317168e863e.jpg";
import { strapiGet } from "../../api/client";
import { DocLine } from "../../components/DocList/DocList";
import AsyncState from "../../components/AsyncState/AsyncState";

export default function RegulatoryLegalActs() {
  const [acts, setActs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const actFiles = (acts?.files || [])
    .slice()
    .sort((a, b) => parseInt(a.name, 10) - parseInt(b.name, 10));

  useEffect(() => {
    let alive = true;
    setIsLoading(true);
    setLoadError("");
    strapiGet(`/api/normativnye-pravovye-akty?populate=*`)
      .then((data) => {
        if (alive) setActs(data.data);
      })
      .catch((err) => {
        console.error(err);
        if (!alive) return;
        setActs([]);
        setLoadError(
          "Не удалось загрузить документы. Попробуйте обновить страницу чуть позже."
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
        image={img0ee8b84173f27d6237b20317168e863e}
        title={"Нормативные правовые акты"}
      />
      <div className="page-grid__content">
        {isLoading || loadError || !actFiles.length ? (
          <AsyncState
            loading={isLoading}
            error={loadError}
            empty={!actFiles.length}
            emptyText="Документов пока нет."
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        ) : (
        <ul>
          {actFiles.map((item, index) => (
                <li key={index} className="page-grid__content__li">
                  <DocLine
                    href={`${addressServer}${item.url}`}
                    name={item.name}
                    ext={item.ext}
                    size={item.size}
                  />
                </li>
              ))}
        </ul>
        )}
      </div>
    </motion.div>
  );
}
