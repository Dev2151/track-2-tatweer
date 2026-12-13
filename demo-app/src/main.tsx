import React from "react";
import ReactDOM from "react-dom/client";
import App from "./ui/App";
import { initHoverFollow } from "./hoverFollow";
import { initGyroFollow } from "./gyroFollow";
import "./styles.css";
import { getTheme, applyTheme } from "./ui/theme";

applyTheme(getTheme());

// The only file that mounts a front end. Another front end replaces `./ui` and
// this file, and keeps `./core` and `./adapters`.
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

initHoverFollow();
initGyroFollow();
