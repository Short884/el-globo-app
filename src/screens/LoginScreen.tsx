import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { Banner, Button, Card, Field, Screen } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';
import { colors, spacing } from '../theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { login, mensajeSesion, limpiarMensajeSesion } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const ingresar = async () => {
    setError(null);
    limpiarMensajeSesion();
    if (!EMAIL_RE.test(email.trim())) return setError('Ingresá un correo electrónico válido.');
    if (!password) return setError('Ingresá tu contraseña.');
    setEnviando(true);
    try {
      await login(email, password);
    } catch (e) {
      setError(getErrorMessage(e, 'No se pudo iniciar sesión.'));
      setPassword('');
      setEnviando(false);
    }
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Image source={require('../../assets/images/logo-g.png')} style={styles.logo} />
        <Text style={styles.titulo}>Ingresá a tu cuenta</Text>
        <Text style={styles.sub}>Socios e instructores del club</Text>
      </View>

      {mensajeSesion ? <Banner tipo="advertencia" texto={mensajeSesion} /> : null}

      <Card>
        {error ? <Banner tipo="error" texto={error} /> : null}
        <Field
          etiqueta="Correo electrónico"
          value={email}
          onChangeText={setEmail}
          placeholder="tu@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="username"
          autoComplete="email"
        />
        <Field
          etiqueta="Contraseña"
          contrasena
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          textContentType="password"
          autoComplete="password"
          onSubmitEditing={ingresar}
          returnKeyType="go"
        />
        <Button titulo="Ingresar" icono="log-in-outline" onPress={ingresar} cargando={enviando} />
      </Card>

      <Text style={styles.ayuda}>
        ¿Olvidaste tu contraseña? Comunicate con el club para que la restablezcan.
      </Text>

      <Card>
        <Text style={styles.nuevoTitulo}>¿Todavía no sos socio?</Text>
        <Text style={styles.nuevoTexto}>
          Enviá tu solicitud de alta. El club la revisa y te entrega tus credenciales de acceso.
        </Text>
        <Button titulo="Solicitar asociación" variante="fantasma" icono="person-add-outline" onPress={() => navigation.navigate('Asociarse')} style={styles.nuevoBtn} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginVertical: spacing.lg },
  logo: { width: 72, height: 72 },
  titulo: { fontSize: 22, fontWeight: '900', color: colors.navy, marginTop: spacing.md },
  sub: { fontSize: 13, color: colors.slate500, marginTop: 2 },
  ayuda: { fontSize: 12, color: colors.slate500, textAlign: 'center', marginBottom: spacing.lg, paddingHorizontal: spacing.lg },
  nuevoTitulo: { fontSize: 16, fontWeight: '800', color: colors.navy },
  nuevoTexto: { fontSize: 13, color: colors.slate600, lineHeight: 19, marginTop: 4 },
  nuevoBtn: { marginTop: spacing.md },
});
