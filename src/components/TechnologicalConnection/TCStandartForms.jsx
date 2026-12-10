import React, { useEffect, useState } from "react";
import { addressServer } from "../../config";
import { strapiGet } from "../../api/client";
import { DocLine } from "../DocList/DocList";

export default function TCStandartForms() {
  const [forms, setForms] = useState([]);

  useEffect(() => {
    strapiGet(`/api/tipovye-formy-dokumentovs?populate=*`)
      .then((data) => {
        setForms(data.data);
      })
      .catch((err) => {
        console.error(err);
        setForms([]);
      });
  }, []);
  
  return (
    <div className="page-grid__content">
      {forms &&
        forms?.map((item, index) => (
          <div key={index}>
            <h3 className="row-docs-age__caption line-bottom">{item.title}</h3>
            <ul>
              {item &&
                item.files &&
                item.files?.map((item, index) => (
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
        ))}
    </div>
  );
}
