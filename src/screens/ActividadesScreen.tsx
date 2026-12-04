import React, { useMemo, useState } from 'react';
import { ImageBackground, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Alert } from '../utils/alerta';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { Chip, EmptyState, ErrorBox, Loading, Screen } from '../components/ui';
import { ActividadCard } from '../components/ActividadCard';
import { EstadoBanner } from '../components/EstadoBanner';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import { actividadesApi, inscripcionesApi } from '../api/services';
import { getErrorMessage } from '../api/client';
import { colors, radius, spacing } from '../theme';
import type { Actividad, Turno } from '../types';
import { formatMoney } from '../utils/format';
import { cupoDe, estaInscripto, puedeInscribirse } from '../utils/negocio';

type FiltroTurno = Turno | 'TODOS';

const TURNOS: { valor: FiltroTurno; texto: string }[] = [
  { valor: 'TODOS', texto: 'Todas' },
  { valor: 'MATUTINO', texto: 'Mañana' },
  { valor: 'VESPERTINO', texto: 'Tarde' },
  { valor: 'NOCTURNO', texto: 'Noche' },
];

function normalizar(texto: string): string {
  const base = texto.toLowerCase();
  return typeof base.normalize === 'function' ? base.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : base;
}

export function ActividadesScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { user, socio, refrescarSocio } = useAuth();
  const { data, cargando, refrescando, error, recargar, refrescar } = useFetch(actividadesApi.listar);
  const [busqueda, setBusqueda] = useState('');
  const [turno, setTurno] = useState<FiltroTurno>('TODOS');
  const [ocupada, setOcupada] = useState<number | null>(null);

  const filtradas = useMemo(() => {
    const q = normalizar(busqueda.trim());
    return (data ?? []).filter((a) => {
      if (turno !== 'TODOS' && a.turno !== turno) return false;
      if (!q) return true;
      return normalizar(`${a.nombre} ${a.diasSemana ?? ''} ${a.instructor?.nombre ?? ''} ${a.instructor?.apellido ?? ''}`).includes(q);
    });
  }, [data, busqueda, turno]);

  const esSocio = user?.role === 'SOCIO';

  const inscribir = (a: Actividad) => {
    if (!socio) return;
    Alert.alert(
      `Inscribirme en ${a.nombre}`,
      `Esta actividad cuesta ${formatMoney(a.arancel)} por mes y se suma a tu cupón mensual.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Inscribirme',
          onPress: async () => {
            setOcupada(a.id);
            try {
              await inscripcionesApi.inscribir(socio.id, a.id);
              await Promise.all([refrescarSocio(), recargar()]);
              Alert.alert('¡Listo!', `Quedaste inscripto en ${a.nombre}.`);
            } catch (e) {
              Alert.alert('No se pudo inscribir', getErrorMessage(e));
            } finally {
              setOcupada(null);
            }
          },
        },
      ],
    );
  };

  const darDeBaja = (a: Actividad) => {
    if (!socio) return;
    Alert.alert('Darme de baja', `¿Querés dejar ${a.nombre}? Dejará de sumarse a tu cupón.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Darme de baja',
        style: 'destructive',
        onPress: async () => {
          setOcupada(a.id);
          try {
            await inscripcionesApi.darDeBaja(socio.id, a.id);
            await Promise.all([refrescarSocio(), recargar()]);
          } catch (e) {
            Alert.alert('No se pudo dar de baja', getErrorMessage(e));
          } finally {
            setOcupada(null);
          }
        },
      },
    ]);
  };

  const accionPara = (a: Actividad) => {
    if (!user) {
      return { accion: { titulo: 'Ingresá para inscribirte', variante: 'fantasma' as const, icono: 'log-in-outline' as const, onPress: () => navigation.navigate('Ingresar') } };
    }
    if (!esSocio) return {};
    const inscripto = estaInscripto(socio, a.id);
    if (inscripto) {
      return {
        inscripto,
        accion: { titulo: 'Darme de baja', variante: 'peligro' as const, cargando: ocupada === a.id, onPress: () => darDeBaja(a) },
      };
    }
    const completo = cupoDe(a).completo;
    const habilitado = puedeInscribirse(socio?.estado);
    return {
      inscripto,
      accion: {
        titulo: completo ? 'Cupo completo' : 'Inscribirme',
        icono: 'add-circle-outline' as const,
        cargando: ocupada === a.id,
        deshabilitado: completo || !habilitado,
        onPress: () => inscribir(a),
      },
      nota: !habilitado && socio ? 'Disponible cuando tu cuenta esté activa.' : undefined,
    };
  };

  return (
    <Screen padded={false} onRefresh={refrescar} refreshing={refrescando}>
      <ImageBackground source={require('../../assets/images/deportes.jpg')} style={styles.banner}>
        <View style={styles.bannerOverlay}>
          <Text style={styles.bannerTitulo}>Actividades deportivas</Text>
          <Text style={styles.bannerSub}>
            {data ? `${data.length} disciplinas en mañana, tarde y noche` : 'Descubrí todo lo que podés practicar'}
          </Text>
        </View>
      </ImageBackground>

      <View style={styles.body}>
        {esSocio && socio ? <EstadoBanner estado={socio.estado} /> : null}

        <View style={styles.buscador}>
          <Ionicons name="search-outline" size={18} color={colors.slate400} />
          <TextInput
            value={busqueda}
            onChangeText={setBusqueda}
            placeholder="Buscar por actividad, día o profesor"
            placeholderTextColor={colors.slate400}
            style={styles.buscadorInput}
            returnKeyType="search"
            autoCorrect={false}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
          {TURNOS.map((t) => (
            <Chip key={t.valor} texto={t.texto} activo={turno === t.valor} onPress={() => setTurno(t.valor)} />
          ))}
        </ScrollView>

        {cargando && !data ? (
          <Loading texto="Cargando actividades…" />
        ) : error && !data ? (
          <ErrorBox mensaje={error} onReintentar={recargar} />
        ) : filtradas.length === 0 ? (
          <EmptyState icono="search-outline" titulo="No encontramos actividades" texto="Probá con otra búsqueda o cambiá el turno." />
        ) : (
          filtradas.map((a) => {
            const { accion, nota, inscripto } = accionPara(a) as {
              accion?: React.ComponentProps<typeof ActividadCard>['accion'];
              nota?: string;
              inscripto?: boolean;
            };
            return <ActividadCard key={a.id} actividad={a} inscripto={inscripto} accion={accion} nota={nota} />;
          })
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { height: 130 },
  bannerOverlay: { flex: 1, backgroundColor: 'rgba(26,54,93,0.72)', justifyContent: 'flex-end', padding: spacing.lg },
  bannerTitulo: { color: colors.white, fontSize: 22, fontWeight: '900' },
  bannerSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 },
  body: { padding: spacing.lg },
  buscador: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.slate300,
    paddingHorizontal: spacing.md,
    minHeight: 46,
  },
  buscadorInput: { flex: 1, marginLeft: spacing.sm, fontSize: 14, color: colors.slate900, paddingVertical: 8 },
  chips: { marginVertical: spacing.md, flexGrow: 0 },
});
