import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Alert } from '../utils/alerta';
import { Banner, Button, Field } from './ui';
import { authApi } from '../api/services';
import { getErrorMessage } from '../api/client';
import { colors, radius, spacing } from '../theme';

export function ChangePasswordModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetir, setRepetir] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const cerrar = () => {
    setActual('');
    setNueva('');
    setRepetir('');
    setError(null);
    onClose();
  };

  const guardar = async () => {
    setError(null);
    if (!actual) return setError('Ingresá tu contraseña actual.');
    if (nueva.length < 8) return setError('La nueva contraseña debe tener al menos 8 caracteres.');
    if (nueva !== repetir) return setError('Las contraseñas nuevas no coinciden.');
    if (nueva === actual) return setError('La nueva contraseña debe ser distinta de la actual.');
    setEnviando(true);
    try {
      await authApi.cambiarPassword(actual, nueva);
      cerrar();
      Alert.alert('Contraseña actualizada', 'Tu contraseña se cambió correctamente.');
    } catch (e) {
      setError(getErrorMessage(e, 'No se pudo cambiar la contraseña.'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={cerrar}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.sheet}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <Text style={styles.titulo}>Cambiar contraseña</Text>
            {error ? <Banner tipo="error" texto={error} /> : null}
            <Field etiqueta="Contraseña actual" contrasena value={actual} onChangeText={setActual} />
            <Field etiqueta="Nueva contraseña" contrasena value={nueva} onChangeText={setNueva} ayuda="Mínimo 8 caracteres." />
            <Field etiqueta="Repetir nueva contraseña" contrasena value={repetir} onChangeText={setRepetir} />
            <Button titulo="Guardar cambios" onPress={guardar} cargando={enviando} />
            <Button titulo="Cancelar" variante="fantasma" onPress={cerrar} style={styles.cancelar} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15,23,42,0.55)' },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    maxHeight: '90%',
  },
  titulo: { fontSize: 20, fontWeight: '900', color: colors.navy, marginBottom: spacing.lg },
  cancelar: { marginTop: spacing.sm },
});
