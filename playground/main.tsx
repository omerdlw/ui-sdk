import "./site.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { Site } from "./site/site";

const root = document.getElementById("root");
if (!root) throw new Error("The playground has no #root.");

createRoot(root).render(
  <StrictMode>
    <Site />
  </StrictMode>,
);
