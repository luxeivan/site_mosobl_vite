// import React from "react";
// import style from "../ModalFeedbackForm.module.css";

// export default function TextAreaInput({ name, desc, required }) {
//   return (
//     <textarea
//       className={style.input__feedback}
//       style={{ resize: "none" }}
//       rows={5}
//       required={required}
//       name={name}
//       placeholder={`${name} ${desc}`}
//     />
//   );
// }

import React, { useId } from "react";
import style from "../ModalFeedbackForm.module.css";

export default function TextAreaInput({ name, desc, required }) {
  const id = useId();
  return (
    <div className={style["input-wrapper"]}>
      <label
        htmlFor={id}
        className={`${style.input__description} ${required ? style.required : ""}`}
      >
        {name}
      </label>
      <textarea
        id={id}
        className={style.input__feedback}
        style={{ resize: "none" }}
        rows={5}
        required={required}
        name={name}
        placeholder={desc}
      />
    </div>
  );
}

