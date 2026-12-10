import React, { useEffect, useState } from "react";
import { addressServer } from "../../config";
import { strapiGet } from "../../api/client";
import { DocLine } from "../DocList/DocList";

export default function MDNetworkLosses() {
  const [files, setFiles] = useState([]);

  useEffect(() => {
    strapiGet(`/api/meropriyatiya-po-snizheniyu-poter-v-setyahs?populate=*`)
      .then((data) => {
        setFiles(data.data);
      })
      .catch((err) => {
        console.error(err);
        setFiles([]);
      });
  }, []);
  return (
    <div className="page-grid__content">
      {files &&
        files
          // .sort((a, b) => {
          //   return parseInt(a.title, 10) - parseInt(b.title, 10);
          // })
          .map((item, index) => (
            <div key={index}>
              <h3 className="row-docs-age__caption line-bottom">
                {item.title}
              </h3>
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
              <div className="text-area">
                <p className="text-md">{item.text}</p>
              </div>
            </div>
          ))}
    </div>
  );
}
