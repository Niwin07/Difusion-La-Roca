import { useEffect, useState } from "react";

// Mantiene algo dibujado `ms` más después de que deja de estar, para que se vea
// salir. Si vuelve antes, sigue siendo el mismo.
export function usePresencia(presente, ms) {
  const [montado, setMontado] = useState(presente);
  if (presente && !montado) setMontado(true);

  useEffect(() => {
    if (presente || !montado) return;
    const fin = setTimeout(() => setMontado(false), ms);
    return () => clearTimeout(fin);
  }, [presente, montado, ms]);

  return montado;
}
