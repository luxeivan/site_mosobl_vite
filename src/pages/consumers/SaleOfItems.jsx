import React from "react";
import { DocLine } from "../../components/DocList/DocList";
import { addressServer } from "../../config";
import { motion } from "framer-motion";
import TopImage from "../../components/TopImage";
import img40991becd6853fa47483520f60d82b38 from "../../img/40991becd6853fa47483520f60d82b38.jpg";

export default function SaleOfItems() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <TopImage
        image={img40991becd6853fa47483520f60d82b38}
        title={"Реализация товарно-материальных ценностей"}
      />
      <div className="page-grid__content">
        <div className="row-docs-age">
          <DocLine href={`${addressServer}/uploads/Perechen_877289d59d.pdf`} name="Реализация товарно-материальных ценностей" ext="pdf" size={111} />
        </div>
      </div>
    </motion.div>
  );
}
