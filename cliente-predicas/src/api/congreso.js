import { requestLista } from "./client";

export const getCongreso = () => requestLista("/api/congreso");
