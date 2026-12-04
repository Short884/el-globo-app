import type { Actividad, Cupon } from '../types';

export type GuestStackParams = {
  Tabs: undefined;
  Contacto: undefined;
};

export type SocioStackParams = {
  Tabs: undefined;
  CuponDetalle: { cupon: Cupon; superado: boolean };
  Contacto: undefined;
};

export type InstructorStackParams = {
  Tabs: undefined;
  Asistencia: { actividad: Actividad };
  Contacto: undefined;
};
