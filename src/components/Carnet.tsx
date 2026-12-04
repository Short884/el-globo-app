import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Badge } from './ui';
import { colors, radius, spacing } from '../theme';
import type { Socio } from '../types';
import { anioDe, labelCategoria, labelEstadoSocio, nombreCompleto } from '../utils/format';

function colorEstado(e: Socio['estado']): { fondo: string; texto: string } {
  if (e === 'ACTIVO') return { fondo: colors.emeraldBg, texto: colors.emeraldDark };
  if (e === 'PENDIENTE') return { fondo: colors.amberBg, texto: colors.amberDark };
  return { fondo: colors.redBg, texto: colors.redText };
}

/** Carnet digital del socio. */
export function Carnet({ socio }: { socio: Socio }) {
  const estado = colorEstado(socio.estado);
  return (
    <LinearGradient colors={[colors.navy, colors.blue]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <View style={styles.top}>
        <Image source={require('../../assets/images/logo-g.png')} style={styles.logo} />
        <View style={styles.topText}>
          <Text style={styles.club}>CLUB EL GLOBO</Text>
          <Text style={styles.sub}>Carnet de socio</Text>
        </View>
        <Text style={styles.numero}>N° {String(socio.id).padStart(5, '0')}</Text>
      </View>

      <Text style={styles.nombre} numberOfLines={2}>
        {nombreCompleto(socio)}
      </Text>

      <View style={styles.badges}>
        <Badge texto={labelCategoria(socio.categoria).toUpperCase()} fondo="rgba(255,255,255,0.2)" color={colors.white} />
        <Badge texto={labelEstadoSocio(socio.estado).toUpperCase()} fondo={estado.fondo} color={estado.texto} />
      </View>

      <View style={styles.bottom}>
        <Text style={styles.small}>Socio desde {anioDe(socio.fechaAlta)}</Text>
        <Text style={styles.small}>DNI {socio.dni}</Text>
      </View>
      <View style={styles.stripe} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.xl, padding: spacing.lg, paddingBottom: spacing.xl, overflow: 'hidden', marginBottom: spacing.lg },
  top: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 40, height: 40, marginRight: spacing.md },
  topText: { flex: 1 },
  club: { color: colors.white, fontSize: 15, fontWeight: '900', letterSpacing: 1 },
  sub: { color: 'rgba(255,255,255,0.75)', fontSize: 12 },
  numero: { color: colors.white, fontSize: 16, fontWeight: '800' },
  nombre: { color: colors.white, fontSize: 24, fontWeight: '900', marginTop: spacing.xl },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.md },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg },
  small: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  stripe: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 6, backgroundColor: colors.red },
});
