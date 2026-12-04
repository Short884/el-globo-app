/**
 * Datos del club y valores de referencia.
 *
 * ⚠️ EDITAR: los datos de contacto son los mismos que usa la web (provisorios).
 * Reemplazalos acá cuando se confirme la ubicación real del local.
 */
export const CLUB = {
  nombre: 'Club Social y Deportivo "El Globo"',
  nombreCorto: 'El Globo',
  lema: 'Deporte, familia y comunidad',
  direccion: 'Av. San Martín 1420, Ciudad Deportiva',
  horarioAtencion: 'Lunes a viernes de 08:00 a 20:00',
  telefono: '(03482) 420-1928',
  telefonoLink: '+5434824201928',
  whatsapp: '+54 9 3482 60-1928',
  whatsappLink: '5493482601928',
  email: 'contacto@clubelglobo.com.ar',
};

/** Valores del enunciado, usados solo si el servidor no publica los precios. */
export const PRECIOS_REFERENCIA = {
  cuotaCadete: 35000,
  cuotaActivo: 50000,
  cuotaVitalicio: 0,
  cuotaGrupoFamiliar: 80000,
  costoCasillero: 2500,
};

export type Precios = typeof PRECIOS_REFERENCIA;

export const ZONAS_COBRO: { valor: number; titulo: string; detalle: string }[] = [
  { valor: 0, titulo: 'Pago en el club', detalle: 'Abonás tu cuota en la sede (Zona 0).' },
  { valor: 1, titulo: 'Zona 1', detalle: 'Cobro a domicilio una vez por mes.' },
  { valor: 2, titulo: 'Zona 2', detalle: 'Cobro a domicilio una vez por mes.' },
  { valor: 3, titulo: 'Zona 3', detalle: 'Cobro a domicilio una vez por mes.' },
];
