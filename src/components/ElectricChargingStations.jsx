import { externalApi } from "../api/client";
import React, { useCallback } from "react";
import { useState } from "react";
import { useEffect } from "react";
import MapView from "./Map/MapView";
import { chargingAddressServer } from "../config";
import chargingIco from "../img/Chargingico.png";
import chargingIco22 from "../img/Chargingico22.png";
import chargingIco150 from "../img/Chargingico150.png";
import chargingIco200 from "../img/Chargingico200.png";
import chargingIco_dis from "../img/Chargingico_dis.png";
import qrpunkte from "../img/charging/qr.png";
import punkte from "../img/charging/b8a82179-eef4-4056-b198-0521b8e9f91d.jpg";

import { utils, writeFileXLSX } from "xlsx";
import { Button, Flex } from "antd";

const iconImageSize = [130, 221];
const iconScale = 0.25;

/** Иконка маркера в зависимости от мощности и доступности ЭЗС. */
const stationIcon = (attributes, statecode) => {
  if (attributes.disabled || statecode !== "available") return chargingIco_dis;
  if (attributes.power == 22) return chargingIco22;
  if (attributes.power == 150) return chargingIco150;
  if (attributes.power == 200) return chargingIco200;
  return chargingIco;
};

const UNAVAILABLE_NOTE =
  "<h4 style='color: red; margin-bottom: 0'>ВРЕМЕННО НЕДОСТУПНА</h4>";

/** Балун для карты всех ЭЗС. */
const stationPopupAll = (attributes, statecode) => `<div>
  <b>Адрес:</b> ${attributes.address}<br>
  <b>Мощность:</b> ${attributes.power} кВт<br>
  <b>Тип разьема:</b> ${attributes.connector_type}<br>
  <b>Режим зарядки:</b> ${attributes.charging_mode}<br>
  <b>Способ монтажа:</b> ${attributes.method_of_installation}<br>
  <b>Мобильное приложение:</b> PUNKT E<br>
  <b>Тех. поддержка:</b> +7 (800) 222-37-00<br>
  <b>Режим работы:</b> ${attributes.operating_mode}<br>
  ${attributes.disabled || statecode !== "available" ? UNAVAILABLE_NOTE : ""}
</div>`;

/** Балун для карты ЭЗС внутри филиала. */
const stationPopupBranch = (attributes, statecode) => `<div>
  <b>Адрес:</b> ${attributes.address}<br>
  <b>Мощность:</b> ${attributes.power} кВт/ч<br>
  <b>Тип разьема:</b> ${attributes.connector_type}<br>
  <b>Режим зарядки:</b> ${attributes.charging_mode}<br>
  <b>Мобильное приложение:</b> ${attributes.mobile_applications}<br>
  <b>Тех. поддержка:</b> ${attributes.support_phone_number}<br>
  <b>Режим работы:</b> ${attributes.operating_mode}<br>
  ${attributes.disabled || statecode !== "available" ? UNAVAILABLE_NOTE : ""}
</div>`;
let tempArray = [];

export default React.memo(function ElectricChargingStations() {
  const [loadingAllStation, setLoadingAllStation] = useState(false);
  // const [listStation, setListStation] = useState([]);
  const [listAllStation, setAllListStation] = useState([]);
  const [listAllStationWithStatus, setAllListStationWithStatus] = useState([]);
  const [allStationForListCity, setAllStationForListCity] = useState([]);
  const [currentOpenRow, setCurrentOpenRow] = useState();
  const [copy, setCopy] = useState([]);
  const [filter, setFilter] = useState({
    power3_5: true,
    power22: true,
    power150: true,
    power200: true,
    unavailable: true,
  });
  // function getStation(page = 1) {
  //   axios
  //     .get(
  //       `${chargingAddressServer}/api/gorodskoj-okrugs?populate=*&pagination[page]=${page}&pagination[pageSize]=100`
  //     )
  //     .then((res) => {
  //       setListStation((prev) => prev.concat(res.data.data));
  //       setCopy((prev) => prev.concat(res.data.data));
  //       //console.log(res.data)
  //       if (
  //         res.data.meta.pagination.pageCount !== res.data.meta.pagination.page
  //       ) {
  //         getStation(res.data.meta.pagination.page + 1);
  //       }
  //     })
  //     .catch((err) => {
  //       console.log(err);
  //     });
  // }
  async function getAllStation(page = 1) {
    await externalApi
      .get(
        `${chargingAddressServer}/api/ezses?populate=*&pagination[page]=${page}&pagination[pageSize]=100`
      )
      .then(async (res) => {
        //await setAllListStation((prev) => prev.concat(res.data.data));
        //console.log('0: ',res.data.data);
        tempArray = tempArray.concat(res.data.data);
        //console.log('1: ',tempArray);
        if (
          res.data.meta.pagination.pageCount !== res.data.meta.pagination.page
        ) {
          await getAllStation(res.data.meta.pagination.page + 1);
        } else {
          // console.log('2: ',tempArray);
          setAllListStation(tempArray);
        }
      })
      .catch((err) => {
        console.log(err);
      });
  }
  useEffect(() => {
    getAllStation();
  }, []);

  // Статусы станций берём из CMS: если станция не отключена (disabled), она доступна.
  // Внешний оператор больше не используется — сетью ЭЗС управляет PUNKT E.
  useEffect(() => {
    if (listAllStation.length > 0) {
      setAllListStationWithStatus(
        listAllStation.map((station) => ({ ...station, statecode: "available" }))
      );
    }
  }, [listAllStation]);
  useEffect(() => {
    // const temp = Object.groupBy(listAllStationWithStatus,({attributes})=>attributes.gorodskoj_okrug.data.attributes.city)
    let temp = listAllStationWithStatus.reduce((acc, obj) => {
      let property = "Без названия";
      if (obj.attributes.gorodskoj_okrug.data) {
        property = obj.attributes.gorodskoj_okrug.data.attributes.city;
      }
      acc[property] = acc[property] || [];
      acc[property].push(obj);
      return acc;
    }, {});
    const newarr = [];
    for (const key in temp) {
      if (temp.hasOwnProperty(key)) {
        newarr.push({ city: key, ezs: temp[key] });
      }
    }
    setAllStationForListCity(newarr);
    setCopy(newarr);
  }, [listAllStationWithStatus]);

  const handlerSearch = useCallback(
    (event) => {
      let copyObj = JSON.parse(JSON.stringify(copy));
      if (copyObj) {
        copyObj = copyObj.filter((element, index) =>
          element.city.toLowerCase().includes(event.target.value.toLowerCase())
        );
        setAllStationForListCity(copyObj);
      }
    },
    [copy]
  );

  const handlerClear = useCallback((event) => {
    const searchInput = document.querySelector(
      ".informationDisclosures_search"
    );
    if (searchInput) {
      searchInput.value = "";
      searchInput.click();
    }
  }, []);

  // const handlerSearch = (event) => {
  //   let copyObj = JSON.parse(JSON.stringify(copy));
  //   if (copyObj) {
  //     copyObj = copyObj.filter((element, index) =>
  //       element.city.toLowerCase().includes(event.target.value.toLowerCase())
  //     );
  //     setAllStationForListCity(copyObj);
  //   }
  // };

  // const handlerClear = (event) => {
  //   document.querySelector(".informationDisclosures_search").value = "";
  //   document.querySelector(".informationDisclosures_search").click();
  // };

  const getXlsxFile = () => {
    setLoadingAllStation(true);
    const arrayStation = listAllStation.map((item) => {
      return {
        Адрес: item.attributes.address,
        "Режим зарядки": item.attributes.charging_mode,
        "Тип разьема": item.attributes.connector_type,
        Статус: item.attributes.disabled ? "Временно отключена" : "Работает",
        Широта: item.attributes.latitude,
        Долгота: item.attributes.longitude,
        "Метод установки": item.attributes.method_of_installation,
        "Мобильное приложение": item.attributes.mobile_applications,
        "Кол-во разьемов": item.attributes.number_of_connectors,
        "Режим работы": item.attributes.operating_mode,
        Мощность: item.attributes.power,
        "Тех. поддержка": item.attributes.support_phone_number,
      };
    });
    const wb = utils.book_new();
    const ws = utils.json_to_sheet(arrayStation);
    ws["!cols"] = [{ wch: 50 }];
    utils.book_append_sheet(wb, ws, "Таблица1");
    writeFileXLSX(wb, "ЭЗС Мособлэнерго.xlsx");
    setLoadingAllStation(false);
  };

  const changePower3_5 = (event) => {
    setFilter({ ...filter, power3_5: !filter.power3_5 });
  };
  const changePower22 = (event) => {
    setFilter({ ...filter, power22: !filter.power22 });
  };
  const changePower150 = (event) => {
    setFilter({ ...filter, power150: !filter.power150 });
  };
  const changePower200 = (event) => {
    setFilter({ ...filter, power200: !filter.power200 });
  };
  const changeUnavailable = (event) => {
    setFilter({ ...filter, unavailable: !filter.unavailable });
  };

  return (
    <>
      {/* <h2>Карта электрических зарядных станций</h2> */}

      <Flex wrap="wrap" justify="center" align="center" gap={10} style={{ marginBottom: 20 }}>
        <div className="qr-punkte-comp__text-area">
          <div className="qr-punkte-comp__title-area">
            <img src={punkte} alt="текст" loading="lazy" decoding="async" width={500} height={500}/>
            <h3 style={{ textTransform: "inherit" }}>
              PUNKT E
            </h3>
          </div>
          <p>Мобильное приложение для управления ЭЗС АО «Мособлэнерго»</p>

          <p>
            Круглосуточная техническая поддержка:{" "}
            <a href="tel:+78002509779" className="qr-punkte-comp__tel">
              +7 (800) 222-37-00
            </a>
          </p>
        </div>
        <div className="qr-punkte-comp__qr-area">
          <div className="qr-punkte-comp__qr">
            <img src={qrpunkte} alt="Playmarket" className="qr-punkte-comp__img" loading="lazy" decoding="async" width={1584} height={1584}/>
            <a
              // type="button"
              className="qr-punkte-comp__link"
              href="https://punkt-e.ru/app"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Button size="large" type="primary" ><span style={{ color: "#fff" }}>Скачать приложение</span></Button>
            </a>
          </div>
          {/* Старое приложение оператора-предшественника больше не используется */}
        </div>
      </Flex>

      {listAllStationWithStatus.length > 0 ? (
        <>
          <h3 style={{ marginBottom: "5px" }}>Отображать на карте:</h3>
          <div
            style={{ display: "flex", marginBottom: "-15px", flexWrap: "wrap" }}
          >
            <div
              className="form-check"
              style={{
                display: "flex",
                alignItems: "center",
                marginRight: "20px",
              }}
            >
              <input
                className="form-check-input"
                type="checkbox"
                onChange={changePower3_5}
                checked={filter.power3_5}
                id="power3_5"
                style={{ width: "20px", height: "20px", marginRight: "10px" }}
              />
              <label
                className="form-check-label"
                htmlFor="power3_5"
                style={{ display: "flex", alignItems: "center" }}
              >
                <h4 style={{ marginBottom: "0" }}>- 3,5 кВт: </h4>
                <img style={{ width: `25px` }} src={chargingIco} alt="текст" loading="lazy" decoding="async" width={130} height={221}/>
              </label>
            </div>
            <div
              className="form-check"
              style={{
                display: "flex",
                alignItems: "center",
                marginRight: "20px",
              }}
            >
              <input
                className="form-check-input"
                type="checkbox"
                onChange={changePower22}
                checked={filter.power22}
                id="power22"
                style={{ width: "20px", height: "20px", marginRight: "10px" }}
              />
              <label
                className="form-check-label"
                htmlFor="power22"
                style={{ display: "flex", alignItems: "center" }}
              >
                <h4 style={{ marginBottom: "0" }}>- 22 кВт: </h4>
                <img
                  style={{ width: `25px` }}
                  src={chargingIco22}
                  alt="текст"
                  loading="lazy"
                  decoding="async"
                  width={130}
                  height={221}
                />
              </label>
            </div>
            <div
              className="form-check"
              style={{
                display: "flex",
                alignItems: "center",
                marginRight: "20px",
              }}
            >
              <input
                className="form-check-input"
                type="checkbox"
                onChange={changePower150}
                checked={filter.power150}
                id="power150"
                style={{ width: "20px", height: "20px", marginRight: "10px" }}
              />
              <label
                className="form-check-label"
                htmlFor="power150"
                style={{ display: "flex", alignItems: "center" }}
              >
                <h4 style={{ marginBottom: "0" }}>- 150 кВт: </h4>
                <img
                  style={{ width: `25px` }}
                  src={chargingIco150}
                  alt="текст"
                  loading="lazy"
                  decoding="async"
                  width={130}
                  height={221}
                />
              </label>
            </div>
            <div
              className="form-check"
              style={{
                display: "flex",
                alignItems: "center",
                marginRight: "20px",
              }}
            >
              <input
                className="form-check-input"
                type="checkbox"
                onChange={changePower200}
                checked={filter.power200}
                id="power200"
                style={{ width: "20px", height: "20px", marginRight: "10px" }}
              />
              <label
                className="form-check-label"
                htmlFor="power200"
                style={{ display: "flex", alignItems: "center" }}
              >
                <h4 style={{ marginBottom: "0" }}>- 200 кВт: </h4>
                <img
                  style={{ width: `25px` }}
                  src={chargingIco200}
                  alt="текст"
                  loading="lazy"
                  decoding="async"
                  width={130}
                  height={221}
                />
              </label>
            </div>
            <div
              className="form-check"
              style={{
                display: "flex",
                alignItems: "center",
                marginRight: "20px",
              }}
            >
              <input
                className="form-check-input"
                type="checkbox"
                onChange={changeUnavailable}
                checked={filter.unavailable}
                id="unavailable"
                style={{ width: "20px", height: "20px", marginRight: "10px" }}
              />
              <label
                className="form-check-label"
                htmlFor="unavailable"
                style={{ display: "flex", alignItems: "center" }}
              >
                <h4 style={{ marginBottom: "0" }}>- временно недоступна: </h4>
                <img
                  style={{ width: `25px` }}
                  src={chargingIco_dis}
                  alt="текст"
                  loading="lazy"
                  decoding="async"
                  width={130}
                  height={221}
                />
              </label>
            </div>
          </div>
          <MapView
            center={[55.754475, 37.621869]}
            zoom={8}
            cluster
            fitBounds={false}
            markers={listAllStationWithStatus
              .filter((item) => {
                if (item.statecode != "available" && !filter.unavailable)
                  return false;
                if (item.attributes.disabled && !filter.unavailable) return false;
                if (item.attributes.power == 22 && filter.power22) return true;
                if (item.attributes.power == 3.5 && filter.power3_5) return true;
                if (item.attributes.power == 150 && filter.power150) return true;
                if (item.attributes.power == 200 && filter.power200) return true;
                return false;
              })
              .map((item) => ({
                id: item.id,
                coordinates: [
                  item.attributes.latitude,
                  item.attributes.longitude,
                ],
                hint: item.attributes.address,
                icon: stationIcon(item.attributes, item.statecode),
                iconImgSize: iconImageSize,
                iconScale,
                popup: stationPopupAll(item.attributes, item.statecode),
              }))}
          />
        </>
      ) : (
        <>
          <div className="loader-area">
            <span class="loader"></span>
          </div>
        </>
      )}
      {copy.length > 0 && (
        <>
          <input
            type="text"
            className="informationDisclosures_search"
            placeholder="Поиск по городу"
            onChange={handlerSearch}
            onClick={handlerSearch}
          />
          <button className="button__clear" onClick={handlerClear}>
            Очистить
          </button>
        </>
      )}
      {/*--------------------------------------------------------------------------------------------------------------*/}
      {allStationForListCity.map((item, index) => {
        if (item.ezs.length === 0) return null;

        return (
          <div className="accordion-row" key={index}>
            <div
              className="accordion-row__up"
              onClick={(event) => {
                document.querySelectorAll(".accordion-row");
                event.currentTarget
                  .closest(".accordion-row")
                  .classList.toggle("open-accordion");
                event.currentTarget.classList.toggle("active");
                const drop = event.currentTarget
                  .closest(".accordion-row")
                  .querySelector(".accordion-row__drop-down");
                if (drop.style.maxHeight == "") {
                  drop.style.maxHeight = `${drop.scrollHeight + 1200}px`;
                } else {
                  drop.style.maxHeight = "";
                }
              }}
            >
              <span className="accordion-row__text">{item.city}</span>
              <div className="accordion-row__wrap-arrow"></div>
            </div>
            <div className="accordion-row__drop-down">
              <div className="accordion-row__wrapper">
                <div className="wrap-table">
                  <table>
                    <tbody>
                      <tr>
                        <th>Адрес</th>
                        <th>GPS-координаты</th>
                        <th>Мощность (кВт*ч)</th>
                        <th>Тип разъема</th>
                        <th>Режим зарядки</th>
                        <th>Способ монтажа</th>
                        <th>Количество коннекторов</th>
                        <th>Статус</th>
                      </tr>
                      {item.ezs.map((item, index) => (
                        <tr key={index}>
                          <td>{item.attributes.address}</td>
                          <td>
                            {item.attributes.latitude}{" "}
                            {item.attributes.longitude}
                          </td>
                          <td
                            style={(() => {
                              if (item.attributes.power == 22) {
                                return {
                                  backgroundColor: "rgba(0,0,255,1)",
                                  color: "#fff",
                                  textAlign: "center",
                                }
                              } else if (item.attributes.power == 150) {
                                return {
                                  backgroundColor: "rgba(218,132,64,1)",
                                  color: "#000",
                                  textAlign: "center",
                                }
                              } else if (item.attributes.power == 200) {
                                return {
                                  backgroundColor: "rgb(218, 64, 64)",
                                  color: "#000",
                                  textAlign: "center",
                                }
                              } else {
                                return {
                                  backgroundColor: "rgba(0,255,0,1)",
                                  color: "#000",
                                  textAlign: "center",
                                }
                              }
                            })()
                              // item.attributes.power == 22
                              //   ? {
                              //       backgroundColor: "rgba(0,0,255,1)",
                              //       color: "#fff",
                              //       textAlign: "center",
                              //     }
                              //   : {
                              //       backgroundColor: "rgba(0,255,0,1)",
                              //       color: "#000",
                              //       textAlign: "center",
                              //     }
                            }
                          >
                            {item.attributes.power}
                          </td>
                          <td>{item.attributes.connector_type}</td>
                          <td>{item.attributes.charging_mode}</td>
                          <td>{item.attributes.method_of_installation}</td>
                          <td>{item.attributes.number_of_connectors}</td>
                          <td
                            style={
                              item.attributes.disabled ||
                                item.statecode != "available"
                                ? {
                                  backgroundColor: "rgba(255,0,0,1)",
                                  color: "#fff",
                                  textAlign: "center",
                                }
                                : { textAlign: "center" }
                            }
                          >
                            {item.attributes.disabled ||
                              item.statecode != "available"
                              ? "Временно недоступна"
                              : "Доступна"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="open-map">
                  <button
                    type="button"
                    className="open-map__button charging-open-map__button"
                    onClick={(event) => {
                      if (currentOpenRow === index) {
                        setCurrentOpenRow();
                      } else {
                        setCurrentOpenRow(index);
                      }
                    }}
                  >
                    {currentOpenRow === index
                      ? "Скрыть карту"
                      : "Показать на карте"}
                  </button>
                </div>
                {currentOpenRow === index && (
                  <>
                    <MapView
                      center={[
                        item.ezs[0].attributes.latitude,
                        item.ezs[0].attributes.longitude,
                      ]}
                      zoom={11}
                      fitBounds={false}
                      markers={item.ezs.map((station) => ({
                        id: station.id,
                        coordinates: [
                          station.attributes.latitude,
                          station.attributes.longitude,
                        ],
                        hint: station.attributes.address,
                        icon: stationIcon(station.attributes, station.statecode),
                        iconImgSize: iconImageSize,
                        iconScale,
                        popup: stationPopupBranch(
                          station.attributes,
                          station.statecode,
                        ),
                      }))}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <button
        className="planned-notification__link"
        onClick={getXlsxFile}
        disabled={loadingAllStation}
        style={{ display: "block", width: "300px", margin: "30px auto" }}
      >
        {!loadingAllStation ? "Скачать полный список ЭЗС" : "Загрузка..."}
      </button>
    </>
  );
});
