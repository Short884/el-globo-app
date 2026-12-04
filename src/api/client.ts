import axios, { AxiosError, AxiosInstance } from 'axios';
import { API_URL } from '../config/api';

let tokenActual: string | null = null;
let alExpirarSesion: (() => void) | null = null;

export const setAuthToken = (token: string | null) => {
  tokenActual = token;
};

export const setUnauthorizedHandler = (fn: (() => void) | null) => {
  alExpirarSesion = fn;
};

export const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (tokenActual) {
    config.headers.Authorization = `Bearer ${tokenActual}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    // El backend envuelve todas las respuestas exitosas en { data, timestamp }.
    const cuerpo = response.data;
    if (cuerpo && typeof cuerpo === 'object' && 'data' in cuerpo && 'timestamp' in cuerpo) {
      response.data = cuerpo.data;
    }
    return response;
  },
  (error: AxiosError) => {
    const esLogin = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !esLogin && tokenActual) {
      alExpirarSesion?.();
    }
    return Promise.reject(error);
  },
);

/** Convierte cualquier error de red/API en un mensaje legible para el usuario. */
export function getErrorMessage(error: unknown, porDefecto = 'Ocurrió un error inesperado. Intentá nuevamente.'): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return error.code === 'ECONNABORTED'
        ? 'El servidor tardó demasiado en responder. Intentá nuevamente.'
        : 'No se pudo conectar con el servidor. Revisá tu conexión y que el sistema del club esté disponible.';
    }
    const { status, data } = error.response;
    const mensaje = (data as { message?: string | string[] } | undefined)?.message;
    if (Array.isArray(mensaje) && mensaje.length) return mensaje.join('\n');
    if (typeof mensaje === 'string' && mensaje.trim()) return mensaje;
    if (status === 401) return 'Tu sesión no es válida. Ingresá nuevamente.';
    if (status === 403) return 'No tenés permisos para realizar esta acción.';
    if (status === 404) return 'No se encontró lo que buscabas.';
    if (status >= 500) return 'El servidor tuvo un problema. Intentá nuevamente en unos minutos.';
  }
  return porDefecto;
}
