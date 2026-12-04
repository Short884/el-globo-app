import { api } from './client';
import type {
  ActualizarContacto,
  Actividad,
  AsistenciaItem,
  Cupon,
  LoginResponse,
  MeResponse,
  SolicitudAsociacion,
  Socio,
} from '../types';
import type { Precios } from '../config/club';

export const authApi = {
  login: async (email: string, password: string) =>
    (await api.post<LoginResponse>('/auth/login', { email, password })).data,
  me: async () => (await api.get<MeResponse>('/auth/me')).data,
  cambiarPassword: async (passwordActual: string, passwordNueva: string) =>
    (await api.patch<{ message: string }>('/auth/change-password', { passwordActual, passwordNueva })).data,
};

export const sociosApi = {
  me: async () => (await api.get<Socio>('/socios/me')).data,
  solicitarAlta: async (payload: SolicitudAsociacion) => (await api.post<Socio>('/socios', payload)).data,
  actualizarContacto: async (id: number, payload: ActualizarContacto) =>
    (await api.patch<Socio>(`/socios/${id}`, payload)).data,
  darDeBaja: async (id: number) => (await api.delete<{ message: string }>(`/socios/${id}`)).data,
};

export const actividadesApi = {
  listar: async () => (await api.get<Actividad[]>('/actividades')).data,
  /** Para instructores: solo sus actividades, con los inscriptos. */
  misClases: async () => (await api.get<Actividad[]>('/actividades/asistencia')).data,
};

export const inscripcionesApi = {
  inscribir: async (socioId: number, actividadId: number) =>
    (await api.post('/inscripciones', { socioId, actividadId })).data,
  darDeBaja: async (socioId: number, actividadId: number) =>
    (await api.delete<{ message: string }>(`/inscripciones/socio/${socioId}/actividad/${actividadId}`)).data,
  guardarAsistencias: async (actividadId: number, asistencias: AsistenciaItem[]) =>
    (
      await api.put<{ message: string; actualizados: number }>(
        `/inscripciones/actividad/${actividadId}/asistencias`,
        { asistencias },
      )
    ).data,
};

export const cuponesApi = {
  listar: async () => (await api.get<Cupon[]>('/cupones')).data,
};

export const configApi = {
  /** Endpoint público opcional: si el backend no lo tiene, la app usa los valores de referencia. */
  precios: async () => (await api.get<Partial<Record<keyof Precios, number | string>>>('/configuracion/publica')).data,
};
