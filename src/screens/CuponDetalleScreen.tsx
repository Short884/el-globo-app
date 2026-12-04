import React from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { Alert } from '../utils/alerta';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Badge, Banner, Button, Card, InfoRow, Screen } from '../components/ui';
import { colorCupon } from './CuentaScreen';
import { useAuth } from '../context/AuthContext';
import type { SocioStackParams } from '../navigation/types';
import { CLUB } from '../config/club';
import { colors, spacing } from '../theme';
import { formatFecha, formatMoney, formatPeriodo, labelZona, nombreCompleto, numeroComprobante, toNum } from '../utils/format';
import { montoRecargo, subtotalCupon } from '../utils/negocio';

type Props = NativeStackScreenProps<SocioStackParams, 'CuponDetalle'>;

export function CuponDetalleScreen({ route }: Props) {
  const { cupon, superado } = route.params;
  const { socio } = useAuth();
  const estado = colorCupon(cupon, superado);
  const recargo = montoRecargo(cupon);
  const comprobante = numeroComprobante(cupon.id);
  const cobrador = cupon.cobrador ? nombreCompleto(cupon.cobrador) : '';
  const esGrupal = !!cupon.grupoFamiliar;

  const compartir = async () => {
    const lineas = [
      `COMPROBANTE ${comprobante}`,
      CLUB.nombre,
      '',
      socio ? `Socio: ${socio.apellido}, ${socio.nombre} (N° ${String(socio.id).padStart(5, '0')})` : '',
      `Período: ${formatPeriodo(cupon.periodo)}`,
      esGrupal ? 'Recibo único de Plan Grupo Familiar' : '',
      '',
      `${esGrupal ? 'Cuota grupal' : 'Cuota social'}: ${formatMoney(cupon.montoCuotaSocial)}`,
      `Actividades: ${formatMoney(cupon.montoActividades)}`,
      `Casillero: ${formatMoney(cupon.montoCasillero)}`,
      recargo > 0 ? `Recargo por mora (${toNum(cupon.recargoPorcentaje)}%): ${formatMoney(recargo)}` : '',
      `TOTAL: ${formatMoney(cupon.montoTotal)}`,
      '',
      `Estado: ${estado.label}${cupon.fechaPago ? ` el ${formatFecha(cupon.fechaPago)}` : ''}`,
    ].filter((l, i, arr) => l !== '' || (arr[i - 1] ?? '') !== '');
    try {
      await Share.share({ title: `Comprobante ${comprobante}`, message: lineas.join('\n') });
    } catch {
      Alert.alert('No se pudo compartir', 'Intentá nuevamente.');
    }
  };

  return (
    <Screen>
      <Card style={styles.encabezado}>
        <Text style={styles.comprobante}>{comprobante}</Text>
        <Text style={styles.periodo}>{formatPeriodo(cupon.periodo)}</Text>
        <Text style={styles.total}>{formatMoney(cupon.montoTotal)}</Text>
        <Badge texto={estado.label.toUpperCase()} fondo={estado.fondo} color={estado.texto} />
      </Card>

      {superado ? (
        <Banner
          tipo="info"
          texto="Este cupón quedó impago y el sistema lo reemitió con recargo en el mes siguiente. La deuda vigente es la del cupón reemitido."
        />
      ) : null}
      {cupon.esReemision ? (
        <Banner
          tipo="advertencia"
          texto={`Reemisión de un período impago, con un recargo del ${toNum(cupon.recargoPorcentaje)}%.`}
        />
      ) : null}

      <Card>
        <Text style={styles.seccion}>Detalle</Text>
        <InfoRow etiqueta={esGrupal ? 'Cuota grupal' : 'Cuota social'} valor={formatMoney(cupon.montoCuotaSocial)} />
        <InfoRow etiqueta="Actividades deportivas" valor={formatMoney(cupon.montoActividades)} />
        <InfoRow etiqueta="Alquiler de casillero" valor={formatMoney(cupon.montoCasillero)} />
        {recargo > 0 ? (
          <InfoRow etiqueta={`Recargo por mora (${toNum(cupon.recargoPorcentaje)}%)`} valor={formatMoney(recargo)} />
        ) : null}
        <InfoRow etiqueta="Subtotal sin recargo" valor={formatMoney(subtotalCupon(cupon))} />
        <InfoRow etiqueta="TOTAL" valor={formatMoney(cupon.montoTotal)} fuerte />
      </Card>

      <Card>
        <Text style={styles.seccion}>Información</Text>
        <InfoRow etiqueta="Emitido" valor={formatFecha(cupon.fechaEmision)} />
        <InfoRow etiqueta="Fecha de pago" valor={cupon.estado === 'PAGADO' ? formatFecha(cupon.fechaPago) : 'Sin pagar'} />
        <InfoRow etiqueta="Forma de cobro" valor={labelZona(cupon.zona)} />
        {cobrador ? <InfoRow etiqueta="Cobrador" valor={cobrador} /> : null}
        {esGrupal ? <InfoRow etiqueta="Tipo" valor="Recibo de grupo familiar" /> : null}
      </Card>

      {cupon.detalle ? (
        <View style={styles.nota}>
          <Text style={styles.notaTexto}>{cupon.detalle}</Text>
        </View>
      ) : null}

      <Button titulo="Compartir comprobante" icono="share-social-outline" variante="secundario" onPress={compartir} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  encabezado: { alignItems: 'center' },
  comprobante: { fontSize: 12, color: colors.slate500, fontWeight: '700', letterSpacing: 1 },
  periodo: { fontSize: 20, fontWeight: '900', color: colors.navy, marginTop: 4 },
  total: { fontSize: 34, fontWeight: '900', color: colors.slate900, marginVertical: spacing.sm },
  seccion: { fontSize: 15, fontWeight: '800', color: colors.navy, marginBottom: spacing.sm },
  nota: { marginBottom: spacing.md, paddingHorizontal: spacing.xs },
  notaTexto: { fontSize: 12, color: colors.slate500, lineHeight: 18 },
});
