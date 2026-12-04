import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setAuthToken, setUnauthorizedHandler } from '../api/client';
import { authApi, sociosApi } from '../api/services';
import { storage } from '../utils/storage';
import type { PerfilInstructor, SessionUser, Socio } from '../types';

const K_TOKEN = 'globo_token';
const K_USER = 'globo_user';

interface AuthContextValue {
  cargando: boolean;
  user: SessionUser | null;
  socio: Socio | null;
  instructor: PerfilInstructor | null;
  mensajeSesion: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: (mensaje?: string) => Promise<void>;
  refrescarSocio: () => Promise<void>;
  limpiarMensajeSesion: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [cargando, setCargando] = useState(true);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [socio, setSocio] = useState<Socio | null>(null);
  const [instructor, setInstructor] = useState<PerfilInstructor | null>(null);
  const [mensajeSesion, setMensajeSesion] = useState<string | null>(null);

  const logout = useCallback(async (mensaje?: string) => {
    setAuthToken(null);
    setUser(null);
    setSocio(null);
    setInstructor(null);
    setMensajeSesion(mensaje ?? null);
    try {
      await Promise.all([storage.remove(K_TOKEN), storage.remove(K_USER)]);
    } catch {
      // Si el almacenamiento falla, la sesión en memoria ya fue cerrada.
    }
  }, []);

  // Restaura la sesión guardada al abrir la app.
  useEffect(() => {
    let activo = true;
    (async () => {
      try {
        const [token, userJson] = await Promise.all([
          storage.get(K_TOKEN),
          storage.get(K_USER),
        ]);
        if (token && userJson && activo) {
          setAuthToken(token);
          setUser(JSON.parse(userJson) as SessionUser);
        }
      } catch {
        // Sesión ilegible: se arranca como invitado.
      } finally {
        if (activo) setCargando(false);
      }
    })();
    return () => {
      activo = false;
    };
  }, []);

  // Si el servidor responde 401 (token vencido), se cierra la sesión.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      void logout('Tu sesión venció. Ingresá nuevamente.');
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const refrescarSocio = useCallback(async () => {
    if (!user?.socioId) return;
    try {
      setSocio(await sociosApi.me());
    } catch {
      // Se conservan los últimos datos; cada pantalla informa sus propios errores.
    }
  }, [user?.socioId]);

  // Datos de perfil según el rol.
  useEffect(() => {
    if (!user) return;
    if (user.role === 'SOCIO' && user.socioId) {
      void refrescarSocio();
    }
    if (user.role === 'INSTRUCTOR') {
      authApi
        .me()
        .then((me) => {
          if (me.instructor) {
            setInstructor({
              id: me.instructor.id,
              nombre: me.instructor.nombre,
              apellido: me.instructor.apellido,
              email: me.instructor.email,
              telefono: me.instructor.telefono,
            });
          }
        })
        .catch(() => undefined);
    }
  }, [user, refrescarSocio]);

  const login = useCallback(async (email: string, password: string) => {
    const respuesta = await authApi.login(email.trim(), password);
    setAuthToken(respuesta.accessToken);
    await Promise.all([
      storage.set(K_TOKEN, respuesta.accessToken),
      storage.set(K_USER, JSON.stringify(respuesta.user)),
    ]).catch(() => undefined);
    setMensajeSesion(null);
    setUser(respuesta.user);
  }, []);

  const valor = useMemo<AuthContextValue>(
    () => ({
      cargando,
      user,
      socio,
      instructor,
      mensajeSesion,
      login,
      logout,
      refrescarSocio,
      limpiarMensajeSesion: () => setMensajeSesion(null),
    }),
    [cargando, user, socio, instructor, mensajeSesion, login, logout, refrescarSocio],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>.');
  return ctx;
}
