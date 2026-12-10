import React, { useEffect, useMemo, useState } from "react";
import { addressServer } from "../../../config";
import { motion } from "framer-motion";
import TopImage from "../../../components/TopImage";
import imgb04877a3110d6b586d064fc3a2853c70 from "../../../img/b04877a3110d6b586d064fc3a2853c70.jpg";
import pdf from "../../../img/pdf.svg";
import doc from "../../../img/doc.svg";
import docx from "../../../img/docx.svg";
import rar from "../../../img/rar.svg";
import xls from "../../../img/xls.svg";
import jpg from "../../../img/jpg.svg";
import { strapiGet } from "../../../api/client";
import Accordion from "../../../components/Accordion/Accordion";

const type = {
  pdf,
  doc,
  docx,
  rar,
  xls,
  jpg,
};

const SECTION_YEARS = [2026, 2025];

function getRatingYear(rating) {
  if (rating.year != null && rating.year !== "") {
    return Number(rating.year);
  }
  if (rating.createdAt) {
    return new Date(rating.createdAt).getFullYear();
  }
  return 2025;
}

function toSectionYear(year) {
  return year >= 2026 ? 2026 : 2025;
}

function RatingDocument({ rating }) {
  const file = rating.files?.[0];
  if (!file) return null;

  const ext = (file.ext || "").slice(1).toLowerCase();

  return (
    <li className="page-grid__content__li">
      <a
        href={`${addressServer}${file.url}`}
        target="_blank"
        rel="noopener noreferrer"
        className="doc-line"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="doc-line__wrap-icon">
          <img src={type[ext] || pdf} alt={`icon ${ext || "file"}`} loading="lazy" decoding="async"/>
        </div>
        <div className="doc-line__wrap-text">
          <span className="doc-line__name">{rating.title}</span>
          <span className="doc-line__file-info">
            {ext.toUpperCase()} {Math.round(file.size)} kb
          </span>
        </div>
      </a>
    </li>
  );
}

export default function CompanyRatingsExpert() {
  const [ratings, setRatings] = useState([]);
  useEffect(() => {
    strapiGet(`/api/rejtingovoe-agentstvo-ao-ekspert-ras?populate=files`)
      .then((data) => {
        const sortedData = [...(data.data || [])].sort((a, b) => a.sort - b.sort);
        setRatings(sortedData);
      })
      .catch((err) => {
        console.error("Ошибка загрузки данных:", err);
      });
  }, []);

  const ratingsByYear = useMemo(() => {
    const groups = Object.fromEntries(SECTION_YEARS.map((year) => [year, []]));
    ratings.forEach((rating) => {
      const sectionYear = toSectionYear(getRatingYear(rating));
      groups[sectionYear].push(rating);
    });
    return groups;
  }, [ratings]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <TopImage
        image={imgb04877a3110d6b586d064fc3a2853c70}
        title={"Рейтинговое агентство АО «Эксперт РА»"}
      />
      <div className="page-grid__content" id="content">
        {SECTION_YEARS.map((year) => {
          const items = ratingsByYear[year] || [];

          return (
            <Accordion key={year} title={`Рейтинг ${year}`}>
              {items.length > 0 ? (
                <ul>
                  {items.map((rating) => (
                    <RatingDocument key={rating.documentId || rating.id} rating={rating} />
                  ))}
                </ul>
              ) : (
                <p>Документы не размещены</p>
              )}
            </Accordion>
          );
        })}
      </div>
    </motion.div>
  );
}
