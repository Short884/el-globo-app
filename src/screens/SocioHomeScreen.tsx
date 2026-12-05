import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { Badge, Banner, Button, Card, Loading, SectionTitle, Screen } from '../components/ui';
import { Carnet } from '../components/Carnet';
import { EstadoBanner } from '../components/EstadoBanner';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import { cuponesApi } from '../api/services';
import { colors, radius, spacing } from '../theme';
import { formatHorario, formatMoney, nombreCompleto, toNum } from '../utils/format';
import { calcularDeuda, titularDelGrupo } from '../utils/negocio';

const ROL: Record<string, string> = { TITULAR: 'Titular', CONYUGE: 'Cónyuge', HIJO: 'Hijo/a' };

export function SocioHomeScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { socio, refrescarSocio } = useAuth();
  const cupones = useFetch(cuponesApi.listar);

  const refrescarTodo = () => {
    void refrescarSocio();
    cupones.refrescar();
  };

  if (!socio) {
    return (
      <Screen onRefresh={refrescarTodo} refreshing={cupones.refrescando}>
        <Loading texto="Cargando tu cuenta…" />
        <Button titulo="Reintentar" variante="fantasma" icono="refresh-outline" onPress={refrescarTodo} />
      </Screen>
    );
  }

  const lista = cupones.data ?? [];
  const deuda = calcularDeuda(lista);
  const inscripciones = (socio.inscripciones ?? []).filter((i) => i.activa !== false && i.actividad);
  const totalActividades = inscripciones.reduce((acc, i) => acc + toNum(i.actividad?.arancel), 0);
  const titular = titularDelGrupo(socio);
  const esIntegranteNoTitular = !!socio.grupoFamiliar && socio.rolGrupoFamiliar !== 'TITULAR';

  return (
    <Screen onRefresh={refrescarTodo} refreshing={cupones.refrescando}>
      <Text style={styles.saludo}>Hola, {socio.nombre} 👋</Text>
      <Carnet socio={socio} />
      <EstadoBanner estado={socio.estado} />

      {/* Estado de cuenta */}
      {cupones.error && !cupones.data ? (
        <Banner tipo="advertencia" texto="No pudimos consultar tu estado de cuenta. Tirá hacia abajo para reintentar." />
      ) : esIntegranteNoTitular && lista.length === 0 ? (
        <Banner
          tipo="info"
          titulo="Recibo del grupo familiar"
          texto={`Tu grupo familiar tiene un único recibo, emitido a nombre del titular${titular ? ` (${titular})` : ''}. Consultalo con él/ella.`}
        />
      ) : deuda.cantidad > 0 ? (
        <Card style={styles.deuda}>
          <View style={styles.deudaHeader}>
            <Ionicons name="alert-circle" size={22} color={colors.red} />
            <Text style={styles.deudaTitulo}>Saldo pendiente</Text>
          </View>
          <Text style={styles.deudaMonto}>{formatMoney(deuda.total)}</Text>
          <Text style={styles.deudaDetalle}>
            {deuda.cantidad === 1 ? '1 cupón impago' : `${deuda.cantidad} cupones impagos`}. Los cupones reemitidos incluyen un recargo por mora.
          </Text>
          <Button titulo="Ver mis cupones" onPress={() => navigation.navigate('Cuenta')} style={styles.deudaBtn} />
        </Card>
      ) : (
        <Card style={styles.alDia}>
          <Ionicons name="checkmark-circle" size={28} color={colors.emerald} />
          <View style={styles.alDiaTexto}>
            <Text style={styles.alDiaTitulo}>Estás al día</Text>
            <Text style={styles.alDiaDetalle}>No tenés cupones pendientes de pago.</Text>
          </View>
        </Card>
      )}

      {/* Actividades */}
      <SectionTitle titulo="Mis actividades" accion="Ver todas" onAccion={() => navigation.navigate('Deportes')} />
      {inscripciones.length === 0 ? (
        <Card>
          <Text style={styles.vacio}>Todavía no estás inscripto en ninguna actividad.</Text>
          <Button titulo="Explorar actividades" variante="secundario" icono="barbell-outline" onPress={() => navigation.navigate('Deportes')} style={styles.vacioBtn} />
        </Card>
      ) : (
        <Card>
          {inscripciones.map((i, idx) => (
            <View key={i.id} style={[styles.actividad, idx < inscripciones.length - 1 && styles.actividadBorde]}>
              <View style={styles.actividadInfo}>
                <Text style={styles.actividadNombre}>{i.actividad?.nombre}</Text>
                <Text style={styles.actividadDetalle}>
                  {i.actividad?.diasSemana || 'Días a confirmar'} · {formatHorario(i.actividad?.horaInicio, i.actividad?.horaFin)}
                </Text>
              </View>
              <Text style={styles.actividadPrecio}>{formatMoney(i.actividad?.arancel)}</Text>
            </View>
          ))}
          <View style={styles.total}>
            <Text style={styles.totalLabel}>Total mensual en actividades</Text>
            <Text style={styles.totalValor}>{formatMoney(totalActividades)}</Text>
          </View>
        </Card>
      )}

      {/* Casillero */}
      <SectionTitle titulo="Mi casillero" />
      <Card>
        {socio.casillero ? (
          <View style={styles.fila}>
            <Ionicons name="lock-closed-outline" size={24} color={colors.navy} />
            <View style={styles.filaTexto}>
              <Text style={styles.filaTitulo}>Casillero N° {socio.casillero.numero}</Text>
              <Text style={styles.filaDetalle}>{formatMoney(socio.casillero.costoMensual)} por mes, incluido en tu cupón</Text>
            </View>
          </View>
        ) : (
          <Text style={styles.vacio}>No tenés un casillero alquilado. Podés elegir uno libre desde la app.</Text>
        )}
        <Button
          titulo={socio.casillero ? 'Administrar mi casillero' : 'Ver casilleros disponibles'}
          variante="fantasma"
          icono="lock-closed-outline"
          onPress={() => navigation.navigate('Casilleros')}
          style={styles.casilleroBtn}
        />
      </Card>

      {/* Grupo familiar */}
      {socio.grupoFamiliar ? (
        <>
          <SectionTitle titulo="Mi grupo familiar" />
          <Card>
            <Text style={styles.filaDetalle}>
              Plan Grupo Familiar · cuota única de {formatMoney(socio.grupoFamiliar.cuotaGrupal)}
            </Text>
            {(socio.grupoFamiliar.integrantes ?? []).map((m) => (
              <View key={m.id} style={styles.miembro}>
                <Text style={styles.miembroNombre}>{nombreCompleto(m)}</Text>
                {m.rolGrupoFamiliar ? <Badge texto={ROL[m.rolGrupoFamiliar].toUpperCase()} fondo={colors.blueBg} color={colors.blueDark} /> : null}
              </View>
            ))}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  saludo: { fontSize: 22, fontWeight: '900', color: colors.navy, marginBottom: spacing.md },
  deuda: { borderColor: colors.red, borderWidth: 1.5 },
  deudaHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  deudaTitulo: { fontSize: 15, fontWeight: '800', color: colors.red },
  deudaMonto: { fontSize: 32, fontWeight: '900', color: colors.slate900, marginTop: spacing.sm },
  deudaDetalle: { fontSize: 12, color: colors.slate600, lineHeight: 18, marginTop: 4 },
  deudaBtn: { marginTop: spacing.md },
  alDia: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.emeraldBg, borderColor: colors.emeraldBg },
  alDiaTexto: { marginLeft: spacing.md, flex: 1 },
  alDiaTitulo: { fontSize: 16, fontWeight: '800', color: colors.emeraldDark },
  alDiaDetalle: { fontSize: 13, color: colors.emeraldDark, marginTop: 1 },
  vacio: { fontSize: 14, color: colors.slate600, lineHeight: 20 },
  vacioBtn: { marginTop: spacing.md },
  casilleroBtn: { marginTop: spacing.md },
  actividad: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  actividadBorde: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.slate200 },
  actividadInfo: { flex: 1, paddingRight: spacing.md },
  actividadNombre: { fontSize: 15, fontWeight: '800', color: colors.navy },
  actividadDetalle: { fontSize: 12, color: colors.slate500, marginTop: 2 },
  actividadPrecio: { fontSize: 14, fontWeight: '800', color: colors.slate800 },
  total: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.slate200 },
  totalLabel: { fontSize: 13, color: colors.slate600 },
  totalValor: { fontSize: 15, fontWeight: '900', color: colors.slate900 },
  fila: { flexDirection: 'row', alignItems: 'center' },
  filaTexto: { marginLeft: spacing.md, flex: 1 },
  filaTitulo: { fontSize: 16, fontWeight: '800', color: colors.navy },
  filaDetalle: { fontSize: 13, color: colors.slate500, marginTop: 2 },
  miembro: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm, marginTop: 2 },
  miembroNombre: { fontSize: 14, fontWeight: '700', color: colors.slate800, flex: 1, paddingRight: spacing.sm },
});
