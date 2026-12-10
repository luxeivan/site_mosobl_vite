import { motion } from "framer-motion";
import React from "react";
// import { Link } from "react-router-dom";
import TopImage from "../../components/TopImage";
import { addressServer } from "../../config";
import imge52d6b93112691c58929068e092b99f2 from "../../img/e52d6b93112691c58929068e092b99f2.jpg";
import img1 from "../../img/charging/1.png";
import img2 from "../../img/charging/2.png";
import img3 from "../../img/charging/3.png";
import img4 from "../../img/charging/4.png";
import img5 from "../../img/charging/5.png";
import img6 from "../../img/charging/6.png";
import img7 from "../../img/charging/7.png";
import img8 from "../../img/charging/8.png";
import img9 from "../../img/charging/9.png";
import img10 from "../../img/charging/10.png";
import ElectricChargingStations from "../../components/ElectricChargingStations";
import { ConfigProvider, Flex, Image, Typography } from "antd";
import ruRU from 'antd/locale/ru_RU';

// Создаём копию русского языка и меняем нужное поле
const customLocale = {
  ...ruRU,
  Image: {
    ...ruRU.Image,
    preview: 'Посмотреть', // Заменяем стандартную подпись
  },
};

const instalApp = [
  {
    img: img1,
    text: "Скачать приложение"
  },
  {
    img: img2,
    text: "Пройти регистрацию"
  },
  {
    img: img3,
    text: "Привязать банковскую карту или СБП"
  }
]
const useApp = [
  {
    img: img4,
    text: "Выбрать ближайшую зарядную станцию и построить маршрут"
  },
  {
    img: img5,
    text: "Выбрать свой тип коннектора в карточке станции"
  },
  {
    img: img6,
    text: "Выбрать  формат зарядной сессии"
  },
  {
    img: img7,
    text: "Подключить коннектор к электромобилю"
  },
  {
    img: img8,
    text: "Зарядиться"
  },
  {
    img: img9,
    text: "Завершить зарядку"
  },
  {
    img: img10,
    text: "Отключить коннектор"
  },
]

export default React.memo(function ChargingStations() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <TopImage
        image={imge52d6b93112691c58929068e092b99f2}
        title={"Зарядные станции для электромобилей"}
      />
      <div className="page-grid__content" id="content">
        <div className="text-area">
          <ElectricChargingStations />
          <h3 className="charging__title">
            Технические характеристики электрических зарядных станций АО
            «Мособлэнерго»:
          </h3>
          <ul style={{ margin: "0 auto", maxWidth: "1200px" }}>
            <li>
              <p>Мощность от 3,5 до 200 кВт</p>
            </li>
            <li>
              <p>Номинальный ток зарядки от 16 до 300 А</p>
            </li>
            <li>
              <p>Напряжение 220~400 В, однофазный/трехфазных ток – 50/60 Гц</p>
            </li>
            <li>
              <p>Класс защиты от проникновения: IP54</p>
            </li>
            <li>
              <p>
                Класс защиты от механических воздействий: IK8 Температура
                эксплуатации: от -30 °C до +40 °C Управление энергопотреблением:
                мониторинг потребления (по приложению)
              </p>
            </li>
          </ul>
          <h3 className="charging__title">Типы разъемов:</h3>
          <ul style={{ margin: "0 auto", maxWidth: "1200px" }}>
            <li>
              <p>Shuko (стандартная евро розетка)</p>
            </li>
            <li>
              <p>Type2 (MENNEKES)</p>
            </li>
            <li>
              <p>CCS</p>
            </li>
            <li>
              <p>GB/T</p>
            </li>
            <li>
              <p>CHAdeMO</p>
            </li>
          </ul>
          <div>
            <br />
          </div>
          <ConfigProvider locale={customLocale}>

            <div>
              <h3 className="charging__title">
                Удобное приложение для пользователей PUNKT E
              </h3>
              <div>
                <Typography.Title level={4}>Установка приложения</Typography.Title>
                <Flex gap={10} wrap="wrap">
                  <Image.PreviewGroup>

                    {instalApp.map((item, index) => <Flex key={index} vertical align="center">
                      <Image src={item.img} width={200} />
                      <div style={{ width: 200 }}>
                        <Typography.Text>{item.text}</Typography.Text>
                      </div>
                    </Flex>)}
                  </Image.PreviewGroup>
                </Flex>
              </div>
              <div>
                <Typography.Title level={4}>Этапы процесса зарядки электромобиля</Typography.Title>
                <Flex gap={10} wrap="wrap">
                  <Image.PreviewGroup>
                    {useApp.map((item, index) => <Flex key={index} vertical align="center">
                      <Image src={item.img} width={200} height={400} preview={{
                        title: "Посмотреть"
                      }} />
                      <div style={{ width: 200 }}>
                        <Typography.Text>{item.text}</Typography.Text>
                      </div>
                    </Flex>)}
                  </Image.PreviewGroup>
                </Flex>
              </div>
            </div>
          </ConfigProvider>
          {/* <p style={{ textAlign: "center" }}>
              <img alt="быстрый способ зарядить автомобиль" src={`${addressServer}/uploads/24b2a02a593a04f610f047315a9c21f0_2c1a9efef7.jpg?updated_at=2022-11-14T11:45:15.654Z`} title="Слайд1.jpg" loading="lazy" decoding="async"/>
              </p> */}
          {/* <div className="charging-app">
            <div className="charging-app__item">
              <h4 className="charging-app__title">1. Регистрация</h4>
              <img
                className="charging-app__img"
                src={
                  addressServer +
                  "/uploads/1_Registracziya_718f4f32c4.png?updated_at=2023-07-31T06:34:10.423Z"
                }
                alt="1. Регистрация"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="charging-app__item">
              <h4 className="charging-app__title">2. Выбор станции</h4>
              <img
                className="charging-app__img"
                src={
                  addressServer +
                  "/uploads/2_Vybor_stanczii_114ea0584e.png?updated_at=2023-07-31T06:34:11.965Z"
                }
                alt="2. Выбор станции"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="charging-app__item">
              <h4 className="charging-app__title">3. Привязка карты</h4>
              <img
                className="charging-app__img"
                src={
                  addressServer +
                  "/uploads/3_Privyazka_karty_f3ea621b1f.png?updated_at=2023-07-31T06:34:10.679Z"
                }
                alt="3. Привязка карты"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="charging-app__item">
              <h4 className="charging-app__title">4. Зарядка</h4>
              <img
                className="charging-app__img"
                src={
                  addressServer +
                  "/uploads/4_Zaryadka_3c5ec28cf2.png?updated_at=2023-07-31T06:34:11.999Z"
                }
                alt="4. Зарядка"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="charging-app__item">
              <h4 className="charging-app__title">5. Уведомления</h4>
              <img
                className="charging-app__img"
                src={
                  addressServer +
                  "/uploads/5_Uvedomleniya_79d3dfb7d1.png?updated_at=2023-07-31T06:34:12.115Z"
                }
                alt="5. Уведомления"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="charging-app__item">
              <h4 className="charging-app__title">6. Информация о станции </h4>
              <img
                className="charging-app__img"
                src={
                  addressServer +
                  "/uploads/6_Informacziya_o_stanczii_47927d3aa1.png?updated_at=2023-07-31T06:34:12.261Z"
                }
                alt="6. Информация"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="charging-app__item">
              <h4 className="charging-app__title">7. Выбор режима зарядки</h4>
              <img
                className="charging-app__img"
                src={
                  addressServer +
                  "/uploads/7_Vybor_rezhima_zaryadki_736cfe9034.png?updated_at=2023-07-31T06:34:11.662Z"
                }
                alt="7. Режим зарядки"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="charging-app__item">
              <h4 className="charging-app__title">8. Меню</h4>
              <img
                className="charging-app__img"
                src={
                  addressServer +
                  "/uploads/8_Menyu_a78731c4eb.png?updated_at=2023-07-31T06:34:12.044Z"
                }
                alt="8. Меню"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div> */}
          <h3 className="charging__title">
            ФОТОГРАФИИ ЭЗС УСТАНОВЛЕННЫЕ В «УМНЫХ ОПОРАХ» МОЩНОСТЬЮ 3,5 КВТ
          </h3>
          <p style={{ textAlign: "center" }}>
            <img
              style={{ display: "inline", maxWidth: "100%" }}
              alt="Фотографии ЭЗС установленные в «Умных опорах» мощностью 3,5 кВт.jpg"
              src={`${addressServer}/uploads/0f0e752c1bfd77fadde51f5442e9f82e_bb9c8150a5.jpg?updated_at=2022-11-14T11:45:14.960Z`}
              loading="lazy"
              decoding="async"
            />
          </p>
          <h3 className="charging__title">
            ФОТОГРАФИИ ОТДЕЛЬНОСТОЯЩИХ ЭЗС 3,5 КВТ
          </h3>
          <p style={{ textAlign: "center" }}>
            <img
              style={{ display: "inline", maxWidth: "100%" }}
              alt="Фотографии отдельностоящих ЭЗС 3,5 кВт.jpg"
              src={`${addressServer}/uploads/7fec8b6dd87ab98a2c9daaaef4d71c94_73156842c3.jpg?updated_at=2022-11-14T11:45:15.167Z`}
              loading="lazy"
              decoding="async"
            />
          </p>
          <h3 className="charging__title">
            ФОТОГРАФИИ ОТДЕЛЬНОСТОЯЩИХ ЭЗС 22 КВТ
          </h3>
          <p style={{ textAlign: "center" }}>
            <img
              style={{ display: "inline", maxWidth: "100%" }}
              alt="Фотографии отдельностоящих ЭЗС 22 кВт.jpg"
              src={`${addressServer}/uploads/85efa49946a258785d2db9365a2f0805_ac74800947.jpg?updated_at=2022-11-14T11:45:15.345Z`}
              loading="lazy"
              decoding="async"
            />
          </p>
        </div>
        {/* <div className="row-docs-age">
          <a
            className="doc-line"
            href={`${addressServer}/uploads/919923874bb18cac550bea753d1095fc_8f6a99680c.docx?updated_at=2022-11-14T11:45:14.274Z`}
            download=""
            rel="noopener noreferrer"
            target="_blank"
          >
            <div className="doc-line__wrap-icon">
              <img src={docx} alt="icon docx" loading="lazy" decoding="async"/>
            </div>
            <div className="doc-line__wrap-text">
              <span className="doc-line__name">Часто задаваемые вопросы</span>
              <span className="doc-line__file-info">docx, 16 кб</span>
            </div>
          </a>
        </div> */}
      </div>
    </motion.div>
  );
});
