import React from "react";
import { DocLine } from "../components/DocList/DocList";
import { addressServer } from "../config";
import {motion} from 'framer-motion'
import TopImage from "../components/TopImage";
import imgd44292447d1011f8cd441e0234e03505 from "../img/d44292447d1011f8cd441e0234e03505.jpg";

const result =[
    'Повышение надежности электрических сетей и качества потребляемой электроэнергии;',
    'Создание единых условий по технологическому присоединению потребителей;',
    'Отсутствие эксплуатационных затрат и капитальных вложений.',
]

export default function Gardeners() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
      <TopImage image={imgd44292447d1011f8cd441e0234e03505} title={"Вниманию объединений садоводов"} />
      <div className="page-grid__content">
      <div className="text-line">
        <h3 className="line-bottom">Порядок действия заявителя при передаче сетей в АО «Мособлэнерго» </h3>
      </div>
      <div className="grid-block grid-block--v2">
        <div className="vacancies-block">
          <a href={`${addressServer}/uploads/076eb27750fed478b7a8027d4e2c38c8_4a72fa71c4.xlsx?updated_at=2022-10-28T11:51:48.697Z`} download="">
            {" "}
            <h3 className="vacancies-block__caption line-bottom">01. Убедитесь, что ваши сети подключены к сетям АО «Мособлэнерго» </h3>
          </a>{" "}
          <div className="vacancies-block__wrap-text">
            <span className="vacancies-block__text">Найдите Вашу организацию в перечне</span>
            <DocLine href={`${addressServer}/uploads/076eb27750fed478b7a8027d4e2c38c8_4a72fa71c4.xlsx`} name="Перечень некоммерческих объединений граждан" ext="xlsx" size={67} />
          </div>
        </div>
        <div className="vacancies-block">
          <a href={`${addressServer}/uploads/2930f690e9ab6f81b1fabf3b308302f1_236dba3260.docx?updated_at=2022-10-28T11:51:48.250Z`} download="">
            {" "}
            <h3 className="vacancies-block__caption line-bottom">02. Убедитесь, что ваши сети соответствуют условиям для передачи в АО «Мособлэнерго» </h3>
          </a>{" "}
          <div className="vacancies-block__wrap-text">
            <span className="vacancies-block__text">одновременное выполнение всех условий</span>
            <DocLine href={`${addressServer}/uploads/2930f690e9ab6f81b1fabf3b308302f1_236dba3260.docx`} name="Условия передачи сетей" ext="docx" size={21} />
          </div>
        </div>
        <div className="vacancies-block">
          <a href={`${addressServer}/uploads/37cb6a61075931ba8d7434571fbb78a6_e9167ca131.docx?updated_at=2022-10-28T11:51:48.052Z`} download="">
            {" "}
            <h3 className="vacancies-block__caption line-bottom">03. Подготовьте комплект необходимых документов </h3>
          </a>{" "}
          <div className="vacancies-block__wrap-text">
            <span className="vacancies-block__text">соберите максимальное количество документов из перечня</span>
            <DocLine href={`${addressServer}/uploads/37cb6a61075931ba8d7434571fbb78a6_e9167ca131.docx`} name="Перечень документов" ext="docx" size={30} />
          </div>
        </div>
        <div className="vacancies-block">
          <div>
            {" "}
            <h3 className="vacancies-block__caption line-bottom">04. Направьте обращение на адрес АО «Мособлэнерго» </h3>
          </div>{" "}
          <div className="vacancies-block__wrap-text">
            <span className="vacancies-block__text">по прилагаемой форме с приложением документов</span>
            <DocLine href={`${addressServer}/uploads/9c1677d5da28d5ba207427f4ed69922c_27ef2d4556.docx`} name="Форма обращения" ext="docx" size={13} />
            <DocLine href={`${addressServer}/uploads/0fecad9bbfea32d99dab1d6a46d8a333_23f15aa0a4.docx`} name="Способ представления документов" ext="docx" size={13} />
          </div>
        </div>
        <div className="vacancies-block">
          <div>
            {" "}
            <h3 className="vacancies-block__caption line-bottom">05. АО «Мособлэнерго» проводит обследование сетей и экспертизу документов </h3>
          </div>{" "}
          <div className="vacancies-block__wrap-text">
            <span className="vacancies-block__text">в течение 30 дней</span>
          </div>
        </div>
        <div className="vacancies-block">
          <div>
            {" "}
            <h3 className="vacancies-block__caption line-bottom">06. Результат рассмотрения обращения </h3>
          </div>{" "}
          <div className="vacancies-block__wrap-text">
            <span className="vacancies-block__text">
              <br />
            </span>
            <DocLine href={`${addressServer}/uploads/58071ac9efcda88e2e523bd6dc10cd94_c37d3498f9.doc`} name="Заключение договора.doc" ext="doc" size={68} />
            <DocLine href={`${addressServer}/uploads/7c06e5a1b4f87fda9fda6ad439663c8a_776ab83838.docx`} name="Мотивированный отказ" ext="docx" size={21} />
          </div>
        </div>
      </div>
      <div className="text-area">
        <h3 className="line-bottom">Результат:</h3>
        <ul>
        {result.map((item,index)=>
            <li  key={index}>
            <p style={{ display: "flex", alignItems: "center" }}>
              {/* <img src={checkIcon} alt="" style={{ marginRight: "10px" }} loading="lazy" decoding="async"/> */}
              {item}
            </p>
          </li>)}
        </ul>{" "}
      </div>
      </div>
    </motion.div>
  );
}
