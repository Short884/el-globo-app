import type { Categoria, EstadoCupon, EstadoSocio, Num, Turno } from '../types';

export function toNum(v: Num | null | undefined): number {
  if (v === null || v === undefined || v === '') return 0;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** $ 131.500 — sin depender de Intl (no siempre disponible en Android/Hermes). */
export function formatMoney(valor: Num | null | undefined): string {
  const n = Math.round(toNum(valor) * 100) / 100;
  const negativo = n < 0;
  const [entero, decimales] = Math.abs(n).toFixed(2).split('.');
  const miles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const base = decimales === '00' ? miles : `${miles},${decimales}`;
  return `${negativo ? '-' : ''}$ ${base}`;
}

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

/** '2026-11' -> 'Noviembre 2026' */
export function formatPeriodo(periodo: string): string {
  const [y, m] = periodo.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) return periodo;
  return `${MESES[m - 1]} ${y}`;
}

const dos = (n: number) => String(n).padStart(2, '0');

/**
 * Las columnas `date` llegan como 'YYYY-MM-DD' (o con hora). Se leen como fecha
 * "de calendario" para que la zona horaria (UTC-3) no las corra un día.
 */
export function formatFecha(valor?: string | null): string {
  if (!valor) return '—';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(valor);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return '—';
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function anioDe(valor?: string | null): string {
  if (!valor) return '—';
  const m = /^(\d{4})/.exec(valor);
  return m ? m[1] : '—';
}

/** '18:00:00' -> '18:00' */
export function formatHora(valor?: string | null): string {
  if (!valor) return '';
  return valor.slice(0, 5);
}

export function formatHorario(ini?: string | null, fin?: string | null): string {
  const a = formatHora(ini);
  const b = formatHora(fin);
  if (a && b) return `${a} a ${b} hs`;
  if (a) return `${a} hs`;
  return 'Horario a confirmar';
}

export function labelTurno(t: Turno): string {
  return t === 'MATUTINO' ? 'Mañana' : t === 'VESPERTINO' ? 'Tarde' : 'Noche';
}

export function labelCategoria(c: Categoria): string {
  return c === 'CADETE' ? 'Cadete' : c === 'VITALICIO' ? 'Vitalicio' : 'Activo';
}

export function labelEstadoSocio(e: EstadoSocio): string {
  switch (e) {
    case 'PENDIENTE': return 'Solicitud en revisión';
    case 'ACTIVO': return 'Socio activo';
    case 'MOROSO': return 'Moroso';
    case 'SUSPENDIDO': return 'Suspendido';
    case 'BAJA': return 'Dado de baja';
  }
}

export function labelEstadoCupon(e: EstadoCupon): string {
  switch (e) {
    case 'PENDIENTE': return 'Pendiente';
    case 'PAGADO': return 'Pagado';
    case 'DEVUELTO': return 'Devuelto sin cobrar';
    case 'ANULADO': return 'Anulado';
  }
}

export function labelZona(zona: Num | null | undefined): string {
  const z = toNum(zona);
  return z === 0 ? 'Pago en el club' : `Zona ${z} · Cobro a domicilio`;
}

export function numeroComprobante(id: number): string {
  return `REC-${String(id).padStart(6, '0')}`;
}

export function nombreCompleto(p?: { nombre?: string; apellido?: string } | null): string {
  if (!p) return '';
  return `${p.nombre ?? ''} ${p.apellido ?? ''}`.trim();
}

export function iniciales(p?: { nombre?: string; apellido?: string } | null): string {
  if (!p) return 'G';
  return `${(p.nombre ?? '').charAt(0)}${(p.apellido ?? '').charAt(0)}`.toUpperCase() || 'G';
}

/** Escribe DD/MM/AAAA mientras se tipea. */
export function mascaraFecha(texto: string): string {
  const d = texto.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

/** 'DD/MM/AAAA' -> 'AAAA-MM-DD' (o null si no es una fecha real y pasada). */
export function fechaArToIso(texto: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim());
  if (!m) return null;
  const d = Number(m[1]);
  const mes = Number(m[2]);
  const y = Number(m[3]);
  if (y < 1900 || mes < 1 || mes > 12 || d < 1) return null;
  const fecha = new Date(y, mes - 1, d);
  if (fecha.getFullYear() !== y || fecha.getMonth() !== mes - 1 || fecha.getDate() !== d) return null;
  if (fecha.getTime() > Date.now()) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

export function edadDesdeIso(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  const hoy = new Date();
  let edad = hoy.getFullYear() - y;
  if (hoy.getMonth() + 1 < m || (hoy.getMonth() + 1 === m && hoy.getDate() < d)) edad--;
  return edad;
}

/** Fecha de hoy (hora local del dispositivo) como DD/MM/AAAA. */
export function hoy(): string {
  const d = new Date();
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Fecha de hoy (hora local) como AAAA-MM-DD, el formato que espera la API. */
export function hoyIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}
