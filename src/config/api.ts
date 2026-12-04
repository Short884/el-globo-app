import { Platform } from 'react-native';
import Constants from 'expo-constants';

const PORT = 3000;
const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

/**
 * En desarrollo con Expo Go, la app corre en el celular pero el backend en tu PC.
 * Expo conoce la IP de la PC (la misma que usa para servir la app), así que la
 * reutilizamos para llegar al backend sin configurar nada.
 */
function detectarHostDeDesarrollo(): string | null {
  const c = Constants as any;
  const uri: string | undefined =
    c?.expoConfig?.hostUri ??
    c?.expoGoConfig?.debuggerHost ??
    c?.manifest2?.extra?.expoGo?.debuggerHost ??
    c?.manifest?.debuggerHost;
  if (!uri) return null;
  const host = uri.split(':')[0];
  return IPV4.test(host) ? host : null;
}

function resolverUrlApi(): string {
  // @ts-ignore: Expo reemplaza process.env.EXPO_PUBLIC_* al compilar
  const desdeEntorno: string | undefined = process.env.EXPO_PUBLIC_API_URL;
  if (desdeEntorno && desdeEntorno.trim()) {
    return desdeEntorno.trim().replace(/\/+$/, '');
  }
  const host = detectarHostDeDesarrollo();
  if (host) return `http://${host}:${PORT}/api`;
  return Platform.OS === 'android'
    ? `http://10.0.2.2:${PORT}/api`
    : `http://localhost:${PORT}/api`;
}

export const API_URL = resolverUrlApi();
