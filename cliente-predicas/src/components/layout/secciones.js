import { Heart, House, Search } from "lucide-react";
import { IconoCongreso } from "../icons/IconoCongreso";

// Menú de abajo (celular) y de arriba (escritorio): los mismos ítems.
export const SECCIONES = [
  { href: "/", label: "Inicio", icon: House },
  { href: "/buscar", label: "Buscar", icon: Search },
  { href: "/congreso", label: "Congreso", icon: IconoCongreso },
  { href: "/guardadas", label: "Guardadas", icon: Heart },
];
