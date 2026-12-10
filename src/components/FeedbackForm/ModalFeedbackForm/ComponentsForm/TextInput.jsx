import React, { useId } from "react";
import style from "../ModalFeedbackForm.module.css";

export default function TextInput({ name, desc, required }) {
  // label без htmlFor не связывается с полем — скринридер не читает название
  const id = useId();
  return (
    <div className={style["input-wrapper"]}>
      <label
        htmlFor={id}
        className={`${style.input__description} ${
          required ? style.required : ""
        }`}
      >
        {name}
      </label>
      <input
        id={id}
        className={style.input__feedback}
        type="text"
        name={name}
        placeholder={desc}
        required={required}
      />
    </div>
  );
}
