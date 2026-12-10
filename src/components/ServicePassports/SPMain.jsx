import React, { useEffect, useState } from "react";
import { addressServer } from "../../config";
import { strapiGet } from "../../api/client";
import { DocLine } from "../DocList/DocList";

export default function SPMain() {
  const [pasports, setPasports] = useState([]);

  useEffect(() => {
    strapiGet(`/api/pasporta-uslug?populate=*`)
      .then((data) => {
        setPasports(data.data);
      })
      .catch((err) => {
        console.error(err);
        setPasports([]);
      });
  }, []);
  return (
    <div className="page-grid__content">
      <h3 className="row-docs-age__caption line-bottom">Паспорта услуг</h3>
      <ul>
        {pasports &&
          pasports &&
          pasports.files?.map((item, index) => (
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
  );
}
