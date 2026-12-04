import React, { useEffect, useState } from 'react';
import { ImageBackground, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { Badge, Button, Card, SectionTitle, Screen } from '../components/ui';
import { iconoTurno } from '../components/ActividadCard';
import { actividadesApi, configApi } from '../api/services';
import { useFetch } from '../hooks/useFetch';
import { CLUB, PRECIOS_REFERENCIA, Precios } from '../config/club';
import { colors, radius, spacing } from '../theme';
import { formatMoney, labelTurno, toNum } from '../utils/format';

const PASOS = [
  { icono: 'create-outline' as const, titulo: 'Completá la solicitud', texto: 'Cargá tus datos desde la pestaña "Asociarse".' },
  { icono: 'shield-checkmark-outline' as const, titulo: 'El club la revisa', texto: 'La comisión aprueba tu alta y te contacta.' },
  { icono: 'key-outline' as const, titulo: 'Recibís tu acceso', texto: 'Con tus credenciales ingresás a tu cuenta desde la app.' },
];

export function HomeScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { data: actividades, refrescando, refrescar } = useFetch(actividadesApi.listar);
  const [precios, setPrecios] = useState<Precios>(PRECIOS_REFERENCIA);
  const [preciosOficiales, setPreciosOficiales] = useState(false);

  useEffect(() => {
    configApi
      .precios()
      .then((p) => {
        const pick = (k: keyof Precios) => (p[k] !== undefined ? toNum(p[k]) : PRECIOS_REFERENCIA[k]);
        setPrecios({
          cuotaCadete: pick('cuotaCadete'),
          cuotaActivo: pick('cuotaActivo'),
          cuotaVitalicio: pick('cuotaVitalicio'),
          cuotaGrupoFamiliar: pick('cuotaGrupoFamiliar'),
          costoCasillero: pick('costoCasillero'),
        });
        setPreciosOficiales(true);
      })
      .catch(() => undefined);
  }, []);

  const destacadas = (actividades ?? []).slice(0, 8);

  return (
    <Screen padded={false} onRefresh={refrescar} refreshing={refrescando}>
      {/* Portada */}
      <ImageBackground source={require('../../assets/images/hero.jpg')} style={styles.hero} imageStyle={styles.heroImage}>
        <LinearGradient colors={['rgba(26,54,93,0.15)', 'rgba(26,54,93,0.92)']} style={styles.heroOverlay}>
          <Image source={require('../../assets/images/logo-g.png')} style={styles.heroLogo} />
          <Text style={styles.heroTitle}>{CLUB.nombre}</Text>
          <Text style={styles.heroLema}>{CLUB.lema}</Text>
          <View style={styles.heroButtons}>
            <Button titulo="Quiero asociarme" icono="person-add-outline" onPress={() => navigation.navigate('Asociarse')} style={styles.heroBtn} />
            <Button titulo="Ver actividades" variante="claro" icono="barbell-outline" onPress={() => navigation.navigate('Deportes')} style={styles.heroBtn} />
          </View>
        </LinearGradient>
      </ImageBackground>

      <View style={styles.body}>
        {/* Cuotas */}
        <ImageBackground source={require('../../assets/images/aranceles.jpg')} style={styles.cuotasBanner} imageStyle={styles.cuotasBannerImg}>
          <View style={styles.cuotasOverlay}>
            <Text style={styles.cuotasTitle}>Cuotas mensuales</Text>
            <Text style={styles.cuotasSub}>Elegí la categoría que te corresponde</Text>
          </View>
        </ImageBackground>

        <Card>
          <FilaCuota titulo="Cadete" detalle="Menores de 18 años" valor={formatMoney(precios.cuotaCadete)} />
          <FilaCuota titulo="Activo" detalle="Mayores de 18 años" valor={formatMoney(precios.cuotaActivo)} />
          <FilaCuota
            titulo="Vitalicio"
            detalle="Más de 60 años y 30 de antigüedad como socio activo"
            valor={precios.cuotaVitalicio > 0 ? formatMoney(precios.cuotaVitalicio) : 'Sin cuota'}
            ultima
          />
        </Card>

        <View style={styles.familiar}>
          <View style={styles.familiarHeader}>
            <Ionicons name="people-outline" size={22} color={colors.white} />
            <Text style={styles.familiarTitle}>Plan Grupo Familiar</Text>
          </View>
          <Text style={styles.familiarPrice}>{formatMoney(precios.cuotaGrupoFamiliar)}</Text>
          <Text style={styles.familiarText}>
            Matrimonio con hijos en un solo recibo, sin límite de hijos a incorporar.
          </Text>
        </View>

        <Card>
          <View style={styles.casilleroRow}>
            <Ionicons name="lock-closed-outline" size={22} color={colors.navy} />
            <View style={styles.casilleroText}>
              <Text style={styles.casilleroTitle}>Casilleros</Text>
              <Text style={styles.casilleroDetalle}>100 disponibles para guardar tu ropa e implementos</Text>
            </View>
            <Text style={styles.casilleroPrice}>{formatMoney(precios.costoCasillero)}</Text>
          </View>
        </Card>

        <Text style={styles.nota}>
          Las actividades deportivas se abonan aparte (cada una tiene su arancel) y se suman al cupón mensual.
          {preciosOficiales ? '' : ' Valores de referencia: consultá en el club por importes actualizados.'}
        </Text>

        {/* Actividades */}
        <SectionTitle titulo="Actividades" accion="Ver todas" onAccion={() => navigation.navigate('Deportes')} />
      </View>

      {destacadas.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carrusel}>
          {destacadas.map((a) => (
            <Pressable key={a.id} style={styles.miniCard} onPress={() => navigation.navigate('Deportes')}>
              <Badge texto={labelTurno(a.turno).toUpperCase()} fondo={colors.blueBg} color={colors.blueDark} icono={iconoTurno(a.turno)} />
              <Text style={styles.miniNombre} numberOfLines={2}>{a.nombre}</Text>
              <Text style={styles.miniPrecio}>{formatMoney(a.arancel)}</Text>
              <Text style={styles.miniSub}>por mes</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      <View style={styles.body}>
        {/* Cómo asociarse */}
        <SectionTitle titulo="¿Cómo me asocio?" />
        {PASOS.map((p, i) => (
          <Card key={p.titulo} style={styles.paso}>
            <View style={styles.pasoNumero}>
              <Text style={styles.pasoNumeroTexto}>{i + 1}</Text>
            </View>
            <View style={styles.pasoTexto}>
              <Text style={styles.pasoTitulo}>{p.titulo}</Text>
              <Text style={styles.pasoDetalle}>{p.texto}</Text>
            </View>
            <Ionicons name={p.icono} size={24} color={colors.slate400} />
          </Card>
        ))}

        {/* Contacto */}
        <Card>
          <Text style={styles.contactoTitle}>¿Tenés dudas?</Text>
          <Text style={styles.contactoText}>{CLUB.horarioAtencion}</Text>
          <Button titulo="Ver datos de contacto" variante="secundario" icono="call-outline" onPress={() => navigation.navigate('Contacto')} style={styles.contactoBtn} />
        </Card>
      </View>
    </Screen>
  );
}

function FilaCuota({ titulo, detalle, valor, ultima = false }: { titulo: string; detalle: string; valor: string; ultima?: boolean }) {
  return (
    <View style={[styles.cuotaRow, !ultima && styles.cuotaRowBorde]}>
      <View style={styles.cuotaInfo}>
        <Text style={styles.cuotaTitulo}>{titulo}</Text>
        <Text style={styles.cuotaDetalle}>{detalle}</Text>
      </View>
      <Text style={styles.cuotaValor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { height: 330 },
  heroImage: { resizeMode: 'cover' },
  heroOverlay: { flex: 1, justifyContent: 'flex-end', padding: spacing.lg },
  heroLogo: { width: 48, height: 48, marginBottom: spacing.sm },
  heroTitle: { color: colors.white, fontSize: 26, fontWeight: '900', lineHeight: 31 },
  heroLema: { color: 'rgba(255,255,255,0.85)', fontSize: 14, marginTop: 4, marginBottom: spacing.lg },
  heroButtons: { flexDirection: 'row', gap: spacing.sm },
  heroBtn: { flex: 1, paddingHorizontal: spacing.sm },
  body: { padding: spacing.lg },
  cuotasBanner: { height: 96, borderRadius: radius.lg, overflow: 'hidden', marginBottom: spacing.md },
  cuotasBannerImg: { resizeMode: 'cover' },
  cuotasOverlay: { flex: 1, backgroundColor: 'rgba(26,54,93,0.72)', justifyContent: 'center', paddingHorizontal: spacing.lg },
  cuotasTitle: { color: colors.white, fontSize: 20, fontWeight: '900' },
  cuotasSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 },
  cuotaRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  cuotaRowBorde: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.slate200 },
  cuotaInfo: { flex: 1, paddingRight: spacing.md },
  cuotaTitulo: { fontSize: 16, fontWeight: '800', color: colors.navy },
  cuotaDetalle: { fontSize: 12, color: colors.slate500, marginTop: 2 },
  cuotaValor: { fontSize: 17, fontWeight: '900', color: colors.slate900 },
  familiar: { backgroundColor: colors.red, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
  familiarHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  familiarTitle: { color: colors.white, fontSize: 16, fontWeight: '800' },
  familiarPrice: { color: colors.white, fontSize: 30, fontWeight: '900', marginTop: spacing.sm },
  familiarText: { color: 'rgba(255,255,255,0.92)', fontSize: 13, lineHeight: 19, marginTop: 4 },
  casilleroRow: { flexDirection: 'row', alignItems: 'center' },
  casilleroText: { flex: 1, marginHorizontal: spacing.md },
  casilleroTitle: { fontSize: 16, fontWeight: '800', color: colors.navy },
  casilleroDetalle: { fontSize: 12, color: colors.slate500, marginTop: 2 },
  casilleroPrice: { fontSize: 16, fontWeight: '900', color: colors.slate900 },
  nota: { fontSize: 12, color: colors.slate500, lineHeight: 18, marginBottom: spacing.md },
  carrusel: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  miniCard: {
    width: 150,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: colors.slate200,
  },
  miniNombre: { fontSize: 15, fontWeight: '800', color: colors.navy, marginTop: spacing.sm, minHeight: 38 },
  miniPrecio: { fontSize: 17, fontWeight: '900', color: colors.slate900, marginTop: spacing.sm },
  miniSub: { fontSize: 11, color: colors.slate500 },
  paso: { flexDirection: 'row', alignItems: 'center' },
  pasoNumero: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  pasoNumeroTexto: { color: colors.white, fontWeight: '900' },
  pasoTexto: { flex: 1, marginHorizontal: spacing.md },
  pasoTitulo: { fontSize: 15, fontWeight: '800', color: colors.navy },
  pasoDetalle: { fontSize: 12, color: colors.slate500, marginTop: 2, lineHeight: 17 },
  contactoTitle: { fontSize: 17, fontWeight: '800', color: colors.navy },
  contactoText: { fontSize: 13, color: colors.slate600, marginTop: 4 },
  contactoBtn: { marginTop: spacing.md },
});
