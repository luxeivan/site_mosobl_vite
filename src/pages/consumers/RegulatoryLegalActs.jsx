import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import { addressServer } from "../../config";
import TopImage from "../../components/TopImage";
import img0ee8b84173f27d6237b20317168e863e from "../../img/0ee8b84173f27d6237b20317168e863e.jpg";
import { strapiGet } from "../../api/client";
import { DocLine } from "../../components/DocList/DocList";

export default function RegulatoryLegalActs() {
  const [acts, setActs] = useState([]);

  useEffect(() => {
    strapiGet(`/api/normativnye-pravovye-akty?populate=*`)
      .then((data) => {
        setActs(data.data);
      })
      .catch((err) => {
        console.error(err);
        setActs([]);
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
        image={img0ee8b84173f27d6237b20317168e863e}
        title={"Нормативные правовые акты"}
      />
      <div className="page-grid__content">
        <ul>
          {acts &&
            acts &&
            acts.files?.sort((a, b) => {
                return (
                  parseInt(a.name, 10) -
                  parseInt(b.name, 10)
                );
              })

              .map((item, index) => (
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
      </div>
    </motion.div>
  );
}
