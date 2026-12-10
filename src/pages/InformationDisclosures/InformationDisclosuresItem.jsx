import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { addressServer } from "../../config";
import pdf from "../../img/pdf.svg";
import doc from "../../img/doc.svg";
import docx from "../../img/docx.svg";
import rar from "../../img/rar.svg";
import xls from "../../img/xls.svg";
import jpg from "../../img/jpg.svg";
import { motion } from "framer-motion";
import TopImage from "../../components/TopImage";
import imgf4f40bee4b8a3fb6f95707a4da41d873 from "../../img/f4f40bee4b8a3fb6f95707a4da41d873.jpg";
import { strapiGet } from "../../api/client";

const type = {
  pdf,
  doc,
  docx,
  rar,
  xls,
  jpg,
};

const docNumber = (name) => {
  const m = (name || "").match(/Изменения\s*№\s*(\d+)/i);
  if (m) return Number(m[1]);
  if (/^\s*Устав/i.test(name || "")) return 0;
  return null;
};

const compareByNumber = (a, b) => {
  const na = docNumber(a.name);
  const nb = docNumber(b.name);
  if (na === null && nb === null) return 0;
  if (na === null) return 1;
  if (nb === null) return -1;
  return nb - na;
};

export default function InformationDisclosuresItem() {
  const params = useParams();
  // console.log("Ну давай уже проверим params", params);

  const [informationDisclosureItem, setinformationDisclosureItem] = useState(
    {}
  );

  const [copy, setCopy] = useState({});

  useEffect(() => {
    strapiGet(`/api/information-disclosures/${params.id}?populate[0]=groupInfo&populate[1]=groupInfo.list_files&populate[2]=groupInfo.list_files.file`)
      .then((data) => {
        // console.log("ПРОВЕРКА КАКИЕ ДАННЫЕ ПРИХОДЯТ", data.data);
        setinformationDisclosureItem(data.data);
        setCopy(data.data);
      })
      .catch((err) => {
        console.log(err);
        setinformationDisclosureItem({});
      });
  }, []);

  const handlerSearch = (event) => {
    let copyObj = JSON.parse(JSON.stringify(copy));
    if (copyObj) {
      copyObj.groupInfo.forEach((element) => {
        element.list_files.data = element.list_files.data.filter((item) =>
          item.name.toLowerCase().includes(event.target.value.toLowerCase())
        );
      });
      setinformationDisclosureItem(copyObj);
    }
  };

  const handlerClear = (event) => {
    document.querySelector(".informationDisclosures_search").value = "";
    document.querySelector(".informationDisclosures_search").click();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <TopImage
        image={imgf4f40bee4b8a3fb6f95707a4da41d873}
        title={informationDisclosureItem && informationDisclosureItem.title}
      />
      <div className="page-grid__content" id="content">
        <div>
          <Link to="/informationDisclosures" className="button__back">
            Назад
          </Link>
          <input
            type="text"
            className="informationDisclosures_search"
            placeholder="Поиск на текущей странице"
            onChange={handlerSearch}
            onClick={handlerSearch}
          />
          <button className="button__clear" onClick={handlerClear}>
            Очистить
          </button>
        </div>
        <ul>
          {informationDisclosureItem &&
            informationDisclosureItem &&
            informationDisclosureItem.groupInfo &&
            informationDisclosureItem.groupInfo?.map((item, index) => {
              console.log(
                "informationDisclosureItem.groupInfo",
                informationDisclosureItem.groupInfo

              );

              if (item.list_files?.length < 1) {
                console.log("item.list_files", item.list_files);
                return false;
              } else {
                return (
                  <li className="page-grid__content" id="content" key={index}>
                    <div className="row-docs-age">
                      <h3 className="row-docs-age__caption line-bottom">
                        {item.title}
                      </h3>
                      <ul>
                        {item.list_files
                          ?.slice()
                          .sort(compareByNumber)
                          ?.map((item) => (
                            <li key={index} className="page-grid__content__li">
                              <a
                                className="doc-line"
                                href={`${addressServer}${item.file.url}`}
                                download=""
                                rel="noopener noreferrer"
                                target="_blank"
                              >
                                <div className="doc-line__wrap-icon">
                                  <img
                                    src={type[item.type]}
                                    alt={`icon ${item.type}`}
                                    loading="lazy"
                                    decoding="async"
                                  />
                                </div>
                                <div className="doc-line__wrap-text">
                                  <span className="doc-line__name">
                                    {item.name}
                                  </span>
                                  <span className="doc-line__file-info">
                                    {item.type}{" "}
                                    {Math.round(item.file.size)}
                                    kb
                                  </span>
                                </div>
                              </a>
                            </li>
                          ))}
                      </ul>
                    </div>
                  </li>
                );
              }
            })}
        </ul>
      </div>
    </motion.div>
  );
}
