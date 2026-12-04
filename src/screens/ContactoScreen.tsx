import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Alert } from '../utils/alerta';
import { Ionicons } from '@expo/vector-icons';
import { Card, Screen } from '../components/ui';
import type { IconName } from '../components/ui';
import { CLUB } from '../config/club';
import { colors, radius, spacing } from '../theme';

async function abrir(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('No se pudo abrir', 'Tu dispositivo no puede abrir este enlace.');
  }
}

function Fila({ icono, titulo, valor, onPress }: { icono: IconName; titulo: string; valor: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={styles.fila} accessibilityRole={onPress ? 'link' : 'text'}>
      <View style={styles.icono}>
        <Ionicons name={icono} size={20} color={colors.navy} />
      </View>
      <View style={styles.texto}>
        <Text style={styles.titulo}>{titulo}</Text>
        <Text style={styles.valor}>{valor}</Text>
      </View>
      {onPress ? <Ionicons name="chevron-forward" size={18} color={colors.slate400} /> : null}
    </Pressable>
  );
}

export function ContactoScreen() {
  return (
    <Screen>
      <Text style={styles.nombre}>{CLUB.nombre}</Text>
      <Text style={styles.lema}>{CLUB.lema}</Text>
      <Card>
        <Fila
          icono="location-outline"
          titulo="Sede"
          valor={CLUB.direccion}
          onPress={() => abrir(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CLUB.direccion)}`)}
        />
        <Fila icono="time-outline" titulo="Atención" valor={CLUB.horarioAtencion} />
        <Fila icono="call-outline" titulo="Teléfono" valor={CLUB.telefono} onPress={() => abrir(`tel:${CLUB.telefonoLink}`)} />
        <Fila icono="logo-whatsapp" titulo="WhatsApp" valor={CLUB.whatsapp} onPress={() => abrir(`https://wa.me/${CLUB.whatsappLink}`)} />
        <Fila icono="mail-outline" titulo="Correo" valor={CLUB.email} onPress={() => abrir(`mailto:${CLUB.email}`)} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  nombre: { fontSize: 20, fontWeight: '900', color: colors.navy },
  lema: { fontSize: 13, color: colors.slate500, marginTop: 2, marginBottom: spacing.lg },
  fila: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  icono: { width: 38, height: 38, borderRadius: radius.md, backgroundColor: colors.blueBg, alignItems: 'center', justifyContent: 'center' },
  texto: { flex: 1, marginHorizontal: spacing.md },
  titulo: { fontSize: 12, color: colors.slate500 },
  valor: { fontSize: 15, fontWeight: '700', color: colors.slate800, marginTop: 1 },
});
