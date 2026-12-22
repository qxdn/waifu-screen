/// <reference types="vite/client" />

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { initFullscreen } from "./stores/useFullscreen";
import { StageProvider } from "./stage/StageProvider";
import { ThemeProvider } from "./theme/ThemeProvider";

// 在 React 挂载前初始化一次，避免 StrictMode 重复注册监听。
function init() {
  const stopFullscreen = initFullscreen();
  if (import.meta.hot) import.meta.hot.dispose(stopFullscreen);
}

init();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <StageProvider>
        <App />
      </StageProvider>
    </ThemeProvider>
  </StrictMode>,
);
