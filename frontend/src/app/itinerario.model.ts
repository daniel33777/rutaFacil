export interface Actividad {
  momento: string;
  titulo: string;
  descripcion: string;
  coste_estimado: number;
}

export interface Dia {
  dia: number;
  actividades: Actividad[];
  subtotal: number;
}

export interface Itinerario {
  destino: string;
  dias: Dia[];
  total_estimado: number;
  aviso: string;
  consejo: string;
}

export interface DatosViaje {
  destino: string;
  dias: number;
  presupuesto: number;
  intereses: string[];
}