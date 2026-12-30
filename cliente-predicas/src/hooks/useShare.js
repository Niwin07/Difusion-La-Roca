import { useToast } from "../context/ToastContext";

export function useShare() {
  const showToast = useToast();

  return async ({ titulo, predicador, url }) => {
    if (navigator.share) {
      try {
        // El enlace va solo en `url`: el teléfono lo suma al texto, y ponerlo en
        // los dos lados lo repetía en el mensaje.
        await navigator.share({ title: titulo, text: `${titulo}, ${predicador}`, url });
        return;
      } catch (err) {
        // Canceló, o ya tenía abierta la ventana de enviar: no hay que hacer nada.
        if (err?.name === "AbortError" || err?.name === "InvalidStateError") return;
        // Cualquier otra falla: queda copiar el enlace.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast("Enlace copiado. Ya lo podés pegar donde quieras.", "success");
    } catch {
      showToast("No se pudo copiar el enlace.", "error");
    }
  };
}
