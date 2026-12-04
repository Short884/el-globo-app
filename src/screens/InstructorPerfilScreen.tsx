import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Alert } from '../utils/alerta';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { Button, Card, InfoRow, Screen } from '../components/ui';
import { ChangePasswordModal } from '../components/ChangePasswordModal';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../theme';
import { nombreCompleto } from '../utils/format';

export function InstructorPerfilScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { user, instructor, logout } = useAuth();
  const [cambiandoClave, setCambiandoClave] = useState(false);

  const salir = () =>
    Alert.alert('Cerrar sesión', '¿Querés salir de tu cuenta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', onPress: () => void logout() },
    ]);

  return (
    <Screen>
      <Card>
        <Text style={styles.seccion}>Mi perfil</Text>
        <InfoRow etiqueta="Nombre" valor={nombreCompleto(instructor) || '—'} />
        <InfoRow etiqueta="Rol" valor="Instructor" />
        <InfoRow etiqueta="Usuario de acceso" valor={user?.email ?? '—'} />
        <InfoRow etiqueta="Teléfono" valor={instructor?.telefono || '—'} />
      </Card>

      <Card>
        <Text style={styles.seccion}>Seguridad</Text>
        <Button titulo="Cambiar contraseña" icono="key-outline" variante="fantasma" onPress={() => setCambiandoClave(true)} />
      </Card>

      <Button titulo="Contacto del club" icono="call-outline" variante="secundario" onPress={() => navigation.navigate('Contacto')} style={styles.espacio} />
      <Button titulo="Cerrar sesión" icono="log-out-outline" onPress={salir} />

      <ChangePasswordModal visible={cambiandoClave} onClose={() => setCambiandoClave(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  seccion: { fontSize: 15, fontWeight: '800', color: colors.navy, marginBottom: spacing.sm },
  espacio: { marginBottom: spacing.md },
});
