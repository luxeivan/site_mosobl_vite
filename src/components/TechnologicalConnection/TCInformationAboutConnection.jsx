import React from "react";
import { DocLine } from "../../components/DocList/DocList";
import { addressServer } from "../../config";

export default function TCInformationAboutConnection() {
  return (
    <div className="page-grid__content">
      <div className="row-docs-age">
        <DocLine href={`${addressServer}/uploads/Vygruzka_TP_dfc896df84_4d7d5a70c0.pdf`} name="Информация о наличии объема свободной для технологического присоединения потребителей трансформаторной мощности по подстанциям и распределительным пунктам напряжением ниже 35 кВ с дифференциацией по всем уровням напряжения по состоянию на 10.01.2025." ext="pdf" size={1024} />
      </div>
    </div>
  );
}

// import React from "react";
// // import { addressServer } from "../../config";

// export default function TCInformationAboutConnection() {
//   return (
//     <div className="page-grid__content">
//       <div className="row-docs-age">
//         <a
//           href={`${addressServer}/uploads/71983ef3cda2a4cb2c9cee492c405ad0_szhatyj_6f1ee1772a.pdf?updated_at=2022-11-15T11:49:25.233Z`}
//           download=""
//           rel="noopener noreferrer"
//           target="_blank"
//         >
//             <img src={pdf} alt="icon pdf" loading="lazy" decoding="async"/>
//           </div>
//               Информация о наличии объема свободной для технологического
//               присоединения потребителей трансформаторной мощности по
//               подстанциям и распределительным пунктам напряжением ниже 35 кВ с
//               дифференциацией по всем уровням напряжения по состоянию на
//               31.03.2021.
//             </span>
//           </div>
//         </a>
//       </div>
//     </div>
//   );
// }
