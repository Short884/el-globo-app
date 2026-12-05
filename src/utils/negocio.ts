import type { Actividad, Cupon, EstadoSocio, Socio } from '../types';
import { toNum } from './format';

/** Solo un socio ACTIVO puede inscribirse (el backend además rechaza suspendidos y bajas). */
export function puedeInscribirse(estado?: EstadoSocio | null): boolean {
  return estado === 'ACTIVO';
}

/** Para alquilar un casillero el socio tiene que estar activo (no pendiente, suspendido ni de baja). */
export function puedeAlquilarCasillero(estado?: EstadoSocio | null): boolean {
  return estado === 'ACTIVO';
}

export function periodoSiguiente(periodo: string): string {
  const [y, m] = periodo.split('-').map(Number);
  const mes = m === 12 ? 1 : m + 1;
  const anio = m === 12 ? y + 1 : y;
  return `${anio}-${String(mes).padStart(2, '0')}`;
}

/**
 * Un cupón impago queda "superado" cuando el sistema lo reemite con recargo el mes
 * siguiente: la deuda pasa a ser el cupón nuevo, no los dos (si no, se contaría doble).
 */
export function cuponSuperado(cupon: Cupon, todos: Cupon[]): boolean {
  if (cupon.esReemision) return false;
  if (cupon.estado !== 'PENDIENTE' && cupon.estado !== 'DEVUELTO') return false;
  const siguiente = periodoSiguiente(cupon.periodo);
  return todos.some(
    (o) =>
      o.id !== cupon.id &&
      o.esReemision &&
      o.periodo === siguiente &&
      (o.socio?.id === undefined || cupon.socio?.id === undefined || o.socio.id === cupon.socio.id),
  );
}

export function calcularDeuda(cupones: Cupon[]): { total: number; cantidad: number; cupones: Cupon[] } {
  const impagos = cupones.filter(
    (c) => (c.estado === 'PENDIENTE' || c.estado === 'DEVUELTO') && !cuponSuperado(c, cupones),
  );
  return {
    total: impagos.reduce((acc, c) => acc + toNum(c.montoTotal), 0),
    cantidad: impagos.length,
    cupones: impagos,
  };
}

export function subtotalCupon(c: Cupon): number {
  return toNum(c.montoCuotaSocial) + toNum(c.montoActividades) + toNum(c.montoCasillero);
}

/** El total ya incluye el recargo: se obtiene por diferencia con la suma de los conceptos. */
export function montoRecargo(c: Cupon): number {
  if (toNum(c.recargoPorcentaje) <= 0) return 0;
  return Math.max(0, Math.round((toNum(c.montoTotal) - subtotalCupon(c)) * 100) / 100);
}

export function cupoDe(a: Actividad): { ocupado: number; libres: number | null; completo: boolean; texto: string } {
  const ocupado =
    a.cupoOcupado ??
    a.inscriptosCount ??
    a.inscripciones?.filter((i) => i.activa !== false).length ??
    0;
  if (!a.cupoMaximo) {
    return { ocupado, libres: null, completo: false, texto: 'Sin límite de cupo' };
  }
  const libres = Math.max(0, a.cupoMaximo - ocupado);
  return {
    ocupado,
    libres,
    completo: libres === 0,
    texto:
      libres === 0
        ? 'Cupo completo'
        : `${libres} ${libres === 1 ? 'lugar disponible' : 'lugares disponibles'}`,
  };
}

export function estaInscripto(socio: Socio | null, actividadId: number): boolean {
  return !!socio?.inscripciones?.some((i) => i.activa !== false && i.actividad?.id === actividadId);
}

export function titularDelGrupo(socio: Socio | null): string | null {
  const t = socio?.grupoFamiliar?.integrantes?.find((i) => i.rolGrupoFamiliar === 'TITULAR');
  return t ? `${t.nombre} ${t.apellido}`.trim() : null;
}
