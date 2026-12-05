import React from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import type { IconName } from '../components/ui';
import { colors } from '../theme';
import type { GuestStackParams, InstructorStackParams, SocioStackParams } from './types';

import { HomeScreen } from '../screens/HomeScreen';
import { ActividadesScreen } from '../screens/ActividadesScreen';
import { SolicitudScreen } from '../screens/SolicitudScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { ContactoScreen } from '../screens/ContactoScreen';
import { SocioHomeScreen } from '../screens/SocioHomeScreen';
import { CuentaScreen } from '../screens/CuentaScreen';
import { CuponDetalleScreen } from '../screens/CuponDetalleScreen';
import { CasillerosScreen } from '../screens/CasillerosScreen';
import { PerfilScreen } from '../screens/PerfilScreen';
import { InstructorClasesScreen } from '../screens/InstructorClasesScreen';
import { AsistenciaScreen } from '../screens/AsistenciaScreen';
import { InstructorPerfilScreen } from '../screens/InstructorPerfilScreen';
import { RolNoSoportadoScreen } from '../screens/RolNoSoportadoScreen';

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.red,
    background: colors.slate100,
    card: colors.navy,
    text: colors.white,
    border: colors.slate200,
  },
};

const headerComun = {
  headerStyle: { backgroundColor: colors.navy },
  headerTintColor: colors.white,
  headerTitleStyle: { fontWeight: '800' as const },
  headerShadowVisible: false,
};

const tabsComun = {
  ...headerComun,
  tabBarActiveTintColor: colors.red,
  tabBarInactiveTintColor: colors.slate500,
  tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.slate200 },
  tabBarLabelStyle: { fontSize: 11, fontWeight: '700' as const },
};

function icono(nombre: IconName, activo: IconName) {
  return ({ color, size, focused }: { color: string; size: number; focused: boolean }) => (
    <Ionicons name={focused ? activo : nombre} size={size} color={color} />
  );
}

function TituloConLogo() {
  return (
    <View style={styles.titulo}>
      <Image source={require('../../assets/images/logo-g.png')} style={styles.tituloLogo} />
    </View>
  );
}

const BotonContacto = ({ onPress }: { onPress: () => void }) => (
  <Pressable onPress={onPress} hitSlop={10} accessibilityLabel="Contacto del club" style={styles.headerBtn}>
    <Ionicons name="call-outline" size={22} color={colors.white} />
  </Pressable>
);

/* ───────────── Invitado ───────────── */
const GuestTab = createBottomTabNavigator();
const GuestStack = createNativeStackNavigator<GuestStackParams>();

function GuestTabs() {
  return (
    <GuestTab.Navigator screenOptions={tabsComun}>
      <GuestTab.Screen
        name="Inicio"
        component={HomeScreen}
        options={({ navigation }) => ({
          title: 'El Globo',
          headerLeft: () => <TituloConLogo />,
          headerRight: () => <BotonContacto onPress={() => navigation.navigate('Contacto')} />,
          tabBarIcon: icono('home-outline', 'home'),
        })}
      />
      <GuestTab.Screen name="Deportes" component={ActividadesScreen} options={{ title: 'Actividades', tabBarIcon: icono('barbell-outline', 'barbell') }} />
      <GuestTab.Screen name="Asociarse" component={SolicitudScreen} options={{ title: 'Asociarme', tabBarIcon: icono('person-add-outline', 'person-add') }} />
      <GuestTab.Screen name="Ingresar" component={LoginScreen} options={{ title: 'Ingresar', tabBarIcon: icono('log-in-outline', 'log-in') }} />
    </GuestTab.Navigator>
  );
}

function GuestNavigator() {
  return (
    <GuestStack.Navigator screenOptions={headerComun}>
      <GuestStack.Screen name="Tabs" component={GuestTabs} options={{ headerShown: false }} />
      <GuestStack.Screen name="Contacto" component={ContactoScreen} options={{ title: 'Contacto' }} />
    </GuestStack.Navigator>
  );
}

/* ───────────── Socio ───────────── */
const SocioTab = createBottomTabNavigator();
const SocioStack = createNativeStackNavigator<SocioStackParams>();

function SocioTabs() {
  return (
    <SocioTab.Navigator screenOptions={tabsComun}>
      <SocioTab.Screen
        name="Inicio"
        component={SocioHomeScreen}
        options={({ navigation }) => ({
          title: 'Mi club',
          headerRight: () => <BotonContacto onPress={() => navigation.navigate('Contacto')} />,
          tabBarIcon: icono('home-outline', 'home'),
        })}
      />
      <SocioTab.Screen name="Deportes" component={ActividadesScreen} options={{ title: 'Actividades', tabBarIcon: icono('barbell-outline', 'barbell') }} />
      <SocioTab.Screen name="Cuenta" component={CuentaScreen} options={{ title: 'Mis cupones', tabBarIcon: icono('card-outline', 'card') }} />
      <SocioTab.Screen name="Casilleros" component={CasillerosScreen} options={{ title: 'Mi casillero', tabBarLabel: 'Casillero', tabBarIcon: icono('lock-closed-outline', 'lock-closed') }} />
      <SocioTab.Screen name="Perfil" component={PerfilScreen} options={{ title: 'Mi perfil', tabBarIcon: icono('person-circle-outline', 'person-circle') }} />
    </SocioTab.Navigator>
  );
}

function SocioNavigator() {
  return (
    <SocioStack.Navigator screenOptions={headerComun}>
      <SocioStack.Screen name="Tabs" component={SocioTabs} options={{ headerShown: false }} />
      <SocioStack.Screen name="CuponDetalle" component={CuponDetalleScreen} options={{ title: 'Comprobante' }} />
      <SocioStack.Screen name="Contacto" component={ContactoScreen} options={{ title: 'Contacto' }} />
    </SocioStack.Navigator>
  );
}

/* ───────────── Instructor ───────────── */
const InstructorTab = createBottomTabNavigator();
const InstructorStack = createNativeStackNavigator<InstructorStackParams>();

function InstructorTabs() {
  return (
    <InstructorTab.Navigator screenOptions={tabsComun}>
      <InstructorTab.Screen name="Clases" component={InstructorClasesScreen} options={{ title: 'Mis clases', tabBarIcon: icono('clipboard-outline', 'clipboard') }} />
      <InstructorTab.Screen name="Deportes" component={ActividadesScreen} options={{ title: 'Actividades', tabBarIcon: icono('barbell-outline', 'barbell') }} />
      <InstructorTab.Screen name="Perfil" component={InstructorPerfilScreen} options={{ title: 'Mi perfil', tabBarIcon: icono('person-circle-outline', 'person-circle') }} />
    </InstructorTab.Navigator>
  );
}

function InstructorNavigator() {
  return (
    <InstructorStack.Navigator screenOptions={headerComun}>
      <InstructorStack.Screen name="Tabs" component={InstructorTabs} options={{ headerShown: false }} />
      <InstructorStack.Screen name="Asistencia" component={AsistenciaScreen} options={{ title: 'Asistencia' }} />
      <InstructorStack.Screen name="Contacto" component={ContactoScreen} options={{ title: 'Contacto' }} />
    </InstructorStack.Navigator>
  );
}

/* ───────────── Otros roles ───────────── */
const OtroStack = createNativeStackNavigator();

function OtroRolNavigator() {
  return (
    <OtroStack.Navigator screenOptions={headerComun}>
      <OtroStack.Screen name="Rol" component={RolNoSoportadoScreen} options={{ title: 'El Globo' }} />
    </OtroStack.Navigator>
  );
}

export function RootNavigator() {
  const { cargando, user } = useAuth();

  if (cargando) {
    return (
      <View style={styles.splash}>
        <Image source={require('../../assets/images/logo-g.png')} style={styles.splashLogo} />
        <ActivityIndicator color={colors.white} style={styles.splashSpinner} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme} key={user ? `${user.role}-${user.userId}` : 'invitado'}>
      {!user ? (
        <GuestNavigator />
      ) : user.role === 'SOCIO' ? (
        <SocioNavigator />
      ) : user.role === 'INSTRUCTOR' ? (
        <InstructorNavigator />
      ) : (
        <OtroRolNavigator />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.navy },
  splashSpinner: { marginTop: 24 },
  splashLogo: { width: 96, height: 96 },
  titulo: { marginLeft: 16 },
  tituloLogo: { width: 30, height: 30 },
  headerBtn: { marginRight: 16 },
});
