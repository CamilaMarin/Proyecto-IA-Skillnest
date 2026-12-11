// Traducción fiel de api/servicio/esquemas.py

export interface PistaRitmica {
  instrumento: string;
  pasos: number[]; // 0–15, max 16 items
}

export interface PatronRitmico {
  compas: '4/4';
  subdivisiones_por_compas: 16;
  bpm: number; // 1–300
  pistas: PistaRitmica[];
}

export interface Ejercicio {
  nombre: string;
  instrucciones: string;
  duracion_minutos: number;
  tempo_bpm: number | null;
  patron: PatronRitmico | null;
}

export interface SolicitudGenerar {
  nivel: string;
  objetivo: string;
  duracion_total_minutos: number;
  tempo_inicial_bpm?: number | null;
}

export interface SesionGenerada {
  nivel: string;
  objetivo: string;
  duracion_total_minutos: number;
  tempo_inicial_bpm: number | null;
  ejercicios: Ejercicio[];
  respuesta: string;
  fuentes: Record<string, string>; // dict[str, str]
  progreso_considerado: number; // 0–3
  // Adaptación por progreso: el backend la informa explícitamente; el
  // frontend no debe deducirla comparando BPM.
  limite_tempo_aplicado: boolean;
  tempo_reducido_por_limite: boolean;
  tempo_limite_bpm: number | null; // BPM máximo usado para limitar
  tempo_solicitado_bpm: number | null; // BPM pedido en la solicitud
  autoevaluacion_limite: {
    dificultad_percibida: number; // 1–5
    tempo_bpm: number; // tempo de la sesión autoevaluada
  } | null;
}

export interface SolicitudGuardar extends SesionGenerada {
  confirmacion_usuario: boolean;
}

export interface Feedback {
  completada: boolean;
  dificultad_percibida: number; // 1–5
  comentario: string | null;
}

export interface SesionGuardada {
  id: string;
  creado_en: string; // ISO datetime
  actualizado_en: string;
  nivel: string;
  objetivo: string;
  duracion_total_minutos: number;
  tempo_inicial_bpm: number | null;
  ejercicios: Ejercicio[];
  resultados: ResultadoSesion[];
}

export interface ResultadoSesion {
  id: string;
  session_id: string;
  creado_en: string;
  completada: boolean;
  dificultad_percibida: number;
  comentario: string | null;
}

export interface ListaSesionesResponse {
  sesiones: SesionGuardada[];
}

export interface FeedbackRegistrado extends Feedback {
  id: string;
  session_id: string;
  creado_en: string;
}

export interface RegistroProgreso extends FeedbackRegistrado {
  nivel: string;
  objetivo: string;
  tempo_inicial_bpm: number | null;
  duracion_total_minutos: number;
}

export interface ProgresoResponse {
  registros: RegistroProgreso[];
}

export interface HealthResponse {
  estado: string;
}

export interface CampoError {
  campo: string;
  problema: string;
}

export interface ErrorResponse {
  codigo: string;
  mensaje: string;
  campos: CampoError[] | null;
}
