import React, { useId } from 'react';
import style from '../ModalFeedbackForm.module.css';

export default function DateInput({ name, desc, required }) {
  const id = useId();
  return (
    <div className={style["input-wrapper"]}>
      <label
        htmlFor={`${id}-date`}
        className={`${style.input__description} ${required ? style.required : ""}`}
      >
        {name}
        {desc && <span className={style["desc-text"]}>{desc}</span>}
      </label>
      <div className={style.datetime__container}>
        <input
          id={`${id}-date`}
          className={`${style.input__feedback} ${style.input__date}`}
          type="date"
          name={`${name}_date`}
          required={required}
        />
        <input
          id={`${id}-time`}
          aria-label={`${name}: время`}
          className={`${style.input__feedback} ${style.input__time}`}
          type="time"
          name={`${name}_time`}
          required={required}
        />
      </div>
    </div>
  );
}
