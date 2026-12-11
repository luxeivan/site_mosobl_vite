import React from "react";
import { DocLine } from "../../components/DocList/DocList";
import { addressServer } from "../../config";

export default function TCPasportService() {
  return (
    <div className="page-grid__content">
      <div className="row-docs-age">
        <DocLine href={`${addressServer}/uploads/e66191405790f1b04eef18b07f3de0c1_55fcd7ab3f.docx`} name="Паспорт услуги до 150 кВт" ext="docx" size={26} />
        <DocLine href={`${addressServer}/uploads/8ad7cd4f9c1873b8ecc4b97fc2eff545_e3cdc4ea5c.docx`} name="Паспорт услуги свыше 150 до 670 кВт" ext="docx" size={27} />
        <DocLine href={`${addressServer}/uploads/080712060e4a8c09c94b3addf5d7de9c_6fd3c94c18.docx`} name="Паспорт услуги свыше 670 кВт" ext="docx" size={26} />
        <DocLine href={`${addressServer}/uploads/b29c07bf0864b2500c1042d1abb1346d_1c622b1944.docx`} name="Паспорт услуги восстановление, переоформление" ext="docx" size={29} />
        <DocLine href={`${addressServer}/uploads/f235f9ae93996d22a0a3b5ba1c81492e_ac7e781621.docx`} name="Паспорт услуги перераспределение" ext="docx" size={26} />
        <DocLine href={`${addressServer}/uploads/7b94bc317f03e8aae38d937d9f6776ce_f2dac58a76.docx`} name="Паспорт услуги временное ТП" ext="docx" size={35} />
        <DocLine href={`${addressServer}/uploads/3d129ba1ebe647932d42909301af5b73_346c6863ae.docx`} name="Паспорт услуги временное ТП по передвижным объектам" ext="docx" size={34} />
      </div>
    </div>
  );
}
