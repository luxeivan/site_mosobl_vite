import React, { useState } from "react";
import style from "./ModalFeedbackForm.module.css";
import { endpoints } from "../../../config";
import { externalApi, getErrorMessage } from "../../../api/client";
import ModalWindow from "../ModalWindowEnd/ModalWindowEnd";
import themes from "./themes.json";
import TextInput from "./ComponentsForm/TextInput";
import DateInput from "./ComponentsForm/DateInput";
import SelectInput from "./ComponentsForm/SelectInput";
import TextAreaInput from "./ComponentsForm/TextAreaInput";

export default function ModalFeedbackFormAnother({ onClose }) {
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewContent, setPreviewContent] = useState("");
  const [selectTheme, setSelectTheme] = useState(false);
  // idle → sending → sent | error; при отсутствии адреса приёма — не используется
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [mailtoHref, setMailtoHref] = useState("");

  const subjectOf = () =>
    themes.find((item) => item.id == selectTheme)?.name ||
    "Обращение в службу поддержки";

  const consentText =
    "Здравствуйте!\r\n\r\nОтправляя письмо, я даю согласие на обработку персональных данных, а также несу ответственность за полноту и достоверность предоставленной информации.\r\n\r\n";

  const handleSubmit = async (event) => {
    event.preventDefault();
    const subject = subjectOf();

    const fields = Array.from(event.target)
      .filter((item) => item.name)
      .map((item) => ({ name: item.name, value: item.value }));

    // Пока заказчик не дал адрес приёма обращений, форма работает по-старому:
    // показывает текст письма и открывает почтовую программу пользователя.
    if (!endpoints.feedback) {
      const bodyText =
        consentText + fields.map((f) => `${f.name}: ${f.value}\r\n`).join("");
      setPreviewContent(bodyText);
      // Раньше здесь сразу стоял `window.location.href = "mailto:…"` — браузер
      // уходил по внешнему протоколу и страница с формой терялась (а без
      // почтовой программы не происходило вообще ничего). Теперь показываем
      // текст письма и даём ссылку — переход по ней решает пользователь.
      setMailtoHref(
        `mailto:mail@mosoblenergo.ru?subject=${encodeURIComponent(
          subject
        )}&body=${encodeURIComponent(bodyText)}`
      );
      setIsPreviewModalOpen(true);
      return;
    }

    setStatus("sending");
    setError("");
    try {
      await externalApi.post(endpoints.feedback, {
        subject,
        consent: true,
        fields,
      });
      setStatus("sent");
    } catch (e) {
      setStatus("error");
      setError(getErrorMessage(e));
    }
  };

  const handleIssueChange = (event) => {
    setSelectTheme(event.target.value);
  };

  return (
    <>
      <dialog
        className={style.modal__feedback__background}
        aria-label="Форма обращения в АО «Мособлэнерго»"
      >
        <div
          className={style.modal__feedback__content}
          onClick={(e) => e.stopPropagation()}
          style={{ zIndex: 10000 }} // Убедитесь, что z-index установлен
        >
          {status === "sent" ? (
            <div className={style.feedback__result} role="status">
              <h3>Обращение отправлено</h3>
              <p>
                Мы зарегистрировали обращение. Ответ придёт на адрес электронной
                почты, указанный в форме.
              </p>
              <button
                type="button"
                className={style.feedback__button}
                onClick={onClose}
              >
                Закрыть
              </button>
            </div>
          ) : (
            <>
          <h3>
            {endpoints.feedback
              ? "Форма обращения в АО «Мособлэнерго»"
              : "Сформировать текст обращения для почтового сервиса:"}
          </h3>
          <form onSubmit={handleSubmit}>
            <select
              className={style.feedback__select}
              aria-label="Тема обращения"
              onChange={handleIssueChange}
              defaultValue=""
            >
              <option value="" disabled>
                Выберите тему обращения
              </option>
              {themes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            {selectTheme !== false && selectTheme != 4 && (
              <>
                <TextInput required name={"ФИО заявителя"} desc={""} />
                <TextInput
                  required
                  name={"Адрес электронной почты для обратной связи"}
                  desc={""}
                />
                <TextInput
                  required
                  name={"Телефон для обратной связи"}
                  desc={""}
                />
              </>
            )}
            {selectTheme !== false &&
              themes
                .find((item) => item.id == selectTheme)
                // eslint-disable-next-line array-callback-return
                .fields.map((item, index) => {
                  if (item.type == "text")
                    return (
                      <TextInput
                        key={index}
                        required={item.required}
                        name={item.name}
                        desc={item.desc}
                      />
                    );
                  if (item.type == "date")
                    return (
                      <DateInput
                        key={index}
                        name={item.name}
                        desc={item.desc}
                        required={true}
                      />
                    );
                  if (item.type == "select")
                    return (
                      <SelectInput
                        key={index}
                        name={item.name}
                        desc={item.desc}
                        listOptions={item.listOptions}
                        required={item.required}
                      />
                    );
                })}
            {selectTheme !== false && (
              <TextAreaInput
                name={"Комментарий"}
                desc={""}
                required={
                  ![0, 1, 2, 5].includes(Number(selectTheme)) &&
                  Number(selectTheme) !== 4
                }
              />
            )}
            {selectTheme !== false && selectTheme == 4 && (
              <TextInput
                required={false}
                name={"Адрес электронной почты для обратной связи"}
                desc={""}
              />
            )}
            {/* {selectTheme !== false && selectTheme == 4 && (
              <p className={style.photoReminder}>
                Если у Вас есть фото неисправностей линий электропередач,
                пожалуйста, приложите их при отправке письма.
              </p>
            )} */}
            {selectTheme !== false && selectTheme == 5 && (
              <>
                <p className={style.dopinformation__six__form}>
                  <span>
                    С полным списком предоставляемых документов Вы можете
                    ознакомиться на сайте АО «Мособлэнерго» в разделе
                    «Консолидация электросетевого имущества» по ссылке:{" "}
                  </span>
                  <a
                    className={style.a__feedback__up}
                    href="https://mosoblenergo.ru/consolidationOfElectric"
                  >
                    https://mosoblenergo.ru/consolidationOfElectric
                  </a>
                </p>
              </>
            )}
            {selectTheme !== false && selectTheme == 7 && (
              <>
                <p className={style.dopinformation}>
                  <span>
                    С полным списком и условиями оказания дополнительных услуг,
                    а также с формами заявок и перечнем обязательных документов
                    для оказания услуг Вы можете ознакомиться в разделе
                    «Потребителям» по ссылке:{" "}
                  </span>
                  <a
                    className={style.a__feedback__up}
                    href=" https://mosoblenergo.ru/additionalServices"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <u>
                      <b className={style.a__feedback__up}>
                        {" "}
                        https://mosoblenergo.ru/additionalServices
                      </b>
                    </u>
                  </a>
                </p>
                <p className={style.dopinformation}>
                  <span>
                    В случае заинтересованности прикрепите заполненную заявку на
                    дополнительную услугу к письму. Если у Вас остались вопросы
                    свяжитесь с нами по тел.: 8 (495) 780-39-62 доб. 3327, доб.
                    1096, или по e-mail:{" "}
                  </span>
                  <a
                    className={style.a__feedback}
                    href="mailto:uslugi@mosoblenergo.ru"
                  >
                    uslugi@mosoblenergo.ru
                  </a>
                </p>
              </>
            )}
            {selectTheme !== false && selectTheme != 4 && (
              <label className={style.checkboxContainer__feedback}>
                <input
                  className={style.input__feedback}
                  type="checkbox"
                  required
                />
                <span className={style.checkboxText__feedback}>
                  Отправляя письмо, я даю согласие на обработку персональных
                  данных, а также несу ответственность за полноту и достоверность
                  предоставленной информации.
                </span>
              </label>
            )}
            {status === "error" && (
              <p className={style.feedback__error} role="alert">
                {error} Обращение не отправлено — попробуйте ещё раз или
                напишите на{" "}
                <a href="mailto:mail@mosoblenergo.ru">mail@mosoblenergo.ru</a>.
              </p>
            )}
            <button
              type="submit"
              className={style.feedback__button}
              disabled={selectTheme === false || status === "sending"}
            >
              {status === "sending" ? "Отправляем…" : "Отправить"}
            </button>
          </form>
          <button
            type="button"
            className={`${style.feedback__button} ${style.feedback__button_close}`}
            aria-label="Закрыть форму обращения"
            onClick={() => {
              onClose();
            }}
          >
            Закрыть
          </button>
            </>
          )}
        </div>
      </dialog>
      {isPreviewModalOpen && (
        <ModalWindow
          title={themes.find((item) => item.id == selectTheme).name}
          content={previewContent}
          mailto={mailtoHref}
          onClose={() => setIsPreviewModalOpen(false)}
        />
      )}
    </>
  );
}
