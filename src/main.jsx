import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router";
import { LazyMotion, domAnimation, MotionConfig } from "framer-motion";
import App from "./App";
import "./styles/global.css";
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <App />
        </MotionConfig>
      </LazyMotion>
    </BrowserRouter>
  </React.StrictMode>,
);
