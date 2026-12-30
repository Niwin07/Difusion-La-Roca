import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/base.css";
import App from "./App.jsx";
import { seguirModoEntrada } from "./utils/modoEntrada";

// Las versiones anteriores guardaban acá el tema aunque nadie lo eligiera.
// Ahora manda el dispositivo.
try {
  localStorage.removeItem("tema");
} catch {
  // localStorage bloqueado — no hay nada que borrar.
}

seguirModoEntrada();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
