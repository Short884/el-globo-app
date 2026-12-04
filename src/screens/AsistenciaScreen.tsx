import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Alert } from '../utils/alerta';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Banner, Button, Card, EmptyState, Screen } from '../components/ui';
import { inscriptosActivos } from './InstructorClasesScreen';
import { inscripcionesApi } from '../api/services';
import { getErrorMessage } from '../api/client';
import type { InstructorStackParams } from '../navigation/types';
import { colors, radius, spacing } from '../theme';
import { formatHorario, hoy } from '../utils/format';

type Props = NativeStackScreenProps<InstructorStackParams, 'Asistencia'>;

function normalizar(t: string): string {
  const b = t.toLowerCase();
  return typeof b.normalize === 'function' ? b.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : b;
}

export function AsistenciaScreen({ route, navigation }: Props) {
  const { actividad } = route.params;

  const inscriptos = useMemo(
    () =>
      inscriptosActivos(actividad)
        .slice()
        .sort((a, b) =>
          `${a.socio?.apellido} ${a.socio?.nombre}`.localeCompare(`${b.socio?.apellido} ${b.socio?.nombre}`, 'es'),
        ),
    [actividad],
  );

  const [marcas, setMarcas] = useState<Record<number, boolean>>(() => {
    const inicial: Record<number, boolean> = {};
    inscriptos.forEach((i) => {
      inicial[i.id] = i.asistencia === 1;
    });
    return inicial;
  });
  const [busqueda, setBusqueda] = useState('');
  const [guardando, setGuardando] = useState(false);

  const presentes = inscriptos.filter((i) => marcas[i.id]).length;
  const q = normalizar(busqueda.trim());
  const visibles = inscriptos.filter(
    (i) => !q || normalizar(`${i.socio?.apellido ?? ''} ${i.socio?.nombre ?? ''}`).includes(q),
  );

  const alternar = (id: number) => setMarcas((m) => ({ ...m, [id]: !m[id] }));
  const marcarTodos = (valor: boolean) =>
    setMarcas(() => {
      const nuevo: Record<number, boolean> = {};
      inscriptos.forEach((i) => {
        nuevo[i.id] = valor;
      });
      return nuevo;
    });

  const guardar = async () => {
    setGuardando(true);
    try {
      const res = await inscripcionesApi.guardarAsistencias(
        actividad.id,
        inscriptos.map((i) => ({ inscripcionId: i.id, asistencia: marcas[i.id] ? 1 : 0 })),
      );
      Alert.alert('Asistencia guardada', res.message, [{ text: 'Aceptar', onPress: () => navigation.goBack() }]);
    } catch (e) {
      Alert.alert('No se pudo guardar', getErrorMessage(e));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Screen>
      <Card>
        <Text style={styles.nombre}>{actividad.nombre}</Text>
        <Text style={styles.detalle}>
          {actividad.diasSemana || 'Días a confirmar'} · {formatHorario(actividad.horaInicio, actividad.horaFin)}
        </Text>
        <Text style={styles.fecha}>Clase del {hoy()}</Text>
        <View style={styles.resumen}>
          <Text style={styles.resumenNumero}>{presentes}</Text>
          <Text style={styles.resumenTexto}>de {inscriptos.length} presentes</Text>
        </View>
      </Card>

      <Banner
        tipo="info"
        texto="El sistema guarda una única asistencia por inscripto (la de la clase actual). No conserva historial por fecha."
      />

      {inscriptos.length === 0 ? (
        <EmptyState icono="people-outline" titulo="Sin inscriptos" texto="Todavía no hay socios inscriptos en esta actividad." />
      ) : (
        <>
          <View style={styles.acciones}>
            <Button titulo="Todos presentes" variante="fantasma" icono="checkmark-done-outline" onPress={() => marcarTodos(true)} style={styles.accion} />
            <Button titulo="Limpiar" variante="fantasma" icono="close-outline" onPress={() => marcarTodos(false)} style={styles.accion} />
          </View>

          <View style={styles.buscador}>
            <Ionicons name="search-outline" size={18} color={colors.slate400} />
            <TextInput
              value={busqueda}
              onChangeText={setBusqueda}
              placeholder="Buscar socio"
              placeholderTextColor={colors.slate400}
              style={styles.buscadorInput}
              autoCorrect={false}
            />
          </View>

          <Card style={styles.lista}>
            {visibles.map((i, idx) => {
              const presente = !!marcas[i.id];
              return (
                <Pressable
                  key={i.id}
                  onPress={() => alternar(i.id)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: presente }}
                  style={[styles.fila, idx < visibles.length - 1 && styles.filaBorde]}
                >
                  <Ionicons name={presente ? 'checkbox' : 'square-outline'} size={26} color={presente ? colors.emerald : colors.slate400} />
                  <View style={styles.filaTexto}>
                    <Text style={styles.filaNombre}>
                      {i.socio?.apellido}, {i.socio?.nombre}
                    </Text>
                    <Text style={styles.filaSub}>Socio N° {String(i.socio?.id ?? '').padStart(5, '0')}</Text>
                  </View>
                  <Text style={[styles.estado, presente ? styles.presente : styles.ausente]}>{presente ? 'Presente' : 'Ausente'}</Text>
                </Pressable>
              );
            })}
            {visibles.length === 0 ? <Text style={styles.sinResultados}>Ningún socio coincide con la búsqueda.</Text> : null}
          </Card>

          <Button titulo="Guardar asistencia" icono="save-outline" onPress={guardar} cargando={guardando} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  nombre: { fontSize: 20, fontWeight: '900', color: colors.navy },
  detalle: { fontSize: 13, color: colors.slate600, marginTop: 4 },
  fecha: { fontSize: 12, color: colors.slate500, marginTop: 2 },
  resumen: { flexDirection: 'row', alignItems: 'baseline', marginTop: spacing.md },
  resumenNumero: { fontSize: 34, fontWeight: '900', color: colors.emerald },
  resumenTexto: { fontSize: 14, color: colors.slate600, marginLeft: spacing.sm },
  acciones: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  accion: { flex: 1, paddingHorizontal: spacing.sm },
  buscador: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.slate300,
    paddingHorizontal: spacing.md,
    minHeight: 46,
    marginBottom: spacing.md,
  },
  buscadorInput: { flex: 1, marginLeft: spacing.sm, fontSize: 14, color: colors.slate900, paddingVertical: 8 },
  lista: { paddingVertical: spacing.xs },
  fila: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  filaBorde: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.slate200 },
  filaTexto: { flex: 1, marginLeft: spacing.md },
  filaNombre: { fontSize: 15, fontWeight: '700', color: colors.slate800 },
  filaSub: { fontSize: 11, color: colors.slate500, marginTop: 1 },
  estado: { fontSize: 12, fontWeight: '800' },
  presente: { color: colors.emerald },
  ausente: { color: colors.slate400 },
  sinResultados: { fontSize: 13, color: colors.slate500, textAlign: 'center', paddingVertical: spacing.lg },
});
