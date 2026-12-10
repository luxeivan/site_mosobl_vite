import axios from "axios";
import { addressServer } from "../config";

const TIMEOUT = 15000;
const RETRIES = 2;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Единый клиент для Strapi (CMS): базовый адрес, таймаут и повтор запроса.
 * Используется для всех запросов к `addressServer`.
 */
export const api = axios.create({
  baseURL: addressServer,
  timeout: TIMEOUT,
});

/**
 * Клиент для внешних сервисов (JTN, n8n, счётчик абонентов, зарядные станции):
 * без базового URL — передаётся полный адрес.
 */
export const externalApi = axios.create({
  timeout: TIMEOUT,
});

function addRetry(instance) {
  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const config = error.config;

      if (!config) return Promise.reject(error);

      const status = error.response?.status;
      const isRetriable =
        !error.response || status === 429 || (status >= 500 && status < 600);
      const attempts = config.__retryCount || 0;

      if (isRetriable && config.method === "get" && attempts < RETRIES) {
        config.__retryCount = attempts + 1;
        await wait(400 * config.__retryCount);

        return instance.request(config);
      }

      return Promise.reject(error);
    }
  );
}

addRetry(api);
addRetry(externalApi);

/**
 * GET к Strapi. Возвращает сразу тело ответа (как `fetch(...).then(r => r.json())`),
 * чтобы в компонентах не дублировать `.then(response => response.json())`.
 *
 * @param {string} path путь относительно `addressServer`, например "/api/news?populate=*"
 * @param {import("axios").AxiosRequestConfig} [config]
 * @returns {Promise<any>}
 */
export const strapiGet = (path, config) =>
  api.get(path, config).then((response) => response.data);

/**
 * GET к внешнему сервису по полному адресу. Возвращает тело ответа.
 *
 * @param {string} url
 * @param {import("axios").AxiosRequestConfig} [config]
 * @returns {Promise<any>}
 */
export const externalGet = (url, config) =>
  externalApi.get(url, config).then((response) => response.data);

/**
 * Человекочитаемое описание ошибки запроса — для вывода в интерфейсе и логах.
 *
 * @param {unknown} error
 * @returns {string}
 */
export function getErrorMessage(error) {
  if (axios.isCancel(error)) return "Запрос отменён";

  const status = error?.response?.status;

  if (status === 404) return "Данные не найдены";
  if (status === 429) return "Слишком много запросов, попробуйте позже";
  if (status >= 500) return "Сервис временно недоступен";
  if (error?.code === "ECONNABORTED") return "Превышено время ожидания ответа";
  if (!error?.response) return "Нет связи с сервером";

  return error?.message || "Не удалось загрузить данные";
}
