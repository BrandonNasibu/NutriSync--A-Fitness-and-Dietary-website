// src/index.js
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Basic CSS reset or any global CSS can be imported here
import "./index.css"; // optional, if you want a global stylesheet

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
