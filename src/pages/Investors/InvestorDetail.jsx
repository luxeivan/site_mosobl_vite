import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { addressServer } from "../../config";
import { motion } from "framer-motion";
import TopImage from "../../components/TopImage";
import MarkDownText from "../../components/MarkDownText/MarkDownText";
import img4c2c362e8d8fa557788c556795d32fae from "../../img/photo_5343684875758200971_y.jpg";
import { strapiGet } from "../../api/client";
import { DocLine } from "../../components/DocList/DocList";
import Accordion from "../../components/Accordion/Accordion";
import AsyncState from "../../components/AsyncState/AsyncState";

const EXPERT_GROUP_MARKER = "Эксперт РА";
const SECTION_YEARS = [2026, 2025];

function addressServerAdd(text) {
  return text.replaceAll(/\]\([a-zA-Z0-9_/).]{2,}\)/gm, (result) => {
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
  return (
    <DocLine
      href={`${addressServer}${fileData.url}`}
      name={fileData.name}
      ext={fileData.ext}
      size={fileData.size}
      download={false}
      onOpen={(event) => event.stopPropagation()}
    />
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

  return (
    <div>
      {SECTION_YEARS.map((year) => {
        const items = ratingsByYear[year] || [];

        return (
          <Accordion key={year} title={`Рейтинг ${year}`}>
            {items.length > 0 ? (
              <ul>
                {items.map((fileEntry, fileIndex) => (
                  <li key={fileEntry.id ?? fileIndex} className="page-grid__content__li">
                    <DocumentLink fileData={fileEntry.files?.[0]} />
                  </li>
                ))}
              </ul>
            ) : (
              <p>Документы не размещены</p>
            )}
          </Accordion>
        );
      })}
    </div>
  );
}

export default function InvestorDetail() {
  const params = useParams();
  const [section, setSection] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    setIsLoading(true);
    setLoadError("");
    strapiGet(`/api/investorams/${params.id}?populate[groupInfo][populate][files_sort][populate]=files`)
      .then((data) => {
        if (alive) setSection(data.data);
      })
      .catch((err) => {
        console.error(err);
        if (!alive) return;
        setSection(null);
        setLoadError(
          "Не удалось загрузить раздел. Попробуйте обновить страницу чуть позже."
        );
      })
      .finally(() => {
        if (alive) setIsLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [params.id, reloadKey]);

  // Раньше здесь стоял `if (!section) return <div>Загрузочка...</div>` —
  // и при ошибке запроса «Загрузочка…» висела навсегда.
  if (isLoading || loadError || !section) {
    return (
      <div className="page-grid__content">
        <AsyncState
          loading={isLoading}
          error={loadError}
          empty={!section}
          emptyText="Раздел не найден."
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      </div>
    );
  }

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
      <div className="page-grid__content">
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

// // // // // // 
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
//
//       .then((data) => {
//         setSection(data.data);
//       })
//       .catch((err) => {
//         console.error(err);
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
//       <div className="page-grid__content">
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
//                               href={`${addressServer}${fileData.url}`}
//                               target="_blank"
//                               rel="noopener noreferrer"
//                             >
//                                 <img
//                                   src={type[fileData.ext.slice(1)] || pdf}
//                                   alt={`icon ${fileData.ext.slice(1)}`}
//                                 />
//                               </div>
//                                   {fileData.name}
//                                 </span>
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

// // // // // // 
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
//
//       .then((data) => {
//         setSection(data.data);
//       })
//       .catch((err) => {
//         console.error(err);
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
//       <div className="page-grid__content">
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
//                               href={`${addressServer}${fileData.url}`}
//                               target="_blank"
//                               rel="noopener noreferrer"
//                             >
//                                 <img
//                                   src={type[fileData.ext.slice(1)] || pdf}
//                                   alt={`icon ${fileData.ext.slice(1)}`}
//                                 />
//                               </div>
//                                   {fileData.name}
//                                 </span>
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
