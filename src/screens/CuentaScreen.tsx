import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { Badge, Card, Chip, EmptyState, ErrorBox, Loading, Screen } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import { cuponesApi } from '../api/services';
import { colors, spacing } from '../theme';
import type { Cupon } from '../types';
import { formatMoney, formatPeriodo, labelEstadoCupon } from '../utils/format';
import { calcularDeuda, cuponSuperado, titularDelGrupo } from '../utils/negocio';

type Filtro = 'TODOS' | 'IMPAGOS' | 'PAGADOS';

export function colorCupon(c: Cupon, superado: boolean): { fondo: string; texto: string; label: string } {
  if (superado) return { fondo: colors.slate200, texto: colors.slate700, label: 'Reemitido con recargo' };
  const label = labelEstadoCupon(c.estado);
  switch (c.estado) {
    case 'PAGADO': return { fondo: colors.emeraldBg, texto: colors.emeraldDark, label };
    case 'PENDIENTE': return { fondo: colors.amberBg, texto: colors.amberDark, label };
    case 'DEVUELTO': return { fondo: colors.redBg, texto: colors.redText, label };
    default: return { fondo: colors.slate200, texto: colors.slate700, label };
  }
}

export function CuentaScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { socio } = useAuth();
  const { data, cargando, refrescando, error, recargar, refrescar } = useFetch(cuponesApi.listar);
  const [filtro, setFiltro] = useState<Filtro>('TODOS');

  const lista = data ?? [];
  const deuda = useMemo(() => calcularDeuda(lista), [lista]);
  const visibles = useMemo(
    () =>
      lista.filter((c) => {
        const impago = (c.estado === 'PENDIENTE' || c.estado === 'DEVUELTO') && !cuponSuperado(c, lista);
        if (filtro === 'IMPAGOS') return impago;
        if (filtro === 'PAGADOS') return c.estado === 'PAGADO';
        return true;
      }),
    [lista, filtro],
  );

  const titular = titularDelGrupo(socio);
  const esIntegranteNoTitular = !!socio?.grupoFamiliar && socio.rolGrupoFamiliar !== 'TITULAR';

  return (
    <Screen onRefresh={refrescar} refreshing={refrescando}>
      <Card style={styles.resumen}>
        <Text style={styles.resumenLabel}>Saldo pendiente</Text>
        <Text style={[styles.resumenMonto, deuda.total === 0 && styles.resumenOk]}>{formatMoney(deuda.total)}</Text>
        <Text style={styles.resumenSub}>
          {deuda.cantidad === 0 ? 'Estás al día 🎉' : deuda.cantidad === 1 ? '1 cupón impago' : `${deuda.cantidad} cupones impagos`}
        </Text>
      </Card>

      <View style={styles.chips}>
        <Chip texto="Todos" activo={filtro === 'TODOS'} onPress={() => setFiltro('TODOS')} />
        <Chip texto="Impagos" activo={filtro === 'IMPAGOS'} onPress={() => setFiltro('IMPAGOS')} />
        <Chip texto="Pagados" activo={filtro === 'PAGADOS'} onPress={() => setFiltro('PAGADOS')} />
      </View>

      {cargando && !data ? (
        <Loading texto="Cargando cupones…" />
      ) : error && !data ? (
        <ErrorBox mensaje={error} onReintentar={recargar} />
      ) : visibles.length === 0 ? (
        <EmptyState
          icono="receipt-outline"
          titulo={esIntegranteNoTitular && lista.length === 0 ? 'El recibo lo recibe el titular' : 'No hay cupones para mostrar'}
          texto={
            esIntegranteNoTitular && lista.length === 0
              ? `Tu grupo familiar tiene un único recibo a nombre del titular${titular ? ` (${titular})` : ''}.`
              : 'Los cupones se emiten el primer día de cada mes.'
          }
        />
      ) : (
        visibles.map((c) => {
          const superado = cuponSuperado(c, lista);
          const estado = colorCupon(c, superado);
          return (
            <Pressable
              key={c.id}
              onPress={() => navigation.navigate('CuponDetalle', { cupon: c, superado })}
              accessibilityRole="button"
              accessibilityLabel={`Cupón de ${formatPeriodo(c.periodo)}, ${formatMoney(c.montoTotal)}, ${estado.label}`}
            >
              <Card style={styles.item}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemPeriodo}>{formatPeriodo(c.periodo)}</Text>
                  <View style={styles.itemBadges}>
                    <Badge texto={estado.label.toUpperCase()} fondo={estado.fondo} color={estado.texto} />
                    {c.esReemision ? <Badge texto="CON RECARGO" fondo={colors.amberBg} color={colors.amberDark} /> : null}
                    {c.grupoFamiliar ? <Badge texto="GRUPO FAMILIAR" fondo={colors.blueBg} color={colors.blueDark} /> : null}
                  </View>
                </View>
                <Text style={[styles.itemMonto, superado && styles.itemMontoTachado]}>{formatMoney(c.montoTotal)}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.slate400} />
              </Card>
            </Pressable>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  resumen: { alignItems: 'center' },
  resumenLabel: { fontSize: 13, color: colors.slate500, fontWeight: '700' },
  resumenMonto: { fontSize: 34, fontWeight: '900', color: colors.red, marginTop: 4 },
  resumenOk: { color: colors.emerald },
  resumenSub: { fontSize: 13, color: colors.slate600, marginTop: 2 },
  chips: { flexDirection: 'row', marginBottom: spacing.md },
  item: { flexDirection: 'row', alignItems: 'center' },
  itemInfo: { flex: 1, paddingRight: spacing.sm },
  itemPeriodo: { fontSize: 16, fontWeight: '800', color: colors.navy },
  itemBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 },
  itemMonto: { fontSize: 16, fontWeight: '900', color: colors.slate900, marginRight: spacing.sm },
  itemMontoTachado: { color: colors.slate400, textDecorationLine: 'line-through' },
});
