import React from "react";
import { DocLine } from "../../components/DocList/DocList";
import { addressServer } from "../../config";
import { motion } from "framer-motion";
import TopImage from "../../components/TopImage";
import img4c2c362e8d8fa557788c556795d32fae from "../../img/4c2c362e8d8fa557788c556795d32fae.jpg";

export default function Certs() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <TopImage
        image={img4c2c362e8d8fa557788c556795d32fae}
        title={"Сертификаты"}
      />
      <div className="page-grid__content">
        <div className="row-docs-age">
          <DocLine href={`${addressServer}/uploads/PHOTO_2023_01_27_13_58_30_5009cb645d.jpg`} name={"Кредитный рейтинг: АА+ \"Стабильный\""} ext="jpg" size={75} />
          {/* СРОЧНО ЗАКИНУЛ СЮДА СЕРТИК, НО НАДО БЫ СДЕЛАТЬ БАЗУ В strapi */}
          <DocLine href={`${addressServer}/uploads/SKAN_SERTIFIKAT_11_11_2026_20180c038b.pdf`} name="Сертификат соответствия ГОСТ Р ИСО 9001-2015" ext="pdf" size={1024} />
        </div>
      </div>
    </motion.div>
  );
}
