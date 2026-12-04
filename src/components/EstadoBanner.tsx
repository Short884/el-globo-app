import React from 'react';
import { Banner } from './ui';
import type { EstadoSocio } from '../types';

/** Aviso según el estado del socio (reglas de morosidad y suspensión). */
export function EstadoBanner({ estado }: { estado: EstadoSocio }) {
  switch (estado) {
    case 'PENDIENTE':
      return (
        <Banner
          tipo="info"
          titulo="Solicitud en revisión"
          texto="El club todavía está revisando tu solicitud de alta. Cuando se apruebe vas a poder inscribirte en actividades."
        />
      );
    case 'MOROSO':
    case 'SUSPENDIDO':
      return (
        <Banner
          tipo="error"
          titulo="Cuenta suspendida por falta de pago"
          texto="Mientras exista deuda no podés inscribirte en actividades ni usar los servicios del club. Regularizá tu situación con el cobrador de tu zona o en la sede."
        />
      );
    case 'BAJA':
      return (
        <Banner
          tipo="advertencia"
          titulo="Socio dado de baja"
          texto="Tu membresía figura como dada de baja. Si fue un error, comunicate con el club."
        />
      );
    default:
      return null;
  }
}
