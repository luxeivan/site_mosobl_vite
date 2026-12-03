import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { addressServer } from "../../config";
import { motion } from "framer-motion";
import TopImage from "../../components/TopImage";
import MarkDownText from "../../components/MarkDownText/MarkDownText";
import img4c2c362e8d8fa557788c556795d32fae from "../../img/photo_5343684875758200971_y.jpg";

import pdf from "../../img/pdf.svg";
import doc from "../../img/doc.svg";
import docx from "../../img/docx.svg";
import rar from "../../img/rar.svg";
import xls from "../../img/xls.svg";
import jpg from "../../img/jpg.svg";

const type = {
  pdf,
  doc,
  docx,
  rar,
  xls,
  jpg,
};

const EXPERT_GROUP_MARKER = "Эксперт РА";
const SECTION_YEARS = [2026, 2025];

function addressServerAdd(text) {
  return text.replaceAll(/\]\([a-zA-Z0-9_\/\)\.]{2,}\)/gm, (result) => {
    return result.slice(0, 2) + addressServer + result.slice(2);
  });
}

function isExpertGroup(group) {
  return (group.title || "").includes(EXPERT_GROUP_MARKER);
}

function getFileYear(file) {
  const fromName = (file.name || "").match(/20\d{2}/);
  if (fromName) return Number(fromName[0]);
  if (file.createdAt) return new Date(file.createdAt).getFullYear();
  return 2025;
}

function toSectionYear(year) {
  return year >= 2026 ? 2026 : 2025;
}

function DocumentLink({ fileData }) {
  if (!fileData?.url) return <p>Файл недоступен</p>;

  const ext = (fileData.ext || "").slice(1).toLowerCase();

  return (
    <a
      className="doc-line"
      href={`${addressServer}${fileData.url}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="doc-line__wrap-icon">
        <img src={type[ext] || pdf} alt={`icon ${ext || "file"}`} />
      </div>
      <div className="doc-line__wrap-text">
        <span className="doc-line__name">{fileData.name}</span>
        <span className="doc-line__file-info">
          {ext.toUpperCase()} {Math.round(fileData.size)} kb
        </span>
      </div>
    </a>
  );
}

function FileList({ filesSort }) {
  if (!Array.isArray(filesSort) || filesSort.length === 0) {
    return <p>Нет доступных файлов</p>;
  }

  return (
    <ul>
      {filesSort.map((fileEntry, fileIndex) => {
        const fileData = fileEntry.files?.[0];
        return (
          <li key={fileEntry.id ?? fileIndex} className="page-grid__content__li">
            <DocumentLink fileData={fileData} />
          </li>
        );
      })}
    </ul>
  );
}

function ExpertYearSections({ filesSort }) {
  const [openYears, setOpenYears] = useState(() =>
    Object.fromEntries(SECTION_YEARS.map((year) => [year, false]))
  );
  const dropRefs = useRef({});

  const ratingsByYear = useMemo(() => {
    const groups = Object.fromEntries(SECTION_YEARS.map((year) => [year, []]));
    (filesSort || []).forEach((fileEntry) => {
      const fileData = fileEntry.files?.[0];
      if (!fileData) return;
      const sectionYear = toSectionYear(getFileYear(fileData));
      groups[sectionYear].push(fileEntry);
    });
    return groups;
  }, [filesSort]);

  useEffect(() => {
    SECTION_YEARS.forEach((year) => {
      const drop = dropRefs.current[year];
      if (!drop) return;
      if (openYears[year]) {
        drop.style.maxHeight = `${drop.scrollHeight}px`;
      } else {
        drop.style.maxHeight = "";
      }
    });
  }, [filesSort, openYears]);

  const toggleYear = (year) => {
    setOpenYears((prev) => ({ ...prev, [year]: !prev[year] }));
  };

  return (
    <div>
      {SECTION_YEARS.map((year) => {
        const items = ratingsByYear[year] || [];
        const isOpen = openYears[year];

        return (
          <div
            key={year}
            className={`accordion-row${isOpen ? " open-accordion" : ""}`}
            onClick={() => toggleYear(year)}
          >
            <div className={`accordion-row__up${isOpen ? " active" : ""}`}>
              <span className="accordion-row__text">Рейтинг {year}</span>
              <div className="accordion-row__wrap-arrow">
                <svg className="accordion-row__arrow">
                  <use href="img/arrow-nav.svg#arrow-nav"></use>
                </svg>
              </div>
            </div>
            <div
              className="accordion-row__drop-down"
              ref={(el) => {
                dropRefs.current[year] = el;
              }}
            >
              <div className="accordion-row__wrapper">
                {items.length > 0 ? (
                  <ul>
                    {items.map((fileEntry, fileIndex) => {
                      const fileData = fileEntry.files?.[0];
                      return (
                        <li
                          key={fileEntry.id ?? fileIndex}
                          className="page-grid__content__li"
                        >
                          <DocumentLink fileData={fileData} />
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p>Документы не размещены</p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function InvestorDetail() {
  const params = useParams();
  const [section, setSection] = useState(null);

  useEffect(() => {
    fetch(
      `${addressServer}/api/investorams/${params.id}?populate[groupInfo][populate][files_sort][populate]=files`
    )
      .then((response) => response.json())
      .then((data) => {
        setSection(data.data);
      })
      .catch((err) => {
        console.log(err);
      });
  }, [params.id]);

  if (!section || !section) return <div>Загрузочка...</div>;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <TopImage
        image={img4c2c362e8d8fa557788c556795d32fae}
        title={section.title}
      />
      <div className="page-grid__content" id="content">
        <div>
          <Link to="/investors" className="button__back">
            Назад
          </Link>
        </div>

        <ul>
          {section.groupInfo &&
            section.groupInfo.map((group, groupIndex) => (
              <li key={groupIndex} className="page-grid__content__li">
                <div className="row-docs-age">
                  <h3 className="row-docs-age__caption line-bottom">
                    {group.title}
                  </h3>

                  {group.isText ? (
                    <div className="rich-text-content">
                      <MarkDownText>
                        {addressServerAdd(group.text)}
                      </MarkDownText>
                    </div>
                  ) : isExpertGroup(group) ? (
                    <ExpertYearSections filesSort={group.files_sort} />
                  ) : (
                    <FileList filesSort={group.files_sort} />
                  )}
                </div>
              </li>
            ))}
        </ul>
      </div>
    </motion.div>
  );
}

// import React, { useEffect, useState } from "react";
// import { useParams, Link } from "react-router-dom";
// import { addressServer } from "../../config";
// import { motion } from "framer-motion";
// import TopImage from "../../components/TopImage";
// import img4c2c362e8d8fa557788c556795d32fae from "../../img/photo_5343684875758200971_y.jpg";

// import pdf from "../../img/pdf.svg";
// import doc from "../../img/doc.svg";
// import docx from "../../img/docx.svg";
// import rar from "../../img/rar.svg";
// import xls from "../../img/xls.svg";
// import jpg from "../../img/jpg.svg";

// const type = {
//   pdf,
//   doc,
//   docx,
//   rar,
//   xls,
//   jpg,
// };

// export default function InvestorDetail() {
//   const params = useParams();
//   const [section, setSection] = useState(null);

//   useEffect(() => {
//     fetch(
//       `${addressServer}/api/investorams/${params.id}?populate[groupInfo][populate][files_sort][populate]=files`
//     )
//       .then((response) => response.json())
//       .then((data) => {
//         console.log("Полученные данные:", data);
//         setSection(data.data);
//       })
//       .catch((err) => {
//         console.log(err);
//       });
//   }, [params.id]);

//   if (!section || !section) return <div>Загрузочка...</div>;

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       transition={{ duration: 0.5 }}
//     >
//       <TopImage
//         image={img4c2c362e8d8fa557788c556795d32fae}
//         title={section.title}
//       />
//       <div className="page-grid__content" id="content">
//         <div>
//           <Link to="/investors" className="button__back">
//             Назад
//           </Link>
//         </div>

//         <ul>
//           {section.groupInfo &&
//             section.groupInfo.map((group, groupIndex) => (
//               <li key={groupIndex} className="page-grid__content__li">
//                 <div className="row-docs-age">
//                   <h3 className="row-docs-age__caption line-bottom">
//                     {group.title}
//                   </h3>
//                   <ul>
//                     {Array.isArray(group.files_sort) &&
//                     group.files_sort.length > 0 ? (
//                       group.files_sort.map((fileEntry, fileIndex) => {
//                         const fileData = fileEntry.files?.data?.[0]?;

//                         return fileData && fileData.url ? (
//                           <li
//                             key={fileIndex}
//                             className="page-grid__content__li"
//                           >
//                             <a
//                               className="doc-line"
//                               href={`${addressServer}${fileData.url}`}
//                               target="_blank"
//                               rel="noopener noreferrer"
//                             >
//                               <div className="doc-line__wrap-icon">
//                                 <img
//                                   src={type[fileData.ext.slice(1)] || pdf}
//                                   alt={`icon ${fileData.ext.slice(1)}`}
//                                 />
//                               </div>
//                               <div className="doc-line__wrap-text">
//                                 <span className="doc-line__name">
//                                   {fileData.name}
//                                 </span>
//                                 <span className="doc-line__file-info">
//                                   {fileData.ext.slice(1).toUpperCase()}{" "}
//                                   {Math.round(fileData.size)} kb
//                                 </span>
//                               </div>
//                             </a>
//                           </li>
//                         ) : (
//                           <p key={fileIndex}>Файл недоступен</p>
//                         );
//                       })
//                     ) : (
//                       <p>Нет доступных файлов</p>
//                     )}
//                   </ul>
//                 </div>
//               </li>
//             ))}
//         </ul>
//       </div>
//     </motion.div>
//   );
// }

// import React, { useEffect, useState } from "react";
// import { useParams, Link } from "react-router-dom";
// import { addressServer } from "../../config";
// import { motion } from "framer-motion";
// import TopImage from "../../components/TopImage";
// import img4c2c362e8d8fa557788c556795d32fae from "../../img/photo_5343684875758200971_y.jpg";

// import pdf from "../../img/pdf.svg";
// import doc from "../../img/doc.svg";
// import docx from "../../img/docx.svg";
// import rar from "../../img/rar.svg";
// import xls from "../../img/xls.svg";
// import jpg from "../../img/jpg.svg";

// const type = {
//   pdf,
//   doc,
//   docx,
//   rar,
//   xls,
//   jpg,
// };

// export default function InvestorDetail() {
//   const params = useParams();
//   const [section, setSection] = useState(null);

//   useEffect(() => {
//     fetch(
//       `${addressServer}/api/investorams/${params.id}?populate[groupInfo][populate][files_sort][populate]=files`
//     )
//       .then((response) => response.json())
//       .then((data) => {
//         console.log("Полученные данные:", data);
//         setSection(data.data);
//       })
//       .catch((err) => {
//         console.log(err);
//       });
//   }, [params.id]);

//   if (!section || !section) return <div>Загрузочка...</div>;

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       transition={{ duration: 0.5 }}
//     >
//       <TopImage
//         image={img4c2c362e8d8fa557788c556795d32fae}
//         title={section.title}
//       />
//       <div className="page-grid__content" id="content">
//         <div>
//           <Link to="/investors" className="button__back">
//             Назад
//           </Link>
//         </div>

//         <ul>
//           {section.groupInfo &&
//             section.groupInfo.map((group, groupIndex) => (
//               <li key={groupIndex} className="page-grid__content__li">
//                 <div className="row-docs-age">
//                   <h3 className="row-docs-age__caption line-bottom">
//                     {group.title}
//                   </h3>
//                   <ul>
//                     {Array.isArray(group.files_sort) &&
//                     group.files_sort.length > 0 ? (
//                       group.files_sort.map((fileEntry, fileIndex) => {
//                         const fileData = fileEntry.files?.data?.[0]?;

//                         return fileData && fileData.url ? (
//                           <li
//                             key={fileIndex}
//                             className="page-grid__content__li"
//                           >
//                             <a
//                               className="doc-line"
//                               href={`${addressServer}${fileData.url}`}
//                               target="_blank"
//                               rel="noopener noreferrer"
//                             >
//                               <div className="doc-line__wrap-icon">
//                                 <img
//                                   src={type[fileData.ext.slice(1)] || pdf}
//                                   alt={`icon ${fileData.ext.slice(1)}`}
//                                 />
//                               </div>
//                               <div className="doc-line__wrap-text">
//                                 <span className="doc-line__name">
//                                   {fileData.name}
//                                 </span>
//                                 <span className="doc-line__file-info">
//                                   {fileData.ext.slice(1).toUpperCase()}{" "}
//                                   {Math.round(fileData.size)} kb
//                                 </span>
//                               </div>
//                             </a>
//                           </li>
//                         ) : (
//                           <p key={fileIndex}>Файл недоступен</p>
//                         );
//                       })
//                     ) : (
//                       <p>Нет доступных файлов</p>
//                     )}
//                   </ul>
//                 </div>
//               </li>
//             ))}
//         </ul>
//       </div>
//     </motion.div>
//   );
// }
