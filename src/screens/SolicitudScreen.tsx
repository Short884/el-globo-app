import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { Banner, Button, Card, Field, Screen } from '../components/ui';
import { sociosApi } from '../api/services';
import { getErrorMessage } from '../api/client';
import { ZONAS_COBRO } from '../config/club';
import { colors, radius, spacing } from '../theme';
import { edadDesdeIso, fechaArToIso, mascaraFecha } from '../utils/format';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Formulario {
  nombre: string;
  apellido: string;
  dni: string;
  fecha: string;
  email: string;
  telefono: string;
  direccion: string;
  localidad: string;
  zona: number;
}

const VACIO: Formulario = {
  nombre: '', apellido: '', dni: '', fecha: '', email: '',
  telefono: '', direccion: '', localidad: '', zona: 0,
};

export function SolicitudScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [form, setForm] = useState<Formulario>(VACIO);
  const [errores, setErrores] = useState<Partial<Record<keyof Formulario, string>>>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [enviada, setEnviada] = useState(false);

  const cambiar = <K extends keyof Formulario>(campo: K, valor: Formulario[K]) =>
    setForm((f) => ({ ...f, [campo]: valor }));

  const validar = (): { ok: boolean; iso: string | null; dni: string } => {
    const e: Partial<Record<keyof Formulario, string>> = {};
    const dni = form.dni.replace(/[.\s-]/g, '');
    const iso = fechaArToIso(form.fecha);

    if (form.nombre.trim().length < 2) e.nombre = 'Ingresá tu nombre.';
    if (form.apellido.trim().length < 2) e.apellido = 'Ingresá tu apellido.';
    if (!/^\d{7,12}$/.test(dni)) e.dni = 'Ingresá un DNI válido (solo números, de 7 a 12 dígitos).';
    if (!iso) e.fecha = 'Ingresá una fecha válida con formato DD/MM/AAAA.';
    else if (edadDesdeIso(iso) > 110) e.fecha = 'Revisá el año de nacimiento.';
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Ingresá un correo electrónico válido.';
    if (form.telefono.trim() && form.telefono.replace(/\D/g, '').length < 6) e.telefono = 'Revisá el teléfono.';

    setErrores(e);
    return { ok: Object.keys(e).length === 0, iso, dni };
  };

  const enviar = async () => {
    setErrorGeneral(null);
    const { ok, iso, dni } = validar();
    if (!ok || !iso) return;
    setEnviando(true);
    try {
      await sociosApi.solicitarAlta({
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        dni,
        fechaNacimiento: iso,
        email: form.email.trim(),
        zonaCobro: form.zona,
        ...(form.telefono.trim() ? { telefono: form.telefono.trim() } : {}),
        ...(form.direccion.trim() ? { direccion: form.direccion.trim() } : {}),
        ...(form.localidad.trim() ? { localidad: form.localidad.trim() } : {}),
      });
      setEnviada(true);
    } catch (e) {
      setErrorGeneral(getErrorMessage(e, 'No se pudo enviar la solicitud. Intentá nuevamente.'));
    } finally {
      setEnviando(false);
    }
  };

  if (enviada) {
    return (
      <Screen>
        <Card style={styles.exito}>
          <Ionicons name="checkmark-circle" size={64} color={colors.emerald} />
          <Text style={styles.exitoTitulo}>¡Solicitud enviada!</Text>
          <Text style={styles.exitoTexto}>
            Recibimos tus datos. La comisión del club va a revisar tu solicitud y se comunicará con vos
            por correo o teléfono para entregarte tus credenciales de acceso.
          </Text>
          <Button
            titulo="Volver al inicio"
            onPress={() => {
              setForm(VACIO);
              setEnviada(false);
              navigation.navigate('Inicio');
            }}
            style={styles.exitoBtn}
          />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.titulo}>Solicitud de asociación</Text>
      <Text style={styles.sub}>Completá tus datos. Los campos con * son obligatorios.</Text>

      {errorGeneral ? <Banner tipo="error" texto={errorGeneral} /> : null}

      <Card>
        <Field etiqueta="Nombre *" value={form.nombre} onChangeText={(v) => cambiar('nombre', v)} error={errores.nombre} autoCapitalize="words" textContentType="givenName" />
        <Field etiqueta="Apellido *" value={form.apellido} onChangeText={(v) => cambiar('apellido', v)} error={errores.apellido} autoCapitalize="words" textContentType="familyName" />
        <Field etiqueta="DNI *" value={form.dni} onChangeText={(v) => cambiar('dni', v)} error={errores.dni} keyboardType="number-pad" maxLength={12} />
        <Field
          etiqueta="Fecha de nacimiento *"
          value={form.fecha}
          onChangeText={(v) => cambiar('fecha', mascaraFecha(v))}
          error={errores.fecha}
          placeholder="DD/MM/AAAA"
          keyboardType="number-pad"
          maxLength={10}
          ayuda="Con tu fecha de nacimiento se calcula tu categoría (Cadete o Activo)."
        />
        <Field etiqueta="Correo electrónico *" value={form.email} onChangeText={(v) => cambiar('email', v)} error={errores.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
        <Field etiqueta="Teléfono" value={form.telefono} onChangeText={(v) => cambiar('telefono', v)} error={errores.telefono} keyboardType="phone-pad" />
        <Field etiqueta="Dirección" value={form.direccion} onChangeText={(v) => cambiar('direccion', v)} autoCapitalize="words" />
        <Field etiqueta="Localidad" value={form.localidad} onChangeText={(v) => cambiar('localidad', v)} autoCapitalize="words" />
      </Card>

      <Text style={styles.seccion}>¿Dónde preferís abonar tu cuota?</Text>
      <Card>
        {ZONAS_COBRO.map((z) => {
          const activa = form.zona === z.valor;
          return (
            <Pressable
              key={z.valor}
              onPress={() => cambiar('zona', z.valor)}
              accessibilityRole="radio"
              accessibilityState={{ selected: activa }}
              style={[styles.zona, activa && styles.zonaActiva]}
            >
              <Ionicons name={activa ? 'radio-button-on' : 'radio-button-off'} size={22} color={activa ? colors.red : colors.slate400} />
              <View style={styles.zonaTexto}>
                <Text style={styles.zonaTitulo}>{z.titulo}</Text>
                <Text style={styles.zonaDetalle}>{z.detalle}</Text>
              </View>
            </Pressable>
          );
        })}
        <Text style={styles.zonaNota}>El club confirmará tu zona de cobranza según tu domicilio.</Text>
      </Card>

      <Button titulo="Enviar solicitud" icono="paper-plane-outline" onPress={enviar} cargando={enviando} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: 22, fontWeight: '900', color: colors.navy },
  sub: { fontSize: 13, color: colors.slate500, marginTop: 4, marginBottom: spacing.lg },
  seccion: { fontSize: 15, fontWeight: '800', color: colors.navy, marginVertical: spacing.sm },
  zona: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: 'transparent' },
  zonaActiva: { backgroundColor: colors.redBg, borderColor: colors.red },
  zonaTexto: { marginLeft: spacing.md, flex: 1 },
  zonaTitulo: { fontSize: 15, fontWeight: '800', color: colors.slate800 },
  zonaDetalle: { fontSize: 12, color: colors.slate500, marginTop: 1 },
  zonaNota: { fontSize: 12, color: colors.slate500, marginTop: spacing.sm },
  exito: { alignItems: 'center', paddingVertical: spacing.xl },
  exitoTitulo: { fontSize: 22, fontWeight: '900', color: colors.navy, marginTop: spacing.md },
  exitoTexto: { fontSize: 14, color: colors.slate600, textAlign: 'center', lineHeight: 21, marginTop: spacing.sm },
  exitoBtn: { alignSelf: 'stretch', marginTop: spacing.xl },
});
