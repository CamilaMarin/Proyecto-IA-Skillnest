"""Aplicación HTTP de RhythmMentor."""

from fastapi import FastAPI, HTTPException, Query, status

from .errores import registrar
from .esquemas import (
    ErrorResponse,
    Feedback,
    HealthResponse,
    SesionGenerada,
    SolicitudGenerar,
    SolicitudGuardar,
)
from .servicios import servicios


app = FastAPI(
    title="RhythmMentor API",
    version="1.0.0",
    description="Generación de sesiones de práctica, guardado y seguimiento de progreso.",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)
registrar(app)

RESPUESTAS_HTTP = {
    404: {"model": ErrorResponse, "description": "El recurso solicitado no existe."},
    405: {"model": ErrorResponse, "description": "El método HTTP no está permitido."},
    422: {"model": ErrorResponse, "description": "La solicitud no cumple el esquema."},
    500: {"model": ErrorResponse, "description": "Error interno no esperado."},
}


@app.get(
    "/api/v1/health",
    response_model=HealthResponse,
    responses=RESPUESTAS_HTTP,
    tags=["estado"],
)
def health():
    return {"estado": "disponible"}


@app.post(
    "/api/v1/sessions/generate",
    response_model=SesionGenerada,
    responses={**RESPUESTAS_HTTP,
               502: {"model": ErrorResponse, "description": "Falló la generación."},
               503: {"model": ErrorResponse, "description": "Generación no configurada."}},
    tags=["sesiones"],
)
def generar_sesion(datos: SolicitudGenerar):
    try:
        return servicios.generacion().generar(datos.model_dump())
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail="El servicio de generación no está configurado.") from error
    except Exception as error:
        raise HTTPException(status_code=502, detail="No fue posible generar la sesión.") from error


@app.post(
    "/api/v1/sessions",
    status_code=status.HTTP_201_CREATED,
    responses={**RESPUESTAS_HTTP,
               400: {"model": ErrorResponse, "description": "Falta confirmación explícita."}},
    tags=["sesiones"],
)
def guardar_sesion(datos: SolicitudGuardar):
    if not datos.confirmacion_usuario:
        raise HTTPException(status_code=400, detail="Se requiere confirmación explícita para guardar.")
    try:
        sesion = servicios.sesiones.guardar_sesion(
            nivel=datos.nivel,
            objetivo=datos.objetivo,
            duracion_total_minutos=datos.duracion_total_minutos,
            tempo_inicial_bpm=datos.tempo_inicial_bpm,
            ejercicios=[ejercicio.model_dump() for ejercicio in datos.ejercicios],
        )
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    return sesion


@app.get("/api/v1/sessions", responses=RESPUESTAS_HTTP, tags=["sesiones"])
def listar_sesiones(limit: int = Query(default=20, ge=1, le=100)):
    servicios.preparar_db()
    return {"sesiones": servicios.sesiones.listar_sesiones()[:limit]}


@app.post(
    "/api/v1/sessions/{session_id}/feedback",
    status_code=status.HTTP_201_CREATED,
    responses=RESPUESTAS_HTTP,
    tags=["progreso"],
)
def registrar_feedback(session_id: str, datos: Feedback):
    try:
        servicios.preparar_db()
        return servicios.progreso.registrar(session_id, **datos.model_dump())
    except KeyError as error:
        raise HTTPException(status_code=404, detail="No existe la sesión indicada.") from error


@app.get("/api/v1/progress", responses=RESPUESTAS_HTTP, tags=["progreso"])
def progreso_reciente(limit: int = Query(default=3, ge=1, le=3)):
    servicios.preparar_db()
    return {"registros": servicios.progreso.recientes(limit)}

