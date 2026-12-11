import React, { useEffect, useState } from "react";
import { DocLine } from "../../components/DocList/DocList";
import { Link, useParams } from "react-router-dom";
import { addressServer } from "../../config";
import { motion } from "framer-motion";
import TopImage from "../../components/TopImage";
import imgf4f40bee4b8a3fb6f95707a4da41d873 from "../../img/f4f40bee4b8a3fb6f95707a4da41d873.jpg";
import { strapiGet } from "../../api/client";
import AsyncState from "../../components/AsyncState/AsyncState";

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

  const [informationDisclosureItem, setinformationDisclosureItem] = useState(
    {}
  );

  const [copy, setCopy] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    setIsLoading(true);
    setLoadError("");
    strapiGet(`/api/information-disclosures/${params.id}?populate[0]=groupInfo&populate[1]=groupInfo.list_files&populate[2]=groupInfo.list_files.file`)
      .then((data) => {
        if (!alive) return;
        setinformationDisclosureItem(data.data);
        setCopy(data.data);
      })
      .catch((err) => {
        console.error(err);
        if (!alive) return;
        setinformationDisclosureItem({});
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
  }, [params.id, reloadKey]);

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

  const handlerClear = () => {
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
      <div className="page-grid__content">
        {isLoading || loadError || !informationDisclosureItem?.groupInfo ? (
          <AsyncState
            loading={isLoading}
            error={loadError}
            empty={!informationDisclosureItem?.groupInfo}
            emptyText="Документы по этому разделу не найдены."
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        ) : (
        <>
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

              if (item.list_files?.length < 1) {
                return false;
              } else {
                return (
                  <li className="page-grid__content" key={index}>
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
                              <DocLine href={`${addressServer}${item.file.url}`} name={item.name} />
                            </li>
                          ))}
                      </ul>
                    </div>
                  </li>
                );
              }
            })}
        </ul>
        </>
        )}
      </div>
    </motion.div>
  );
}
