import { request, requestLista } from "./client";

const VAPID_PUBLIC_KEY =
  "BEj0bljV1CUaqUOPLuCFnOzDPS55OF0kEMm0sBuMKv-B2wMPMzFD1jlVxY_XkhcyL6ObNTDFSuy5fgaAEjUZto0";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}

// Pide permiso, se suscribe al push manager del navegador y registra la
// suscripción en el backend. Devuelve { ok: true } o { ok: false, reason }.
export async function activarNotificaciones() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    return { ok: false, reason: "unsupported" };
  }

  const permiso = await Notification.requestPermission();
  if (permiso !== "granted") {
    return { ok: false, reason: "denied" };
  }

  const registration = await navigator.serviceWorker.ready;
  const suscripcion = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
  });

  await request("/api/subscribe", { method: "POST", body: suscripcion.toJSON() });
  return { ok: true };
}

// Vuelve a registrar en el servidor la suscripción de quien YA dio permiso,
// sin mostrar ningún cartel. Sirve para que nadie se quede sin avisos si la
// base de datos pierde las suscripciones (como pasó al migrar de base) o si
// el navegador renovó la suscripción por su cuenta. Corre como mucho una vez
// por día por dispositivo.
const CLAVE_ULTIMA_RESINCRONIZACION = "push_resync";
const UN_DIA_MS = 24 * 60 * 60 * 1000;

export async function resincronizarSuscripcion() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  const ultima = Number(localStorage.getItem(CLAVE_ULTIMA_RESINCRONIZACION) || 0);
  if (Date.now() - ultima < UN_DIA_MS) return;

  const registration = await navigator.serviceWorker.ready;
  let suscripcion = await registration.pushManager.getSubscription();
  if (!suscripcion) {
    // El permiso ya está dado, así que esto no le pregunta nada al usuario.
    suscripcion = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
  }

  await request("/api/subscribe", { method: "POST", body: suscripcion.toJSON() });
  localStorage.setItem(CLAVE_ULTIMA_RESINCRONIZACION, String(Date.now()));
}

export const notifyCustom = ({ title, body, url, password }) =>
  request("/api/notify-custom", { method: "POST", body: { title, body, url, password } });

export const getNotifyHistory = (password) =>
  requestLista("/api/notify-history", { method: "POST", body: { password } });

export const sendTestPush = (password) =>
  request("/api/test-push", { method: "POST", body: { password } });
