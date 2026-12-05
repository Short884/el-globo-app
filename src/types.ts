export type Role = 'ADMIN' | 'COBRADOR' | 'INSTRUCTOR' | 'SOCIO' | 'PUBLICO';
export type EstadoSocio = 'PENDIENTE' | 'ACTIVO' | 'MOROSO' | 'SUSPENDIDO' | 'BAJA';
export type Categoria = 'CADETE' | 'ACTIVO' | 'VITALICIO';
export type Turno = 'MATUTINO' | 'VESPERTINO' | 'NOCTURNO';
export type EstadoCupon = 'PENDIENTE' | 'PAGADO' | 'DEVUELTO' | 'ANULADO';
export type RolGrupo = 'TITULAR' | 'CONYUGE' | 'HIJO';

/** MySQL devuelve los decimales como texto ("12000.00"): siempre se normalizan con toNum(). */
export type Num = number | string;

export interface SessionUser {
  userId: number;
  email: string;
  role: Role;
  socioId?: number | null;
  instructorId?: number | null;
  cobradorId?: number | null;
}

export interface LoginResponse {
  accessToken: string;
  user: SessionUser;
}

export interface PersonaResumen {
  id: number;
  nombre: string;
  apellido: string;
}

export interface SocioEnInscripcion extends PersonaResumen {
  estado?: EstadoSocio;
}

export interface Actividad {
  id: number;
  nombre: string;
  descripcion?: string | null;
  arancel: Num;
  turno: Turno;
  diasSemana?: string | null;
  horaInicio?: string | null;
  horaFin?: string | null;
  cupoMaximo?: number | null;
  cupoOcupado?: number;
  inscriptosCount?: number;
  activa?: boolean;
  instructor?: PersonaResumen | null;
  inscripciones?: Inscripcion[];
}

export interface Inscripcion {
  id: number;
  activa?: boolean;
  asistencia?: number;
  fechaInscripcion?: string;
  actividad?: Actividad;
  socio?: SocioEnInscripcion;
}

export interface Casillero {
  id: number;
  numero: number;
  costoMensual: Num;
  fechaAlquiler?: string | null;
}

export interface IntegranteGrupo extends PersonaResumen {
  rolGrupoFamiliar?: RolGrupo | null;
  categoria?: Categoria;
}

export interface GrupoFamiliar {
  id: number;
  cuotaGrupal: Num;
  integrantes?: IntegranteGrupo[];
}

export interface Cobrador extends PersonaResumen {
  zona?: Num;
}

export interface Cupon {
  id: number;
  periodo: string;
  zona: Num;
  montoCuotaSocial: Num;
  montoActividades: Num;
  montoCasillero: Num;
  recargoPorcentaje: Num;
  montoTotal: Num;
  estado: EstadoCupon;
  esReemision: boolean;
  detalle?: string | null;
  fechaPago?: string | null;
  fechaEmision?: string;
  socio?: { id: number };
  cobrador?: Cobrador | null;
  grupoFamiliar?: { id: number } | null;
}

export interface Socio {
  id: number;
  nombre: string;
  apellido: string;
  dni: string;
  fechaNacimiento: string;
  fechaAlta: string;
  direccion?: string | null;
  localidad?: string | null;
  telefono?: string | null;
  email: string;
  categoria: Categoria;
  zonaCobro: Num;
  estado: EstadoSocio;
  mesesImpagosConsecutivos?: number;
  rolGrupoFamiliar?: RolGrupo | null;
  grupoFamiliar?: GrupoFamiliar | null;
  casillero?: Casillero | null;
  inscripciones?: Inscripcion[];
}

export interface PerfilInstructor extends PersonaResumen {
  email?: string;
  telefono?: string | null;
}

export interface MeResponse {
  id: number;
  email: string;
  role: Role;
  instructor?: PerfilInstructor | null;
}

export interface SolicitudAsociacion {
  nombre: string;
  apellido: string;
  dni: string;
  fechaNacimiento: string;
  email: string;
  zonaCobro: number;
  telefono?: string;
  direccion?: string;
  localidad?: string;
}

export interface ActualizarContacto {
  telefono?: string;
  direccion?: string;
  localidad?: string;
}

export interface AsistenciaItem {
  inscripcionId: number;
  asistencia: 0 | 1;
}

/** Vista mínima de un casillero para el socio: nunca incluye los datos de quien lo ocupa. */
export interface CasilleroDisponible {
  id: number;
  numero: number;
  costoMensual: number;
  ocupado: boolean;
  esMio: boolean;
}
