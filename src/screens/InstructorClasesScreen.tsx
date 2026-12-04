import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { Badge, Button, Card, EmptyState, ErrorBox, Loading, Screen } from '../components/ui';
import { iconoTurno } from '../components/ActividadCard';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import { actividadesApi } from '../api/services';
import { colors, spacing } from '../theme';
import type { Actividad } from '../types';
import { formatHorario, labelTurno } from '../utils/format';

export function inscriptosActivos(a: Actividad) {
  return (a.inscripciones ?? []).filter((i) => i.activa !== false && i.socio && i.socio.estado !== 'BAJA');
}

export function InstructorClasesScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { instructor } = useAuth();
  const { data, cargando, refrescando, error, recargar, refrescar } = useFetch(actividadesApi.misClases);

  return (
    <Screen onRefresh={refrescar} refreshing={refrescando}>
      <Text style={styles.saludo}>Hola{instructor ? `, ${instructor.nombre}` : ''} 👋</Text>
      <Text style={styles.sub}>Estas son las actividades que tenés a cargo.</Text>

      {cargando && !data ? (
        <Loading texto="Cargando tus clases…" />
      ) : error && !data ? (
        <ErrorBox mensaje={error} onReintentar={recargar} />
      ) : (data ?? []).length === 0 ? (
        <EmptyState icono="barbell-outline" titulo="Sin actividades asignadas" texto="Cuando el club te asigne una actividad la vas a ver acá." />
      ) : (
        (data ?? []).map((a) => {
          const inscriptos = inscriptosActivos(a);
          const presentes = inscriptos.filter((i) => i.asistencia === 1).length;
          return (
            <Card key={a.id}>
              <Text style={styles.nombre}>{a.nombre}</Text>
              <View style={styles.badges}>
                <Badge texto={labelTurno(a.turno).toUpperCase()} fondo={colors.blueBg} color={colors.blueDark} icono={iconoTurno(a.turno)} />
              </View>
              <View style={styles.line}>
                <Ionicons name="calendar-outline" size={16} color={colors.slate500} />
                <Text style={styles.lineText}>{a.diasSemana || 'Días a confirmar'}</Text>
              </View>
              <View style={styles.line}>
                <Ionicons name="time-outline" size={16} color={colors.slate500} />
                <Text style={styles.lineText}>{formatHorario(a.horaInicio, a.horaFin)}</Text>
              </View>
              <View style={styles.line}>
                <Ionicons name="people-outline" size={16} color={colors.slate500} />
                <Text style={styles.lineText}>
                  {inscriptos.length} {inscriptos.length === 1 ? 'inscripto' : 'inscriptos'}
                  {a.cupoMaximo ? ` de ${a.cupoMaximo}` : ''} · {presentes} presentes
                </Text>
              </View>
              <Button
                titulo="Tomar asistencia"
                icono="checkbox-outline"
                onPress={() => navigation.navigate('Asistencia', { actividad: a })}
                style={styles.boton}
              />
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  saludo: { fontSize: 22, fontWeight: '900', color: colors.navy },
  sub: { fontSize: 13, color: colors.slate500, marginTop: 4, marginBottom: spacing.lg },
  nombre: { fontSize: 18, fontWeight: '800', color: colors.navy },
  badges: { flexDirection: 'row', marginVertical: spacing.sm },
  line: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  lineText: { marginLeft: 8, fontSize: 14, color: colors.slate700, flex: 1 },
  boton: { marginTop: spacing.md },
});
