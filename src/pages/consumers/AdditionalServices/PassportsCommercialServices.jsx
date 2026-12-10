import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import TopImage from "../../../components/TopImage";
import img7705c92ee469adb3142aa609f3e9e15a from "../../../img/7705c92ee469adb3142aa609f3e9e15a.jpg";
import { addressServer } from "../../../config";
import Container1600 from "../../../components/Container1600";
import { api } from "../../../api/client";
import { DocLine } from "../../../components/DocList/DocList";

export default function PassportsCommercialServices() {
    const [passports, setPassports] = useState()
    useEffect(() => {
        api.get("/api/dopservis-pasporta?populate=files")
            .then(res => {

                if (res.data.data) {
                    setPassports(res.data.data)
                }
            })
            .catch(err => { console.error(err) })
    }, [])
    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <TopImage title={"Паспорта коммерческих услуг"} image={img7705c92ee469adb3142aa609f3e9e15a} />
            <Container1600>

                <div className="page-grid" style={{ marginTop: 40, marginBottom: 40 }}>
                    <ul>
                        {passports &&
                            passports.files?.sort((a, b) => a.name - b.name).map((item, index) => (
                                <li key={index} className="page-grid__content__li">
                                    <DocLine
                                      href={`${addressServer}${item.url}`}
                                      name={`${item.name}. ${item.alternativeText}`}
                                      ext={item.ext}
                                      size={item.size}
                                    />
                                </li>
                            ))}
                    </ul>
                </div>
            </Container1600>
        </motion.div>
    );
}
