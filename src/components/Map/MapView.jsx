import { useEffect, useRef, useState } from "react";
import "ol/ol.css";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import ClusterSource from "ol/source/Cluster";
import XYZ from "ol/source/XYZ";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import Overlay from "ol/Overlay";
import { fromLonLat } from "ol/proj";
import { createEmpty, extend, isEmpty } from "ol/extent";
import { Style, Icon, Circle, Fill, Stroke, Text } from "ol/style";
import { defaults as defaultControls, Zoom } from "ol/control";
import styles from "./MapView.module.css";

/** Подложка 2ГИС (стандартная схема XYZ, ключ не нужен). */
const TILES_URL =
  import.meta.env.VITE_MAP_TILES_URL ||
  "https://tile{1-4}.maps.2gis.com/tiles?x={x}&y={y}&z={z}&v=1.1";
const TILES_ATTRIBUTION = '© 2ГИС';

/** Маркер по умолчанию: капля в фирменном оранжевом. */
const DEFAULT_ICON =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="44" viewBox="0 0 32 44">
       <path d="M16 0C7.2 0 0 7.2 0 16c0 11.8 16 28 16 28s16-16.2 16-28C32 7.2 24.8 0 16 0z" fill="#e37021"/>
       <circle cx="16" cy="16" r="6" fill="#ffffff"/>
     </svg>`,
  );

/** Приводит [lat, lon] к числам; отбрасывает пустые и нулевые значения CMS. */
const toCoords = (coords) => {
  if (!Array.isArray(coords) || coords.length < 2) return null;
  if (coords[0] === null || coords[0] === undefined || coords[0] === "") return null;
  if (coords[1] === null || coords[1] === undefined || coords[1] === "") return null;
  const lat = Number(coords[0]);
  const lon = Number(coords[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  if (lat === 0 && lon === 0) return null;
  return [lat, lon];
};

const iconStyle = (src, imgSize, scale = 1, opacity = 1) =>
  new Style({
    image: new Icon({
      src: src || DEFAULT_ICON,
      anchor: [0.5, 1],
      crossOrigin: "anonymous",
      opacity,
      ...(imgSize ? { imgSize, scale } : {}),
    }),
  });

/** Маркер-подпись: точка с текстом на плашке (аналог islands#stretchyIcon). */
const labelStyle = (text, color = "#e37021") =>
  new Style({
    image: new Circle({
      radius: 6,
      fill: new Fill({ color }),
      stroke: new Stroke({ color: "#ffffff", width: 2 }),
    }),
    text: new Text({
      text: String(text),
      font: "600 12px Arial, Helvetica, sans-serif",
      fill: new Fill({ color: "#ffffff" }),
      backgroundFill: new Fill({ color }),
      backgroundStroke: new Stroke({ color: "#ffffff", width: 1 }),
      padding: [4, 8, 4, 8],
      offsetY: -16,
    }),
  });

/** Иконки кластеров держим в кэше: одна и та же композиция не перерисовывается. */
const clusterIcons = {};
const CLUSTER_ICON_SIZE = 40;

/** Состав кластера: сколько точек каждого цвета. */
const clusterComposition = (members) => {
  // имя Map занято классом карты OpenLayers — считаем обычным объектом
  const counts = {};
  members.forEach((member) => {
    const color = (member.get("marker") || {}).color;
    if (color) counts[color] = (counts[color] || 0) + 1;
  });
  return counts;
};

const pieSlice = (cx, cy, radius, from, to) => {
  const large = to - from > Math.PI ? 1 : 0;
  const x1 = cx + radius * Math.cos(from);
  const y1 = cy + radius * Math.sin(from);
  const x2 = cx + radius * Math.cos(to);
  const y2 = cy + radius * Math.sin(to);
  return `M${cx} ${cy}L${x1.toFixed(2)} ${y1.toFixed(2)}A${radius} ${radius} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z`;
};

/** Кружок-диаграмма: сектора по мощностям, в центре — количество станций. */
const buildClusterIcon = (counts, total) => {
  const size = CLUSTER_ICON_SIZE;
  const c = size / 2;
  const r = c - 2;
  const entries = Object.entries(counts);
  const fontSize = total > 999 ? 9 : total > 99 ? 10 : 12;

  let slices = "";
  if (entries.length === 1) {
    slices = `<circle cx="${c}" cy="${c}" r="${r}" fill="${entries[0][0]}"/>`;
  } else {
    let angle = -Math.PI / 2;
    slices = entries
      .map(([color, count]) => {
        const next = angle + (count / total) * 2 * Math.PI;
        const slice = `<path d="${pieSlice(c, c, r, angle, next)}" fill="${color}" stroke="#ffffff" stroke-width="0.7"/>`;
        angle = next;
        return slice;
      })
      .join("");
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${c}" cy="${c}" r="${r}" fill="#ffffff"/>
      ${slices}
      <circle cx="${c}" cy="${c}" r="${r * 0.62}" fill="#ffffff"/>
      <text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central"
            font-family="Arial, Helvetica, sans-serif" font-size="${fontSize}"
            font-weight="600" fill="#3a4558">${total}</text>
    </svg>`;

  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
};

const clusterStyle = (members) => {
  const total = members.length;
  const counts = clusterComposition(members);
  const signature = `${total}|${Object.entries(counts)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([color, count]) => `${color}:${count}`)
    .join(",")}`;

  if (!clusterIcons[signature]) {
    // кэш не должен расти бесконечно при зуме
    if (Object.keys(clusterIcons).length > 400) {
      Object.keys(clusterIcons).forEach((key) => delete clusterIcons[key]);
    }
    clusterIcons[signature] = buildClusterIcon(counts, total);
  }

  return new Style({
    image: new Icon({
      src: clusterIcons[signature],
      imgSize: [CLUSTER_ICON_SIZE, CLUSTER_ICON_SIZE],
      anchor: [0.5, 0.5],
    }),
  });
};

const markerStyle = (marker = {}) => {
  if (marker.icon)
    return iconStyle(
      marker.icon,
      marker.iconImgSize,
      marker.iconScale,
      marker.iconOpacity ?? 1,
    );
  if (marker.label) return labelStyle(marker.label, marker.labelColor);
  return iconStyle();
};

/**
 * Карта на OpenLayers (подложка OpenStreetMap) — замена Яндекс.Карт.
 *
 * @param {number[]} center    центр [широта, долгота]
 * @param {number}   zoom      начальный зум
 * @param {Array}    markers   [{ id, coordinates: [lat, lon], title, hint, popup, icon, label }],
 *                             где `popup` — HTML-строка для балуна, `icon` — URL картинки-маркера
 *                             (+ `iconImgSize` и `iconScale`), `label` — текст на плашке
 *                             (+ `labelColor`)
 * @param {boolean}  cluster   объединять близкие маркеры в кластеры
 * @param {number}   clusterMaxZoom до какого зума нужны кластеры (дальше — отдельные маркеры)
 * @param {boolean}  fitBounds показывать все маркеры в кадре
 * @param {number}   height    высота карты в px (по умолчанию — из CSS, 500)
 * @param {string}   className дополнительный класс
 */
export default function MapView({
  center = [55.7539, 37.6208],
  zoom = 9,
  markers = [],
  cluster = false,
  clusterMaxZoom = 15,
  fitBounds = true,
  tilesUrl = TILES_URL,
  height,
  className,
}) {
  const [zoomLevel, setZoomLevel] = useState(Math.round(zoom));
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const popupRef = useRef(null);
  const popupContentRef = useRef(null);
  const markerLayerRef = useRef(null);
  const fitRef = useRef(null);

  // Инициализация — один раз
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    // Балун: содержимое + кнопка закрытия
    const popupElement = document.createElement("div");
    popupElement.className = styles.popup;

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = styles.popupClose;
    closeButton.setAttribute("aria-label", "Закрыть");
    closeButton.innerHTML = "&times;";

    const popupContent = document.createElement("div");
    popupContent.className = styles.popupContent;

    popupElement.append(closeButton, popupContent);
    popupContentRef.current = popupContent;

    const popup = new Overlay({
      element: popupElement,
      autoPan: { animation: { duration: 200 } },
      positioning: "bottom-center",
      offset: [0, -46],
      stopEvent: true,
    });
    popupRef.current = popup;
    closeButton.addEventListener("click", () => popup.setPosition(undefined));

    // view задаём отдельно: при дублировании модулей ol (dev-оптимизация Vite)
    // проверка `instanceof View` внутри Map не срабатывает
    const map = new Map({
      target: containerRef.current,
      layers: [
        new TileLayer({
          source: new XYZ({
            url: tilesUrl,
            attributions: TILES_ATTRIBUTION,
            maxZoom: 19,
          }),
        }),
      ],
      controls: defaultControls({ zoom: false }).extend([new Zoom()]),
      overlays: [popup],
    });
    map.setView(
      new View({
        center: fromLonLat([center[1], center[0]]),
        zoom,
        minZoom: 3,
        maxZoom: 18,
      }),
    );

    const featureAt = (pixel) =>
      map.forEachFeatureAtPixel(pixel, (feature) => feature, {
        // иконка «капля» крепится нижним кончиком, поэтому нужен допуск
        hitTolerance: 10,
        layerFilter: (layer) => layer === markerLayerRef.current,
      });

    map.on("singleclick", (event) => {
      const feature = featureAt(event.pixel);
      if (!feature) {
        popup.setPosition(undefined);
        return;
      }
      const members = feature.get("features");
      if (members && members.length > 1) {
        // клик по кластеру — показываем все его точки в кадре
        const view = map.getView();
        const box = createEmpty();
        members.forEach((member) => {
          extend(box, member.getGeometry().getExtent());
        });
        if (!isEmpty(box)) {
          view.fit(box, {
            padding: [80, 80, 80, 80],
            maxZoom: 17,
            duration: 300,
          });
        } else {
          view.animate({
            center: feature.getGeometry().getCoordinates(),
            zoom: Math.min((view.getZoom() || 8) + 2, 17),
            duration: 300,
          });
        }
        popup.setPosition(undefined);
        return;
      }
      const member = members?.[0] || feature;
      const popupHtml = member.get("popup");
      const title = member.get("title");
      if (!popupHtml && !title) return;

      popupContentRef.current.innerHTML =
        popupHtml || `<div class="${styles.popupTitle}">${title}</div>`;
      popup.setPosition(feature.getGeometry().getCoordinates());
    });

    map.on("pointermove", (event) => {
      if (event.dragging) return;
      const hit = featureAt(event.pixel);
      map.getTargetElement().style.cursor = hit ? "pointer" : "";
    });

    // следим за зумом: на близком расстоянии кластеры распадаются на маркеры
    const onResolution = () => {
      const next = Math.round(map.getView().getZoom());
      setZoomLevel((prev) => (prev === next ? prev : next));
    };
    map.getView().on("change:resolution", onResolution);

    mapRef.current = map;
    if (import.meta.env.DEV) {
      // отладка карт в dev
      window.__olMap = map;
      window.__olMaps = [...(window.__olMaps || []).filter(Boolean), map];
    }

    const onKeyDown = (event) => {
      if (event.key === "Escape") popup.setPosition(undefined);
    };
    document.addEventListener("keydown", onKeyDown);

    // Колесо над картой не должно прокручивать страницу. OpenLayers гасит событие
    // только когда зум реально меняется (на границах minZoom/maxZoom — уже нет),
    // поэтому гасим сами.
    const container = containerRef.current;
    const stopWheel = (event) => event.preventDefault();
    container.addEventListener("wheel", stopWheel, { passive: false });

    return () => {
      container.removeEventListener("wheel", stopWheel);
      document.removeEventListener("keydown", onKeyDown);
      map.setTarget(undefined);
      map.dispose();
      mapRef.current = null;
      markerLayerRef.current = null;
      if (import.meta.env.DEV && window.__olMaps) {
        window.__olMaps = window.__olMaps.filter((item) => item !== map);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Центр и зум — только когда реально поменялись значения пропсов
  // (center часто передают литералом, иначе карта возвращалась бы к центру при каждом рендере)
  const viewPropsRef = useRef({ lat: center[0], lon: center[1], zoom });
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const prev = viewPropsRef.current;
    const next = { lat: center[0], lon: center[1], zoom };
    if (prev.lat === next.lat && prev.lon === next.lon && prev.zoom === next.zoom) return;
    viewPropsRef.current = next;
    map.getView().setCenter(fromLonLat([next.lon, next.lat]));
    map.getView().setZoom(next.zoom);
  }, [center, zoom]);

  // Маркеры
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return undefined;

    if (markerLayerRef.current) {
      map.removeLayer(markerLayerRef.current);
      markerLayerRef.current = null;
    }

    const useClusterEarly = cluster && zoomLevel < clusterMaxZoom;

    // Точки с одинаковыми координатами раскладываем по кругу, иначе на близком
    // зуме несколько станций схлопываются в один маркер и вторую не выбрать
    const prepared = markers
      .map((marker) => ({ marker, coords: toCoords(marker.coordinates) }))
      .filter(({ coords }) => coords !== null);

    if (!useClusterEarly) {
      const resolution = map.getView().getResolution() || 1;
      const radius = 34 * resolution;
      const groups = {};
      prepared.forEach((item) => {
        const key = `${item.coords[0].toFixed(5)},${item.coords[1].toFixed(5)}`;
        groups[key] = groups[key] || [];
        groups[key].push(item);
      });
      Object.values(groups).forEach((group) => {
        if (group.length < 2) return;
        const step = (2 * Math.PI) / group.length;
        group.forEach((item, index) => {
          const angle = step * index - Math.PI / 2;
          item.coords = [
            item.coords[0] + (radius * Math.sin(angle)) / 111320,
            item.coords[1] +
              (radius * Math.cos(angle)) /
                (111320 * Math.cos((item.coords[0] * Math.PI) / 180)),
          ];
        });
      });
    }

    const features = prepared
      .map(({ marker, coords }) => {
        const feature = new Feature({
          geometry: new Point(fromLonLat([coords[1], coords[0]])),
        });
        feature.setProperties({
          markerId: marker.id,
          title: marker.title || "",
          hint: marker.hint || "",
          popup: marker.popup || "",
          icon: marker.icon || "",
          marker,
        });
        feature.setStyle(markerStyle(marker));
        return feature;
      });

    if (!features.length) return undefined;

    const useCluster = useClusterEarly;
    const vectorSource = new VectorSource({ features });
    const source = useCluster
      ? new ClusterSource({ distance: 40, source: vectorSource })
      : vectorSource;

    const layer = new VectorLayer({
      source,
      // подписи-плашки перекрывают друг друга — прячем наезжающие
      declutter: markers.some((marker) => marker.label),
      style: (feature) => {
        const members = feature.get("features");
        if (useCluster && members && members.length > 1) {
          return clusterStyle(members);
        }
        const base = members?.[0] || feature;
        return markerStyle(base.get("marker") || { icon: base.get("icon") });
      },
    });

    map.addLayer(layer);
    markerLayerRef.current = layer;

    // подгоняем кадр только при смене набора маркеров, иначе автоподгонка
    // будет возвращать карту назад при каждом зуме колесом
    if (fitBounds && features.length > 1) {
      const signature = `${markers.length}:${markers[0]?.id}:${markers[markers.length - 1]?.id}`;
      if (fitRef.current !== signature) {
        fitRef.current = signature;
        map.getView().fit(vectorSource.getExtent(), {
          padding: [60, 60, 60, 60],
          maxZoom: 13,
          duration: 0,
        });
      }
    }

    return () => {
      if (mapRef.current && markerLayerRef.current === layer) {
        mapRef.current.removeLayer(layer);
        markerLayerRef.current = null;
      }
    };
  }, [markers, cluster, clusterMaxZoom, zoomLevel, fitBounds]);

  return (
    <div
      ref={containerRef}
      className={`${styles.map} ${className || ""}`}
      style={height ? { height } : undefined}
    />
  );
}
