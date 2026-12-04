import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Screen } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../theme';

const ROLES: Record<string, string> = { ADMIN: 'Administrador', COBRADOR: 'Cobrador', PUBLICO: 'Público' };

export function RolNoSoportadoScreen() {
  const { user, logout } = useAuth();
  return (
    <Screen>
      <View style={styles.centro}>
        <Image source={require('../../assets/images/logo-g.png')} style={styles.logo} />
        <Card style={styles.card}>
          <Text style={styles.titulo}>Esta cuenta se gestiona desde la web</Text>
          <Text style={styles.texto}>
            Ingresaste como {ROLES[user?.role ?? ''] ?? user?.role}. Las tareas de este rol están disponibles en el
            panel web del club. La app Globo es para socios e instructores.
          </Text>
          <Button titulo="Cerrar sesión" icono="log-out-outline" onPress={() => void logout()} style={styles.boton} />
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centro: { alignItems: 'center', paddingTop: spacing.xl },
  logo: { width: 72, height: 72, marginBottom: spacing.lg },
  card: { alignSelf: 'stretch', alignItems: 'center' },
  titulo: { fontSize: 18, fontWeight: '900', color: colors.navy, textAlign: 'center' },
  texto: { fontSize: 14, color: colors.slate600, textAlign: 'center', lineHeight: 21, marginTop: spacing.sm },
  boton: { alignSelf: 'stretch', marginTop: spacing.lg },
});
