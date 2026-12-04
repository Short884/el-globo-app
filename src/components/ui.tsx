import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow, spacing } from '../theme';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

/* ───────────── Pantalla con scroll, teclado y "tirar para refrescar" ───────────── */
interface ScreenProps {
  children: React.ReactNode;
  onRefresh?: () => void;
  refreshing?: boolean;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Screen({ children, onRefresh, refreshing = false, padded = true, style }: ScreenProps) {
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[padded && styles.padded, styles.bottomSpace, style]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.red}
              colors={[colors.red]}
            />
          ) : undefined
        }
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* ───────────── Tarjeta ───────────── */
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/* ───────────── Botón ───────────── */
type Variante = 'primario' | 'secundario' | 'peligro' | 'fantasma' | 'claro';

interface ButtonProps {
  titulo: string;
  onPress?: () => void;
  variante?: Variante;
  cargando?: boolean;
  deshabilitado?: boolean;
  icono?: IconName;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  titulo,
  onPress,
  variante = 'primario',
  cargando = false,
  deshabilitado = false,
  icono,
  style,
}: ButtonProps) {
  const inactivo = deshabilitado || cargando;
  const paleta = {
    primario: { bg: colors.red, fg: colors.white, borde: colors.red },
    secundario: { bg: colors.navy, fg: colors.white, borde: colors.navy },
    peligro: { bg: colors.white, fg: colors.red, borde: colors.red },
    fantasma: { bg: 'transparent', fg: colors.navy, borde: colors.slate300 },
    claro: { bg: 'rgba(255,255,255,0.16)', fg: colors.white, borde: 'rgba(255,255,255,0.55)' },
  }[variante];

  return (
    <Pressable
      onPress={inactivo ? undefined : onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactivo, busy: cargando }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: paleta.bg, borderColor: paleta.borde },
        inactivo && styles.buttonDisabled,
        pressed && !inactivo && styles.buttonPressed,
        style,
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={paleta.fg} />
      ) : (
        <View style={styles.buttonContent}>
          {icono ? <Ionicons name={icono} size={18} color={paleta.fg} style={styles.buttonIcon} /> : null}
          <Text style={[styles.buttonText, { color: paleta.fg }]}>{titulo}</Text>
        </View>
      )}
    </Pressable>
  );
}

/* ───────────── Etiqueta de estado ───────────── */
export function Badge({
  texto,
  fondo = colors.slate200,
  color = colors.slate700,
  icono,
}: {
  texto: string;
  fondo?: string;
  color?: string;
  icono?: IconName;
}) {
  return (
    <View style={[styles.badge, { backgroundColor: fondo }]}>
      {icono ? <Ionicons name={icono} size={12} color={color} style={styles.badgeIcon} /> : null}
      <Text style={[styles.badgeText, { color }]}>{texto}</Text>
    </View>
  );
}

/* ───────────── Campo de formulario ───────────── */
interface FieldProps extends TextInputProps {
  etiqueta: string;
  error?: string | null;
  ayuda?: string;
  contrasena?: boolean;
}

export function Field({ etiqueta, error, ayuda, contrasena = false, style, ...rest }: FieldProps) {
  const [oculta, setOculta] = useState(true);
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{etiqueta}</Text>
      <View style={[styles.inputWrap, !!error && styles.inputError]}>
        <TextInput
          placeholderTextColor={colors.slate400}
          style={[styles.input, style]}
          secureTextEntry={contrasena && oculta}
          autoCapitalize={contrasena ? 'none' : rest.autoCapitalize}
          autoCorrect={contrasena ? false : rest.autoCorrect}
          {...rest}
        />
        {contrasena ? (
          <Pressable
            onPress={() => setOculta((v) => !v)}
            hitSlop={10}
            accessibilityLabel={oculta ? 'Mostrar contraseña' : 'Ocultar contraseña'}
          >
            <Ionicons name={oculta ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.slate500} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.fieldError}>{error}</Text> : ayuda ? <Text style={styles.fieldHint}>{ayuda}</Text> : null}
    </View>
  );
}

/* ───────────── Avisos ───────────── */
type TipoAviso = 'info' | 'advertencia' | 'error' | 'exito';

export function Banner({ tipo = 'info', titulo, texto }: { tipo?: TipoAviso; titulo?: string; texto: string }) {
  const p = {
    info: { bg: colors.blueBg, fg: colors.blueDark, ic: 'information-circle-outline' as IconName },
    advertencia: { bg: colors.amberBg, fg: colors.amberDark, ic: 'warning-outline' as IconName },
    error: { bg: colors.redBg, fg: colors.redText, ic: 'alert-circle-outline' as IconName },
    exito: { bg: colors.emeraldBg, fg: colors.emeraldDark, ic: 'checkmark-circle-outline' as IconName },
  }[tipo];
  return (
    <View style={[styles.banner, { backgroundColor: p.bg }]} accessibilityRole="alert">
      <Ionicons name={p.ic} size={20} color={p.fg} style={styles.bannerIcon} />
      <View style={styles.flex}>
        {titulo ? <Text style={[styles.bannerTitle, { color: p.fg }]}>{titulo}</Text> : null}
        <Text style={[styles.bannerText, { color: p.fg }]}>{texto}</Text>
      </View>
    </View>
  );
}

/* ───────────── Encabezados y filas ───────────── */
export function SectionTitle({ titulo, accion, onAccion }: { titulo: string; accion?: string; onAccion?: () => void }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{titulo}</Text>
      {accion ? (
        <Pressable onPress={onAccion} hitSlop={8}>
          <Text style={styles.sectionAction}>{accion}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function InfoRow({ etiqueta, valor, fuerte = false }: { etiqueta: string; valor: string; fuerte?: boolean }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{etiqueta}</Text>
      <Text style={[styles.infoValue, fuerte && styles.infoValueStrong]}>{valor}</Text>
    </View>
  );
}

export function Chip({ texto, activo, onPress }: { texto: string; activo: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: activo }}
      style={[styles.chip, activo && styles.chipActive]}
    >
      <Text style={[styles.chipText, activo && styles.chipTextActive]}>{texto}</Text>
    </Pressable>
  );
}

/* ───────────── Estados de carga ───────────── */
export function Loading({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.red} />
      <Text style={styles.centerText}>{texto}</Text>
    </View>
  );
}

export function ErrorBox({ mensaje, onReintentar }: { mensaje: string; onReintentar?: () => void }) {
  return (
    <View style={styles.center}>
      <Ionicons name="cloud-offline-outline" size={44} color={colors.slate400} />
      <Text style={styles.centerTitle}>No pudimos cargar la información</Text>
      <Text style={styles.centerText}>{mensaje}</Text>
      {onReintentar ? <Button titulo="Reintentar" icono="refresh-outline" onPress={onReintentar} variante="secundario" style={styles.centerButton} /> : null}
    </View>
  );
}

export function EmptyState({
  icono = 'file-tray-outline',
  titulo,
  texto,
}: {
  icono?: IconName;
  titulo: string;
  texto?: string;
}) {
  return (
    <View style={styles.center}>
      <Ionicons name={icono} size={44} color={colors.slate400} />
      <Text style={styles.centerTitle}>{titulo}</Text>
      {texto ? <Text style={styles.centerText}>{texto}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.slate100 },
  padded: { padding: spacing.lg },
  bottomSpace: { paddingBottom: spacing.xxl },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.slate200,
    ...shadow,
  },
  button: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  buttonIcon: { marginRight: spacing.sm },
  buttonText: { fontSize: 15, fontWeight: '700' },
  buttonDisabled: { opacity: 0.5 },
  buttonPressed: { opacity: 0.85 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeIcon: { marginRight: 4 },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.3 },
  field: { marginBottom: spacing.md },
  fieldLabel: { fontSize: 13, fontWeight: '700', color: colors.slate700, marginBottom: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.slate300,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
  },
  inputError: { borderColor: colors.red },
  input: { flex: 1, fontSize: 15, color: colors.slate900, paddingVertical: 10 },
  fieldError: { marginTop: 4, fontSize: 12, color: colors.red },
  fieldHint: { marginTop: 4, fontSize: 12, color: colors.slate500 },
  banner: { flexDirection: 'row', padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.md },
  bannerIcon: { marginRight: spacing.sm, marginTop: 1 },
  bannerTitle: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  bannerText: { fontSize: 13, lineHeight: 18 },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: colors.navy },
  sectionAction: { fontSize: 13, fontWeight: '700', color: colors.red },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.slate200,
  },
  infoLabel: { fontSize: 13, color: colors.slate500, flexShrink: 0, marginRight: spacing.md },
  infoValue: { fontSize: 14, color: colors.slate800, fontWeight: '600', flex: 1, textAlign: 'right' },
  infoValueStrong: { fontSize: 16, fontWeight: '800', color: colors.navy },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.slate300,
    marginRight: spacing.sm,
  },
  chipActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { fontSize: 13, fontWeight: '700', color: colors.slate600 },
  chipTextActive: { color: colors.white },
  center: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  centerTitle: { fontSize: 16, fontWeight: '800', color: colors.slate700, marginTop: spacing.md, textAlign: 'center' },
  centerText: { fontSize: 13, color: colors.slate500, marginTop: spacing.sm, textAlign: 'center', lineHeight: 19 },
  centerButton: { marginTop: spacing.lg, alignSelf: 'stretch' },
});
