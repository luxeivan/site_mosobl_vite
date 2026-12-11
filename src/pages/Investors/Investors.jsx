import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import TopImage from "../../components/TopImage";
import img4c2c362e8d8fa557788c556795d32fae from "../../img/photo_5343684875758200971_y.jpg";
import logointerfax from "../../img/logointerfax.png";
import { strapiGet } from "../../api/client";
import AsyncState from "../../components/AsyncState/AsyncState";

export default function Investors() {
  const [investorSections, setInvestorSections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    setIsLoading(true);
    setLoadError("");
    strapiGet(`/api/investorams?populate=*`)
      .then((data) => {
        if (!alive) return;
        setInvestorSections(
          data.data.sort((a, b) => a.sort - b.sort)
        );
      })
      .catch((err) => {
        console.error(err);
        if (!alive) return;
        setInvestorSections([]);
        setLoadError(
          "Не удалось загрузить разделы. Попробуйте обновить страницу чуть позже."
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
        image={img4c2c362e8d8fa557788c556795d32fae}
        title={"ИНВЕСТОРАМ"}
      />

      <div className="page-grid__content">
        <p
          style={{
            textAlign: "center",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <a
            href="https://www.e-disclosure.ru/portal/company.aspx?id=15188"
            rel="noopener noreferrer"
            target="_blank"
          >
            <img
              src={logointerfax}
              alt="Интерфакс"
              style={{
                maxHeight: "40px",
                marginRight: "24px",
                width: "auto",
                height: "100%",
              }}
              loading="lazy"
              decoding="async"
              width={121}
              height={36}
            />
          </a>
          <a
            className="planned-notification__link"
            href="https://www.e-disclosure.ru/portal/company.aspx?id=15188"
            rel="noopener noreferrer"
            target="_blank"
            style={{ marginRight: "10px" }}
          >
            Карточка компании АО "Мособлэнерго" на сайте центра раскрытия
            корпоративной информации
          </a>
        </p>

        {isLoading || loadError || !investorSections.length ? (
          <AsyncState
            loading={isLoading}
            error={loadError}
            empty={!investorSections.length}
            emptyText="Разделы пока не заполнены."
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        ) : (
        <ul>
          {investorSections.map((item, index) => (
              <li key={index} className="investorSections__item li__margin-top">
                <Link
                  className="link-row link-row--change"
                  to={`/investors/${item.documentId}`}
                >
                  <span className="link-row__text">
                    {item.title}
                  </span>
                  <div className="link-row__wrap-arrow">
                    <svg className="nav-menu__arrow">
                      <path
                        d="M34.7143 9L39 5M39 5L34.7143 0.999999M39 5L1 5"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </Link>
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
// import { addressServer } from "../../config";
// import { motion } from "framer-motion";
// import TopImage from "../../components/TopImage";
// import img4c2c362e8d8fa557788c556795d32fae from "../../img/photo_5343684875758200971_y.jpg";

// export default function Investors() {
//   const [investorSections, setInvestorSections] = useState([]);

//   useEffect(() => {
//     strapiGet(`/api/investorams?populate=*`)
//
//       .then((data) => {
//         setInvestorSections(
//           data.data.sort((a, b) => a.sort - b.sort)
//         );
//       })
//       .catch((err) => {
//         console.error(err);
//         setInvestorSections([]);
//       });
//   }, []);

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       transition={{ duration: 0.5 }}
//     >
//       <TopImage
//         image={img4c2c362e8d8fa557788c556795d32fae}
//         title={"ИНВЕСТОРАМ"}
//       />

//       <div className="page-grid__content">
//         {/* <p style={{ textAlign: "center", marginBottom: "10px" }}>
//           <a
//             className="planned-notification__link"
//             style={{
//               border: "1px solid rgb(227, 112, 33)",
//               boxShadow: "0px 0px 9px 3px rgba(227, 112, 33, 0.2)",
//             }}
//             href={`${addressServer}/uploads/20231123_Mosoblenergo_press_reliz_rus_5a57749dff.pdf?updated_at=2023-11-24T05:19:45.894Z`}
//             rel="noopener noreferrer"
//             target="_blank"
//           >
//             Кредитный рейтинг компании АО "Мособлэнерго" на уровне АА+(RU),
//             прогноз «Стабильный»
//           </a>
//         </p> */}
//         <p style={{ textAlign: "center" }}>
//           <a
//             className="planned-notification__link"
//             href="https://www.e-disclosure.ru/portal/company.aspx?id=15188"
//             rel="noopener noreferrer"
//             target="_blank"
//           >
//             Карточка компании АО "Мособлэнерго" на сайте центра раскрытия
//             корпоративной информации
//           </a>
//         </p>

//         <ul>
//           {investorSections &&
//             investorSections.map((item, index) => (
//               <li key={index} className="investorSections__item li__margin-top">
//                 <Link
//                   className="link-row link-row--change"
//                   to={`/investors/${item.id}`} // Здесь заменяем href на to
//                 >
//                   <span className="link-row__text">
//                     {item.title}
//                   </span>
//                   <div className="link-row__wrap-arrow">
//                     <svg className="nav-menu__arrow">
//                       <path
//                         d="M34.7143 9L39 5M39 5L34.7143 0.999999M39 5L1 5"
//                         strokeWidth="2"
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                       />
//                     </svg>
//                   </div>
//                 </Link>
//               </li>
//             ))}
//         </ul>
//       </div>
//     </motion.div>
//   );
// }
