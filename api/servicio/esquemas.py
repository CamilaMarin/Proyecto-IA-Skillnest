"""Contratos HTTP de RhythmMentor."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ModeloAPI(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")


class PistaRitmica(ModeloAPI):
    instrumento: str = Field(min_length=1)
    pasos: list[int] = Field(max_length=16)

    @field_validator("pasos")
    @classmethod
    def validar_pasos(cls, value):
        if any(type(paso) is not int or paso < 0 or paso > 15 for paso in value):
            raise ValueError("Los pasos deben ser enteros entre 0 y 15.")
        return value


class PatronRitmico(ModeloAPI):
    compas: Literal["4/4"] = "4/4"
    subdivisiones_por_compas: Literal[16] = 16
    bpm: int = Field(gt=0, le=300)
    pistas: list[PistaRitmica] = Field(default_factory=list)


class Ejercicio(ModeloAPI):
    nombre: str = Field(min_length=1, max_length=160)
    instrucciones: str = Field(default="", max_length=3000)
    duracion_minutos: int = Field(gt=0)
    tempo_bpm: int | None = Field(default=None, gt=0, le=300)
    patron: PatronRitmico | None = None


class SolicitudGenerar(ModeloAPI):
    nivel: str = Field(min_length=1, max_length=80)
    objetivo: str = Field(min_length=3, max_length=500)
    duracion_total_minutos: int = Field(gt=0, le=240)
    tempo_inicial_bpm: int | None = Field(default=None, gt=0, le=300)


class AutoevaluacionLimite(ModeloAPI):
    """Datos de la autoevaluación que activó el límite de tempo."""

    dificultad_percibida: int = Field(ge=1, le=5)
    tempo_bpm: int = Field(gt=0, le=300)


class SesionGenerada(SolicitudGenerar):
    ejercicios: list[Ejercicio] = Field(min_length=1)
    respuesta: str = ""
    fuentes: dict[str, str] = Field(default_factory=dict)
    progreso_considerado: int = Field(default=0, ge=0, le=3)
    # Indica si la regla de adaptación por progreso limitó el tempo de esta
    # propuesta; tempo_limite_bpm es el BPM máximo usado para limitarla,
    # tempo_solicitado_bpm es el BPM pedido en la solicitud y
    # autoevaluacion_limite describe la autoevaluación que activó la regla.
    limite_tempo_aplicado: bool = Field(default=False)
    # True solo si la regla bajó el BPM inicial, de un ejercicio o de un patrón.
    tempo_reducido_por_limite: bool = Field(default=False)
    tempo_limite_bpm: int | None = Field(default=None, gt=0, le=300)
    tempo_solicitado_bpm: int | None = Field(default=None, gt=0, le=300)
    autoevaluacion_limite: AutoevaluacionLimite | None = None

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid",
        json_schema_extra={"examples": [{
            "nivel": "principiante",
            "objetivo": "calentamiento",
            "duracion_total_minutos": 8,
            "tempo_inicial_bpm": 60,
            "ejercicios": [{
                "nombre": "Calentamiento de muñecas y pies",
                "instrucciones": "Realiza movimientos suaves de estiramiento y toca golpes simples sobre la tarola manteniendo el pulso a 60 bpm.",
                "duracion_minutos": 4,
                "tempo_bpm": 60,
                "patron": {
                    "compas": "4/4",
                    "subdivisiones_por_compas": 16,
                    "bpm": 60,
                    "pistas": [{"instrumento": "hi_hat", "pasos": [0, 4, 8, 12]}],
                },
            }, {
                "nombre": "Independencia básica y respiración",
                "instrucciones": "Mantén el pulso constante integrando notas fantasma suaves y prestando atención a la postura.",
                "duracion_minutos": 4,
                "tempo_bpm": 60,
                "patron": {
                    "compas": "4/4",
                    "subdivisiones_por_compas": 16,
                    "bpm": 60,
                    "pistas": [
                        {"instrumento": "kick", "pasos": [0, 8]},
                        {"instrumento": "snare", "pasos": [4, 12]},
                    ],
                },
            }],
            "respuesta": "La evidencia disponible en las fuentes de RhythmMentor es insuficiente para responder sobre rutinas de calentamiento [1].",
            "fuentes": {"1": "Catálogo propio de RhythmMentor: Escucha y autorrevisión de un fragmento"},
            "progreso_considerado": 2,
            "limite_tempo_aplicado": False,
            "tempo_reducido_por_limite": False,
            "tempo_limite_bpm": None,
            "tempo_solicitado_bpm": 60,
            "autoevaluacion_limite": None,
        }]},
    )


class SolicitudGuardar(SesionGenerada):
    confirmacion_usuario: bool = False


class Feedback(ModeloAPI):
    completada: bool
    dificultad_percibida: int = Field(ge=1, le=5)
    comentario: str | None = Field(default=None, max_length=2000)


class HealthResponse(ModeloAPI):
    estado: str

    model_config = ConfigDict(extra="forbid", json_schema_extra={"examples": [{"estado": "disponible"}]})


class ResultadoSesion(ModeloAPI):
    id: str
    session_id: str
    creado_en: datetime
    completada: bool
    dificultad_percibida: int = Field(ge=1, le=5)
    comentario: str | None = None


class SesionGuardada(ModeloAPI):
    id: str
    creado_en: datetime
    actualizado_en: datetime
    nivel: str
    objetivo: str
    duracion_total_minutos: int
    tempo_inicial_bpm: int | None
    ejercicios: list[Ejercicio]
    resultados: list[ResultadoSesion] = Field(default_factory=list)

    model_config = ConfigDict(extra="forbid", json_schema_extra={"examples": [{
        "id": "c1a4a9b0-7d6f-4ef1-9f40-2cc6a70f2e12",
        "creado_en": "2026-12-02T12:00:00+00:00",
        "actualizado_en": "2026-12-02T12:00:00+00:00",
        "nivel": "principiante",
        "objetivo": "calentamiento",
        "duracion_total_minutos": 8,
        "tempo_inicial_bpm": 60,
        "ejercicios": [{
            "nombre": "Pulso básico",
            "instrucciones": "Tocar negras en el hi-hat siguiendo el metrónomo.",
            "duracion_minutos": 8,
            "tempo_bpm": 60,
            "patron": None,
        }],
    }]})


class ListaSesionesResponse(ModeloAPI):
    sesiones: list[SesionGuardada]

    model_config = ConfigDict(extra="forbid", json_schema_extra={"examples": [{"sesiones": [{
        "id": "c1a4a9b0-7d6f-4ef1-9f40-2cc6a70f2e12",
        "creado_en": "2026-12-02T12:00:00+00:00",
        "actualizado_en": "2026-12-02T12:00:00+00:00",
        "nivel": "principiante",
        "objetivo": "calentamiento",
        "duracion_total_minutos": 8,
        "tempo_inicial_bpm": 60,
        "ejercicios": [{
            "nombre": "Pulso básico",
            "instrucciones": "Tocar negras en el hi-hat siguiendo el metrónomo.",
            "duracion_minutos": 8,
            "tempo_bpm": 60,
            "patron": None,
        }],
    }]}]})


class FeedbackRegistrado(Feedback):
    id: str
    session_id: str
    creado_en: datetime

    model_config = ConfigDict(extra="forbid", json_schema_extra={"examples": [{
        "id": "baf3d247-f218-4530-905f-3d0c54a8fca5",
        "session_id": "c1a4a9b0-7d6f-4ef1-9f40-2cc6a70f2e12",
        "creado_en": "2026-12-02T12:10:00+00:00",
        "completada": True,
        "dificultad_percibida": 3,
        "comentario": "Pude mantener el pulso.",
    }]})


class RegistroProgreso(FeedbackRegistrado):
    nivel: str
    objetivo: str
    tempo_inicial_bpm: int | None
    duracion_total_minutos: int

    model_config = ConfigDict(extra="forbid", json_schema_extra={"examples": [{
        "id": "baf3d247-f218-4530-905f-3d0c54a8fca5",
        "session_id": "c1a4a9b0-7d6f-4ef1-9f40-2cc6a70f2e12",
        "creado_en": "2026-12-02T12:10:00+00:00",
        "completada": True,
        "dificultad_percibida": 3,
        "comentario": "Pude mantener el pulso.",
        "nivel": "principiante",
        "objetivo": "calentamiento",
        "tempo_inicial_bpm": 60,
        "duracion_total_minutos": 8,
    }]})


class ProgresoResponse(ModeloAPI):
    registros: list[RegistroProgreso]

    model_config = ConfigDict(extra="forbid", json_schema_extra={"examples": [{"registros": [{
        "id": "baf3d247-f218-4530-905f-3d0c54a8fca5",
        "session_id": "c1a4a9b0-7d6f-4ef1-9f40-2cc6a70f2e12",
        "creado_en": "2026-12-02T12:10:00+00:00",
        "completada": True,
        "dificultad_percibida": 3,
        "comentario": "Pude mantener el pulso.",
        "nivel": "principiante",
        "objetivo": "calentamiento",
        "tempo_inicial_bpm": 60,
        "duracion_total_minutos": 8,
    }]}]})


class CampoError(ModeloAPI):
    campo: str
    problema: str


class ErrorResponse(ModeloAPI):
    codigo: str
    mensaje: str
    campos: list[CampoError] | None = None

    model_config = ConfigDict(extra="forbid", json_schema_extra={"examples": [{
        "codigo": "entrada_invalida",
        "mensaje": "La peticion no cumple el formato esperado.",
        "campos": [{
            "campo": "duracion_total_minutos",
            "problema": "Input should be greater than 0",
        }],
    }]})

    model_config = ConfigDict(extra="forbid", json_schema_extra={"examples": [{
        "codigo": "entrada_invalida",
        "mensaje": "La peticion no cumple el formato esperado.",
        "campos": [{"campo": "duracion_total_minutos", "problema": "Input should be greater than 0"}],
    }]})

