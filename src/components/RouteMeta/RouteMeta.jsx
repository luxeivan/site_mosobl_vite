import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { resolveMeta, SITE_NAME, SITE_URL } from "../../seo/meta";

/** Находит или создаёт <meta> и проставляет значение. */
function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let tag = document.head.querySelector(
    `meta[${attrName}="${attrValue}"]`,
  );
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

/** Находит или создаёт <link rel="..."> с нужным href. */
function upsertLink(rel, href) {
  let tag = document.head.querySelector(`link[rel="${rel}"]`);
  if (!tag) {
    tag = document.createElement("link");
    tag.setAttribute("rel", rel);
    document.head.appendChild(tag);
  }
  tag.setAttribute("href", href);
}

/**
 * Подставляет title, description, og-теги и canonical для текущего маршрута.
 * Ничего не рендерит — только обновляет <head>.
 */
export default function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = resolveMeta(pathname);

    document.title = meta.title;
    upsertMeta("name", "description", meta.description);

    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("property", "og:type", "website");
    upsertMeta("property", "og:title", meta.title);
    upsertMeta("property", "og:description", meta.description);
    upsertMeta("property", "og:url", meta.canonicalUrl);
    upsertMeta("property", "og:locale", "ru_RU");

    upsertMeta("name", "robots", meta.noindex ? "noindex, nofollow" : "index, follow");

    upsertLink("canonical", meta.canonicalUrl);

    // Для открытого графа нужен базовый адрес сайта
    if (!document.head.querySelector('meta[property="og:image"]')) {
      upsertMeta("property", "og:image", `${SITE_URL}/favicon-32x32.png`);
    }
  }, [pathname]);

  return null;
}
