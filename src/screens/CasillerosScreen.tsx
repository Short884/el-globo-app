import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Alert } from '../utils/alerta';
import { Banner, Button, Card, Chip, ErrorBox, Loading, Screen } from '../components/ui';
import { EstadoBanner } from '../components/EstadoBanner';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import { casillerosApi } from '../api/services';
import { getErrorMessage } from '../api/client';
import { colors, radius, spacing } from '../theme';
import type { CasilleroDisponible } from '../types';
import { formatFecha, formatMoney } from '../utils/format';
import { puedeAlquilarCasillero } from '../utils/negocio';

type Filtro = 'TODOS' | 'LIBRES';

const COLUMNAS = 5;

export function CasillerosScreen() {
  const { user, socio, refrescarSocio } = useAuth();
  const miId = user?.socioId ?? 0;
  const { data, cargando, refrescando, error, recargar, refrescar } = useFetch(() => casillerosApi.listar(miId));
  const { width } = useWindowDimensions();
  const [filtro, setFiltro] = useState<Filtro>('TODOS');
  const [procesando, setProcesando] = useState<number | null>(null);

  const lista = data ?? [];
  const mio = lista.find((c) => c.esMio) ?? null;
  const libres = lista.filter((c) => !c.ocupado).length;
  const puedeAlquilar = puedeAlquilarCasillero(socio?.estado);
  const visibles = filtro === 'LIBRES' ? lista.filter((c) => !c.ocupado) : lista;

  const ancho = Math.min(width, 520);
  const lado = Math.floor((ancho - spacing.lg * 4 - spacing.sm * (COLUMNAS - 1)) / COLUMNAS);

  const actualizar = () => Promise.all([refrescarSocio(), recargar()]);

  const alquilar = (c: CasilleroDisponible) => {
    Alert.alert(
      `Alquilar el casillero N° ${c.numero}`,
      `Cuesta ${formatMoney(c.costoMensual)} por mes y se suma a tu cupón mensual. Podés tener un solo casillero.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Alquilar',
          onPress: async () => {
            setProcesando(c.id);
            try {
              await casillerosApi.alquilar(c, miId);
              await actualizar();
              Alert.alert('¡Listo!', `Ahora tenés el casillero N° ${c.numero}.`);
            } catch (e) {
              await recargar();
              Alert.alert('No se pudo alquilar', getErrorMessage(e));
            } finally {
              setProcesando(null);
            }
          },
        },
      ],
    );
  };

  const liberar = (c: CasilleroDisponible) => {
    Alert.alert(
      `Liberar el casillero N° ${c.numero}`,
      'Dejará de sumarse a tu cupón mensual y quedará disponible para otros socios.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Liberar',
          style: 'destructive',
          onPress: async () => {
            setProcesando(c.id);
            try {
              await casillerosApi.liberar(c);
              await actualizar();
            } catch (e) {
              Alert.alert('No se pudo liberar', getErrorMessage(e));
            } finally {
              setProcesando(null);
            }
          },
        },
      ],
    );
  };

  const tocar = (c: CasilleroDisponible) => {
    if (c.esMio) {
      Alert.alert(`Casillero N° ${c.numero}`, 'Es tu casillero. Para dejarlo usá el botón "Liberar mi casillero".');
      return;
    }
    if (c.ocupado) {
      Alert.alert('Casillero ocupado', `El casillero N° ${c.numero} ya está alquilado por otro socio.`);
      return;
    }
    if (!puedeAlquilar) {
      Alert.alert('No podés alquilar', 'Tu cuenta tiene que estar activa para alquilar un casillero.');
      return;
    }
    if (mio) {
      Alert.alert('Ya tenés un casillero', `Solo podés tener uno. Liberá el N° ${mio.numero} si querés alquilar otro.`);
      return;
    }
    alquilar(c);
  };

  return (
    <Screen onRefresh={refrescar} refreshing={refrescando}>
      {socio ? <EstadoBanner estado={socio.estado} /> : null}

      {cargando && !data ? (
        <Loading texto="Cargando casilleros…" />
      ) : error && !data ? (
        <ErrorBox mensaje={error} onReintentar={recargar} />
      ) : (
        <>
          <Card style={mio ? styles.miCard : undefined}>
            {mio ? (
              <>
                <View style={styles.fila}>
                  <Ionicons name="lock-closed" size={28} color={colors.navy} />
                  <View style={styles.filaTexto}>
                    <Text style={styles.titulo}>Tenés el casillero N° {mio.numero}</Text>
                    <Text style={styles.detalle}>{formatMoney(mio.costoMensual)} por mes, incluido en tu cupón</Text>
                    {socio?.casillero?.fechaAlquiler ? (
                      <Text style={styles.detalle}>Alquilado desde el {formatFecha(socio.casillero.fechaAlquiler)}</Text>
                    ) : null}
                  </View>
                </View>
                <Button
                  titulo="Liberar mi casillero"
                  variante="peligro"
                  icono="lock-open-outline"
                  cargando={procesando === mio.id}
                  onPress={() => liberar(mio)}
                  style={styles.boton}
                />
              </>
            ) : (
              <View style={styles.fila}>
                <Ionicons name="lock-open-outline" size={28} color={colors.slate500} />
                <View style={styles.filaTexto}>
                  <Text style={styles.titulo}>Todavía no tenés casillero</Text>
                  <Text style={styles.detalle}>Elegí uno libre de la grilla. Podés tener un solo casillero.</Text>
                </View>
              </View>
            )}
          </Card>

          {!mio && socio && !puedeAlquilar ? (
            <Banner tipo="advertencia" texto="Tu cuenta tiene que estar activa para alquilar un casillero." />
          ) : null}

          <Text style={styles.resumen}>
            {libres} libres · {lista.length - libres} ocupados · {lista.length} en total
          </Text>

          <View style={styles.chips}>
            <Chip texto="Todos" activo={filtro === 'TODOS'} onPress={() => setFiltro('TODOS')} />
            <Chip texto="Libres" activo={filtro === 'LIBRES'} onPress={() => setFiltro('LIBRES')} />
          </View>

          <Card>
            <View style={styles.leyenda}>
              <Leyenda color={colors.emerald} texto="Libre" />
              <Leyenda color={colors.slate300} texto="Ocupado" />
              <Leyenda color={colors.navy} texto="El tuyo" />
            </View>

            {visibles.length === 0 ? (
              <Text style={styles.vacio}>No hay casilleros libres en este momento.</Text>
            ) : (
              <View style={styles.grilla}>
                {visibles.map((c) => {
                  const estado = c.esMio ? 'mio' : c.ocupado ? 'ocupado' : 'libre';
                  return (
                    <Pressable
                      key={c.id}
                      onPress={() => tocar(c)}
                      accessibilityRole="button"
                      accessibilityLabel={`Casillero ${c.numero}, ${estado === 'mio' ? 'tuyo' : estado}`}
                      style={[
                        styles.celda,
                        { width: lado, height: lado },
                        estado === 'libre' && styles.celdaLibre,
                        estado === 'ocupado' && styles.celdaOcupada,
                        estado === 'mio' && styles.celdaMia,
                      ]}
                    >
                      <Text
                        style={[
                          styles.celdaTexto,
                          estado === 'libre' && styles.textoLibre,
                          estado === 'ocupado' && styles.textoOcupado,
                          estado === 'mio' && styles.textoMio,
                        ]}
                      >
                        {c.numero}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </Card>
        </>
      )}
    </Screen>
  );
}

function Leyenda({ color, texto }: { color: string; texto: string }) {
  return (
    <View style={styles.leyendaItem}>
      <View style={[styles.leyendaPunto, { backgroundColor: color }]} />
      <Text style={styles.leyendaTexto}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  miCard: { borderColor: colors.navy, borderWidth: 1.5 },
  fila: { flexDirection: 'row', alignItems: 'center' },
  filaTexto: { flex: 1, marginLeft: spacing.md },
  titulo: { fontSize: 16, fontWeight: '800', color: colors.navy },
  detalle: { fontSize: 13, color: colors.slate500, marginTop: 2, lineHeight: 18 },
  boton: { marginTop: spacing.md },
  resumen: { fontSize: 13, fontWeight: '700', color: colors.slate600, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', marginBottom: spacing.md },
  leyenda: { flexDirection: 'row', gap: spacing.lg, marginBottom: spacing.md },
  leyendaItem: { flexDirection: 'row', alignItems: 'center' },
  leyendaPunto: { width: 12, height: 12, borderRadius: 3, marginRight: 6 },
  leyendaTexto: { fontSize: 12, color: colors.slate600 },
  grilla: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  celda: { alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: 1.5 },
  celdaLibre: { backgroundColor: colors.white, borderColor: colors.emerald },
  celdaOcupada: { backgroundColor: colors.slate200, borderColor: colors.slate200 },
  celdaMia: { backgroundColor: colors.navy, borderColor: colors.navy },
  celdaTexto: { fontSize: 15, fontWeight: '800' },
  textoLibre: { color: colors.emeraldDark },
  textoOcupado: { color: colors.slate400 },
  textoMio: { color: colors.white },
  vacio: { fontSize: 14, color: colors.slate500, textAlign: 'center', paddingVertical: spacing.lg },
});
