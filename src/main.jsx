import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConfigProvider } from "antd";
import "./index.css";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary";
import { antdLocaleWithPreview, antdTheme } from "./theme/antd";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      {/* Локаль и тема antd — одна на всё приложение (см. src/theme/antd.js) */}
      <ConfigProvider locale={antdLocaleWithPreview} theme={antdTheme}>
        <App />
      </ConfigProvider>
    </ErrorBoundary>
  </StrictMode>
);
