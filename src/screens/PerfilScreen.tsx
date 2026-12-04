import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Alert } from '../utils/alerta';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { Banner, Button, Card, Field, InfoRow, Loading, Screen } from '../components/ui';
import { ChangePasswordModal } from '../components/ChangePasswordModal';
import { useAuth } from '../context/AuthContext';
import { sociosApi } from '../api/services';
import { getErrorMessage } from '../api/client';
import { colors, radius, spacing } from '../theme';
import type { Socio } from '../types';
import { formatFecha, labelCategoria, labelZona } from '../utils/format';

function EditarContactoModal({ socio, visible, onClose, onGuardado }: { socio: Socio; visible: boolean; onClose: () => void; onGuardado: () => void }) {
  const [telefono, setTelefono] = useState(socio.telefono ?? '');
  const [direccion, setDireccion] = useState(socio.direccion ?? '');
  const [localidad, setLocalidad] = useState(socio.localidad ?? '');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const guardar = async () => {
    setError(null);
    if (telefono.trim() && telefono.replace(/\D/g, '').length < 6) return setError('Revisá el teléfono.');
    setEnviando(true);
    try {
      await sociosApi.actualizarContacto(socio.id, {
        telefono: telefono.trim(),
        direccion: direccion.trim(),
        localidad: localidad.trim(),
      });
      onGuardado();
      onClose();
    } catch (e) {
      setError(getErrorMessage(e, 'No se pudieron guardar los cambios.'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.sheet}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <Text style={styles.sheetTitulo}>Editar datos de contacto</Text>
            {error ? <Banner tipo="error" texto={error} /> : null}
            <Field etiqueta="Teléfono" value={telefono} onChangeText={setTelefono} keyboardType="phone-pad" />
            <Field etiqueta="Dirección" value={direccion} onChangeText={setDireccion} autoCapitalize="words" />
            <Field etiqueta="Localidad" value={localidad} onChangeText={setLocalidad} autoCapitalize="words" />
            <Button titulo="Guardar" onPress={guardar} cargando={enviando} />
            <Button titulo="Cancelar" variante="fantasma" onPress={onClose} style={styles.cancelar} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function PerfilScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { socio, user, logout, refrescarSocio } = useAuth();
  const [editando, setEditando] = useState(false);
  const [cambiandoClave, setCambiandoClave] = useState(false);
  const [dandoBaja, setDandoBaja] = useState(false);

  if (!socio) {
    return (
      <Screen>
        <Loading texto="Cargando tus datos…" />
      </Screen>
    );
  }

  const confirmarSalida = () =>
    Alert.alert('Cerrar sesión', '¿Querés salir de tu cuenta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', onPress: () => void logout() },
    ]);

  const solicitarBaja = () =>
    Alert.alert(
      'Darme de baja del club',
      'Vas a dejar de ser socio y se cerrará tu cuenta. Esta acción no se puede deshacer desde la app.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Continuar',
          style: 'destructive',
          onPress: () =>
            Alert.alert('¿Confirmás la baja?', 'Última confirmación: se dará de baja tu membresía.', [
              { text: 'No, volver', style: 'cancel' },
              {
                text: 'Sí, darme de baja',
                style: 'destructive',
                onPress: async () => {
                  setDandoBaja(true);
                  try {
                    await sociosApi.darDeBaja(socio.id);
                    await logout('Tu baja fue registrada. ¡Gracias por haber sido parte del club!');
                  } catch (e) {
                    Alert.alert('No se pudo procesar la baja', getErrorMessage(e));
                    setDandoBaja(false);
                  }
                },
              },
            ]),
        },
      ],
    );

  return (
    <Screen>
      <Card>
        <Text style={styles.seccion}>Datos personales</Text>
        <InfoRow etiqueta="Nombre" valor={`${socio.apellido}, ${socio.nombre}`} />
        <InfoRow etiqueta="DNI" valor={socio.dni} />
        <InfoRow etiqueta="Fecha de nacimiento" valor={formatFecha(socio.fechaNacimiento)} />
        <InfoRow etiqueta="Categoría" valor={labelCategoria(socio.categoria)} />
        <InfoRow etiqueta="Socio desde" valor={formatFecha(socio.fechaAlta)} />
        <InfoRow etiqueta="Forma de cobro" valor={labelZona(socio.zonaCobro)} />
        <InfoRow etiqueta="Usuario de acceso" valor={user?.email ?? socio.email} />
      </Card>

      <Card>
        <Text style={styles.seccion}>Contacto</Text>
        <InfoRow etiqueta="Correo" valor={socio.email} />
        <InfoRow etiqueta="Teléfono" valor={socio.telefono || '—'} />
        <InfoRow etiqueta="Dirección" valor={socio.direccion || '—'} />
        <InfoRow etiqueta="Localidad" valor={socio.localidad || '—'} />
        <Button titulo="Editar contacto" icono="create-outline" variante="fantasma" onPress={() => setEditando(true)} style={styles.accion} />
        <Text style={styles.nota}>Para cambiar tu DNI, fecha de nacimiento o correo, comunicate con el club.</Text>
      </Card>

      <Card>
        <Text style={styles.seccion}>Seguridad</Text>
        <Button titulo="Cambiar contraseña" icono="key-outline" variante="fantasma" onPress={() => setCambiandoClave(true)} />
      </Card>

      <Button titulo="Contacto del club" icono="call-outline" variante="secundario" onPress={() => navigation.navigate('Contacto')} style={styles.espacio} />
      <Button titulo="Cerrar sesión" icono="log-out-outline" onPress={confirmarSalida} style={styles.espacio} />

      <View style={styles.zonaPeligro}>
        <Text style={styles.peligroTitulo}>Zona de baja</Text>
        <Text style={styles.peligroTexto}>Si ya no querés pertenecer al club, podés solicitar tu baja.</Text>
        <Button titulo="Darme de baja del club" variante="peligro" icono="trash-outline" onPress={solicitarBaja} cargando={dandoBaja} style={styles.accion} />
      </View>

      <EditarContactoModal
        key={`${socio.id}-${socio.telefono}-${socio.direccion}-${socio.localidad}`}
        socio={socio}
        visible={editando}
        onClose={() => setEditando(false)}
        onGuardado={() => void refrescarSocio()}
      />
      <ChangePasswordModal visible={cambiandoClave} onClose={() => setCambiandoClave(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  seccion: { fontSize: 15, fontWeight: '800', color: colors.navy, marginBottom: spacing.sm },
  accion: { marginTop: spacing.md },
  espacio: { marginBottom: spacing.md },
  nota: { fontSize: 12, color: colors.slate500, marginTop: spacing.md, lineHeight: 17 },
  zonaPeligro: { marginTop: spacing.lg, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.redBg, backgroundColor: colors.white },
  peligroTitulo: { fontSize: 14, fontWeight: '800', color: colors.redText },
  peligroTexto: { fontSize: 12, color: colors.slate600, marginTop: 4, lineHeight: 17 },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15,23,42,0.55)' },
  sheet: { backgroundColor: colors.white, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, maxHeight: '90%' },
  sheetTitulo: { fontSize: 20, fontWeight: '900', color: colors.navy, marginBottom: spacing.lg },
  cancelar: { marginTop: spacing.sm },
});
