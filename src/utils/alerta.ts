import { Alert as AlertNativo, Platform } from 'react-native';
import type { AlertButton } from 'react-native';

/**
 * Alert.alert de React Native no hace nada en el navegador. Este reemplazo usa los
 * diálogos nativos del celular y, en la web, window.alert / window.confirm, para que
 * las confirmaciones y los avisos también funcionen al probar la app desde la PC.
 */
export const Alert = {
  alert(titulo: string, mensaje?: string, botones?: AlertButton[]): void {
    if (Platform.OS !== 'web') {
      AlertNativo.alert(titulo, mensaje, botones);
      return;
    }
    const g = globalThis as any;
    const texto = mensaje ? `${titulo}\n\n${mensaje}` : titulo;

    if (!botones || botones.length === 0) {
      g.alert?.(texto);
      return;
    }
    if (botones.length === 1) {
      g.alert?.(texto);
      botones[0].onPress?.();
      return;
    }
    const cancelar = botones.find((b) => b.style === 'cancel');
    const confirmar = botones.find((b) => b !== cancelar) ?? botones[0];
    const aceptado = g.confirm ? g.confirm(texto) : true;
    (aceptado ? confirmar : cancelar)?.onPress?.();
  },
};
