import { motion } from "framer-motion";
import React, { useState } from "react";
import TopImage from "../../components/TopImage";
import SideNav from "../../components/SideNav/SideNav";
import img7705c92ee469adb3142aa609f3e9e15a from "../../img/7705c92ee469adb3142aa609f3e9e15a.jpg";
import SPMain from "../../components/ServicePassports/SPMain";
import MDElectricTransmission from "../../components/MainDirections/MDElectricTransmission";
import MDBalance from "../../components/MainDirections/MDBalance";

const submenu = [
  { id: 0, title: "Паспорта услуг" },
  { id: 1, title: "Тарифы на услуги по передаче электрической энергии" },
  { id: 2, title: "Баланс электрической энергии и мощности" },
];
export default function ServicePassports() {
  const [currentPage, setCurrentPage] = useState(0);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
      <TopImage title={"Передача электрической энергии"} image={img7705c92ee469adb3142aa609f3e9e15a} />

      <div className="page-grid">
        <div className="container">
          <div className="page-grid__wrapper">
            <div className="page-grid__sidebar">
              <SideNav items={submenu} current={currentPage} onChange={setCurrentPage} />
            </div>
            {currentPage===0?<SPMain />:false}{/*Главная */}
            {currentPage===1?<MDElectricTransmission />:false}{/*Тарифы на услуги по передаче электрической энергии */}
            {currentPage===2?<MDBalance />:false}{/*Баланс электрической энергии и мощности  */}

          </div>
        </div>
      </div>
    </motion.div>
  );
}
