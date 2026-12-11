import React from "react";
import { DocLine } from "../components/DocList/DocList";
import { addressServer } from "../config";
import { motion } from "framer-motion";
import img645bacfd778f59d52bde903ed23400dd from "../img/645bacfd778f59d52bde903ed23400dd.jpg";
import TopImage from "../components/TopImage";
const known = [
  'о готовящихся или свершившихся фактах коррупции, мошенничества, хищений и других угрозах безопасности людей и объектов АО "Мособлэнерго";',
  'о нарушениях при проведении закупочных процедур в АО "Мособлэнерго";',
  'о злоупотреблениях служебным положением и превышении полномочий должностными лицами АО "Мособлэнерго";',
  'о фактах вымогательства при обеспечении процедур технологического присоединения к электросетям АО "Мособлэнерго";',
  "о совершении иных действий, которые наносят или могут нанести материальный ущерб или причинить вред деловой репутации АО «Мособлэнерго».",
];

export default function AntiCorruption() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <TopImage
        image={img645bacfd778f59d52bde903ed23400dd}
        title={"Антикоррупционная деятельность"}
      />
      <div className="page-grid__content">
        <div className="text-area border-bottom">
          <p>Уважаемые посетители!</p>
          <p>
            Обеспечение безопасности энергетических объектов и работников
            компании, антикоррупционная и антитеррористическая деятельность, а
            также обеспечение экономической и информационной безопасности
            являются одними из важнейших задач АО "Мособлэнерго".
          </p>
          <p>Если Вам стало известно:</p>
          <ul>
            {known.map((item, index) => (
              <li key={index}>
                <p style={{ display: "flex", alignItems: "center" }}>
                  {/* <img src={checkIcon} alt="" style={{ marginRight: "10px" }} loading="lazy" decoding="async"/> */}
                  {item}
                </p>
              </li>
            ))}
          </ul>
          <strong>8(495)780-39-62 доб. 3336, 3339</strong>{" "}
          <a className="email-link" href="mailto:sb@mosoblenergo.ru">
            sb@mosoblenergo.ru
          </a>
          <p>Конфиденциальность гарантируем!</p>
        </div>
        <br />{" "}
        <div className="row-docs-age">
          <DocLine href={`${addressServer}/uploads/846ab2624384624e15d406bfa509493c_compressed_64f929ccf4.pdf`} name="Памятка «Что нужно знать о коррупции?»" ext="pdf" size={1024} />
          <DocLine href={`${addressServer}/uploads/Antikorrupczionnaya_politika_AO_Mosoblenergo_6a0ae390ad.pdf`} name="Антикоррупционная политика АО «Мособлэнерго»" ext="pdf" size={5530} />
          {/* Новый док */}
          <DocLine href={`${addressServer}/uploads/Antikorrupczionnye_standarty_AO_Mosoblenergo_7271b39359.pdf`} name="Антикоррупционные стандарты АО «Мособлэнерго»" ext="pdf" size={205} />
        </div>
        <div className="text-line line-bottom">
          <h3>Антитеррористическая деятельность</h3>
        </div>
        <div className="row-docs-age">
          <DocLine href={`${addressServer}/uploads/d795d364887f3cf09a4b919d12bdb3a5_compressed_eda29f5cdd.pdf`} name="Памятка работнику АО «Мособлэнерго»/гражданину при совершении террористического акта с применением химических и отравляющих веществ" ext="pdf" size={126} />

          <DocLine href={`${addressServer}/uploads/b29330c4733153e1db70e06af28b0944_compressed_d299ff6d67.pdf`} name="Памятка работнику АО «Мособлэнерго»/гражданину при обнаружении подозрительного предмета, который может оказаться взрывным устройством на объектах АО «Мособлэнерго», а также захвате в заложники, получении информации о готовящемся террористическом акте" ext="pdf" size={118} />
        </div>
      </div>
    </motion.div>
  );
}
