import { useEffect, useRef } from "react";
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

const iconStyle = (src, imgSize, scale = 1) =>
  new Style({
    image: new Icon({
      src: src || DEFAULT_ICON,
      anchor: [0.5, 1],
      crossOrigin: "anonymous",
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

const markerStyle = (marker = {}) => {
  if (marker.icon) return iconStyle(marker.icon, marker.iconImgSize, marker.iconScale);
  if (marker.label) return labelStyle(marker.label, marker.labelColor);
  return iconStyle();
};

const clusterStyle = (size) =>
  new Style({
    image: new Circle({
      radius: 16,
      fill: new Fill({ color: "rgba(227, 112, 33, 0.92)" }),
      stroke: new Stroke({ color: "#ffffff", width: 2 }),
    }),
    text: new Text({
      text: String(size),
      fill: new Fill({ color: "#ffffff" }),
      font: "600 13px Oswald, Arial, sans-serif",
    }),
  });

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
 * @param {boolean}  fitBounds показывать все маркеры в кадре
 * @param {number}   height    высота карты в px (по умолчанию — из CSS, 500)
 * @param {string}   className дополнительный класс
 */
export default function MapView({
  center = [55.7539, 37.6208],
  zoom = 9,
  markers = [],
  cluster = false,
  fitBounds = true,
  tilesUrl = TILES_URL,
  height,
  className,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const popupRef = useRef(null);
  const popupContentRef = useRef(null);
  const markerLayerRef = useRef(null);

  // Инициализация — один раз
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const popupElement = document.createElement("div");
    popupElement.className = styles.popup;
    popupContentRef.current = popupElement;

    const popup = new Overlay({
      element: popupElement,
      autoPan: { animation: { duration: 200 } },
      positioning: "bottom-center",
      offset: [0, -46],
      stopEvent: true,
    });
    popupRef.current = popup;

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
        // клик по кластеру — приближаемся к его точкам
        const view = map.getView();
        view.animate({
          center: feature.getGeometry().getCoordinates(),
          zoom: Math.min((view.getZoom() || 8) + 2, 16),
          duration: 300,
        });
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

    mapRef.current = map;
    if (import.meta.env.DEV) window.__olMap = map; // отладка карты в dev

    return () => {
      map.setTarget(undefined);
      mapRef.current = null;
      markerLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Центр и зум
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.getView().setCenter(fromLonLat([center[1], center[0]]));
    map.getView().setZoom(zoom);
  }, [center, zoom]);

  // Маркеры
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return undefined;

    if (markerLayerRef.current) {
      map.removeLayer(markerLayerRef.current);
      markerLayerRef.current = null;
    }

    const features = markers
      .map((marker) => ({ marker, coords: toCoords(marker.coordinates) }))
      .filter(({ coords }) => coords !== null)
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

    const vectorSource = new VectorSource({ features });
    const source = cluster
      ? new ClusterSource({ distance: 40, source: vectorSource })
      : vectorSource;

    const layer = new VectorLayer({
      source,
      // подписи-плашки перекрывают друг друга — прячем наезжающие
      declutter: markers.some((marker) => marker.label),
      style: (feature) => {
        const members = feature.get("features");
        if (cluster && members && members.length > 1) {
          return clusterStyle(members.length);
        }
        const base = members?.[0] || feature;
        return markerStyle(base.get("marker") || { icon: base.get("icon") });
      },
    });

    map.addLayer(layer);
    markerLayerRef.current = layer;

    if (fitBounds && features.length > 1) {
      map.getView().fit(vectorSource.getExtent(), {
        padding: [60, 60, 60, 60],
        maxZoom: 13,
        duration: 0,
      });
    }

    return () => {
      if (mapRef.current && markerLayerRef.current === layer) {
        mapRef.current.removeLayer(layer);
        markerLayerRef.current = null;
      }
    };
  }, [markers, cluster, fitBounds]);

  return (
    <div
      ref={containerRef}
      className={`${styles.map} ${className || ""}`}
      style={height ? { height } : undefined}
    />
  );
}
