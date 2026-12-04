import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, Button, Card } from './ui';
import type { IconName } from './ui';
import { colors, radius, spacing } from '../theme';
import type { Actividad, Turno } from '../types';
import { formatHorario, formatMoney, labelTurno, nombreCompleto } from '../utils/format';
import { cupoDe } from '../utils/negocio';

export function iconoTurno(t: Turno): IconName {
  return t === 'MATUTINO' ? 'sunny-outline' : t === 'VESPERTINO' ? 'partly-sunny-outline' : 'moon-outline';
}

function colorTurno(t: Turno): { fondo: string; texto: string } {
  return t === 'MATUTINO'
    ? { fondo: colors.amberBg, texto: colors.amberDark }
    : t === 'VESPERTINO'
      ? { fondo: colors.blueBg, texto: colors.blueDark }
      : { fondo: colors.slate200, texto: colors.slate800 };
}

interface Accion {
  titulo: string;
  onPress: () => void;
  variante?: 'primario' | 'secundario' | 'peligro' | 'fantasma';
  cargando?: boolean;
  deshabilitado?: boolean;
  icono?: IconName;
}

interface Props {
  actividad: Actividad;
  inscripto?: boolean;
  accion?: Accion;
  nota?: string;
}

export function ActividadCard({ actividad, inscripto = false, accion, nota }: Props) {
  const [abierta, setAbierta] = useState(false);
  const cupo = cupoDe(actividad);
  const turno = colorTurno(actividad.turno);
  const instructor = nombreCompleto(actividad.instructor);

  return (
    <Card>
      <Pressable
        onPress={() => setAbierta((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel={`${actividad.nombre}. Tocá para ${abierta ? 'ocultar' : 'ver'} el detalle`}
      >
        <View style={styles.header}>
          <Text style={styles.nombre}>{actividad.nombre}</Text>
          <Ionicons name={abierta ? 'chevron-up' : 'chevron-down'} size={20} color={colors.slate400} />
        </View>

        <View style={styles.badges}>
          <Badge texto={labelTurno(actividad.turno).toUpperCase()} fondo={turno.fondo} color={turno.texto} icono={iconoTurno(actividad.turno)} />
          {inscripto ? <Badge texto="INSCRIPTO" fondo={colors.emeraldBg} color={colors.emeraldDark} icono="checkmark-circle" /> : null}
        </View>

        <View style={styles.line}>
          <Ionicons name="calendar-outline" size={16} color={colors.slate500} />
          <Text style={styles.lineText}>{actividad.diasSemana || 'Días a confirmar'}</Text>
        </View>
        <View style={styles.line}>
          <Ionicons name="time-outline" size={16} color={colors.slate500} />
          <Text style={styles.lineText}>{formatHorario(actividad.horaInicio, actividad.horaFin)}</Text>
        </View>
        {instructor ? (
          <View style={styles.line}>
            <Ionicons name="person-outline" size={16} color={colors.slate500} />
            <Text style={styles.lineText}>Profesor/a: {instructor}</Text>
          </View>
        ) : null}

        <View style={styles.footer}>
          <View>
            <Text style={styles.precio}>{formatMoney(actividad.arancel)}</Text>
            <Text style={styles.precioSub}>por mes</Text>
          </View>
          <Text style={[styles.cupo, cupo.completo && styles.cupoCompleto]}>{cupo.texto}</Text>
        </View>

        {abierta ? (
          <View style={styles.detalle}>
            <Text style={styles.detalleTexto}>
              {actividad.descripcion?.trim() || 'Consultá en el club para conocer más sobre esta actividad.'}
            </Text>
          </View>
        ) : null}
      </Pressable>

      {accion ? (
        <View style={styles.accion}>
          <Button
            titulo={accion.titulo}
            onPress={accion.onPress}
            variante={accion.variante ?? 'primario'}
            cargando={accion.cargando}
            deshabilitado={accion.deshabilitado}
            icono={accion.icono}
          />
          {nota ? <Text style={styles.nota}>{nota}</Text> : null}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nombre: { flex: 1, fontSize: 18, fontWeight: '800', color: colors.navy, marginRight: spacing.sm },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: spacing.sm },
  line: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  lineText: { marginLeft: 8, fontSize: 14, color: colors.slate700, flex: 1 },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.slate200,
  },
  precio: { fontSize: 20, fontWeight: '900', color: colors.slate900 },
  precioSub: { fontSize: 11, color: colors.slate500 },
  cupo: { fontSize: 12, fontWeight: '700', color: colors.emerald, flexShrink: 1, textAlign: 'right' },
  cupoCompleto: { color: colors.red },
  detalle: { marginTop: spacing.md, backgroundColor: colors.slate50, borderRadius: radius.sm, padding: spacing.md },
  detalleTexto: { fontSize: 13, lineHeight: 19, color: colors.slate600 },
  accion: { marginTop: spacing.md },
  nota: { marginTop: 6, fontSize: 12, color: colors.slate500, textAlign: 'center' },
});
