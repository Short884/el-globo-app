import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * Guarda la sesión de forma segura en el celular (SecureStore).
 * En la web (para probar desde la PC) usa localStorage, porque SecureStore no existe ahí.
 */
const web = () => (globalThis as any).localStorage as
  | { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
  | undefined;

export const storage = {
  async get(clave: string): Promise<string | null> {
    if (Platform.OS === 'web') return web()?.getItem(clave) ?? null;
    return SecureStore.getItemAsync(clave);
  },
  async set(clave: string, valor: string): Promise<void> {
    if (Platform.OS === 'web') {
      web()?.setItem(clave, valor);
      return;
    }
    await SecureStore.setItemAsync(clave, valor);
  },
  async remove(clave: string): Promise<void> {
    if (Platform.OS === 'web') {
      web()?.removeItem(clave);
      return;
    }
    await SecureStore.deleteItemAsync(clave);
  },
};
