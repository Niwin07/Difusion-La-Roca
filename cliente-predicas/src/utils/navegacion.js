let porAtras = false;

// Se anota acá, antes de que el router cambie de pantalla.
window.addEventListener("popstate", () => (porAtras = true), { capture: true });
window.addEventListener("pushState", () => (porAtras = false), { capture: true });

// Si a la pantalla actual se llegó con Atrás (o Adelante).
export const llegoPorAtras = () => porAtras;
