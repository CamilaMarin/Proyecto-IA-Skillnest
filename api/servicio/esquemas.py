"""Contratos HTTP de RhythmMentor."""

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


class SesionGenerada(SolicitudGenerar):
    ejercicios: list[Ejercicio] = Field(min_length=1)
    respuesta: str = ""
    fuentes: dict[str, str] = Field(default_factory=dict)
    progreso_considerado: int = Field(default=0, ge=0, le=3)


class SolicitudGuardar(SesionGenerada):
    confirmacion_usuario: bool = False


class Feedback(ModeloAPI):
    completada: bool
    dificultad_percibida: int = Field(ge=1, le=5)
    comentario: str | None = Field(default=None, max_length=2000)


class HealthResponse(ModeloAPI):
    estado: str


class CampoError(ModeloAPI):
    campo: str
    problema: str


class ErrorResponse(ModeloAPI):
    codigo: str
    mensaje: str
    campos: list[CampoError] | None = None

