import { useState } from "react";
import { useLocation } from "wouter";
import { Search } from "lucide-react";
import styles from "./Header.module.css";

// Solo en escritorio: lleva a Buscar con lo escrito.
export function BuscadorEncabezado() {
  const [texto, setTexto] = useState("");
  const [, navegar] = useLocation();

  const alEnviar = (e) => {
    e.preventDefault();
    const limpio = texto.trim();
    navegar(limpio ? `/buscar?texto=${encodeURIComponent(limpio)}` : "/buscar");
  };

  return (
    <form role="search" className={styles.buscador} onSubmit={alEnviar}>
      <Search size={22} strokeWidth={2.4} aria-hidden="true" />
      <input
        type="search"
        aria-label="Buscar por nombre o fecha"
        placeholder="Nombre o fecha"
        autoComplete="off"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />
      <button type="submit">Buscar</button>
    </form>
  );
}
