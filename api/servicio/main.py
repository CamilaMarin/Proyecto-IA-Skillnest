"""Aplicación HTTP de RhythmMentor."""

from fastapi import Body, FastAPI, HTTPException, Path, Query, status

from .errores import registrar
from .esquemas import (
    ErrorResponse,
    Feedback,
    FeedbackRegistrado,
    HealthResponse,
    ListaSesionesResponse,
    ProgresoResponse,
    SesionGenerada,
    SesionGuardada,
    SolicitudGenerar,
    SolicitudGuardar,
)
from .servicios import ObjetivoBloqueadoError, servicios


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

EJEMPLO_SOLICITUD_GENERAR = {
    "nivel": "principiante",
    "objetivo": "calentamiento",
    "duracion_total_minutos": 8,
    "tempo_inicial_bpm": 60,
}
EJEMPLO_SOLICITUD_GUARDAR = {
    **EJEMPLO_SOLICITUD_GENERAR,
    "ejercicios": [{
        "nombre": "Pulso básico",
        "instrucciones": "Tocar negras en el hi-hat siguiendo el metrónomo.",
        "duracion_minutos": 8,
        "tempo_bpm": 60,
        "patron": None,
    }],
    "respuesta": "Sesión de práctica propuesta.",
    "fuentes": {},
    "progreso_considerado": 0,
    "limite_tempo_aplicado": False,
    "tempo_limite_bpm": None,
    "tempo_solicitado_bpm": 60,
    "autoevaluacion_limite": None,
    "confirmacion_usuario": True,
}
EJEMPLO_FEEDBACK = {
    "completada": True,
    "dificultad_percibida": 3,
    "comentario": "Pude mantener el pulso.",
}


@app.get(
    "/api/v1/health",
    response_model=HealthResponse,
    responses=RESPUESTAS_HTTP,
    tags=["estado"],
    summary="Consultar disponibilidad",
    description="Comprueba que el servicio HTTP está respondiendo. No requiere Gemini ni Chroma.",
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
    summary="Generar vista previa de una sesión",
    description="Usa RAG y hasta tres autoevaluaciones recientes. No guarda la sesión. Requiere clave Gemini e índice Chroma.",
)
def generar_sesion(datos: SolicitudGenerar = Body(
    openapi_examples={"calentamiento": {
        "summary": "Solicitud de calentamiento",
        "value": EJEMPLO_SOLICITUD_GENERAR,
    }}
)):
    try:
        return servicios.generacion().generar(datos.model_dump())
    except ObjetivoBloqueadoError as error:
        raise HTTPException(status_code=422, detail="El objetivo contiene instrucciones que no se pueden procesar.") from error
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail="El servicio de generación no está configurado.") from error
    except Exception as error:
        raise HTTPException(status_code=502, detail="No fue posible generar la sesión.") from error


@app.post(
    "/api/v1/sessions",
    status_code=status.HTTP_201_CREATED,
    response_model=SesionGuardada,
    responses={**RESPUESTAS_HTTP,
               400: {"model": ErrorResponse, "description": "Falta confirmación explícita."}},
    tags=["sesiones"],
    summary="Guardar una sesión confirmada",
    description="Persiste la sesión en SQLite únicamente si confirmacion_usuario es true. La confirmación no vence por tiempo.",
)
def guardar_sesion(datos: SolicitudGuardar = Body(
    openapi_examples={"sesion_confirmada": {
        "summary": "Guardar una sesión aprobada",
        "value": EJEMPLO_SOLICITUD_GUARDAR,
    }}
)):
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


@app.get(
    "/api/v1/sessions",
    response_model=ListaSesionesResponse,
    responses=RESPUESTAS_HTTP,
    tags=["sesiones"],
    summary="Listar sesiones guardadas",
    description="Devuelve las sesiones persistidas, de más reciente a más antigua.",
)
def listar_sesiones(limit: int = Query(default=20, ge=1, le=100, description="Máximo de sesiones devueltas (1–100).")):
    servicios.preparar_db()
    return {"sesiones": servicios.sesiones.listar_sesiones()[:limit]}


@app.post(
    "/api/v1/sessions/{session_id}/feedback",
    status_code=status.HTTP_201_CREATED,
    response_model=FeedbackRegistrado,
    responses=RESPUESTAS_HTTP,
    tags=["progreso"],
    summary="Registrar autoevaluación",
    description="Asocia completitud, dificultad y comentario opcional con una sesión guardada.",
)
def registrar_feedback(
    session_id: str = Path(description="Identificador devuelto al guardar la sesión."),
    datos: Feedback = Body(openapi_examples={"autoevaluacion": {
        "summary": "Autoevaluación posterior a la práctica",
        "value": EJEMPLO_FEEDBACK,
    }}),
):
    try:
        servicios.preparar_db()
        return servicios.progreso.registrar(session_id, **datos.model_dump())
    except KeyError as error:
        raise HTTPException(status_code=404, detail="No existe la sesión indicada.") from error


@app.get(
    "/api/v1/progress",
    response_model=ProgresoResponse,
    responses=RESPUESTAS_HTTP,
    tags=["progreso"],
    summary="Consultar progreso reciente",
    description="Devuelve registros de autoevaluación recientes, hasta un máximo de tres.",
)
def progreso_reciente(limit: int = Query(default=3, ge=1, le=3, description="Cantidad de registros (1–3).")):
    servicios.preparar_db()
    return {"registros": servicios.progreso.recientes(limit)}

