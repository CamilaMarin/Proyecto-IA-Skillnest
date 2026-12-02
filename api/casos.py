"""Casos HTTP compartidos por TestClient y el cliente externo."""

SESION_CONFIRMADA = {
    "nivel": "principiante",
    "objetivo": "coordinar bombo y caja",
    "duracion_total_minutos": 5,
    "tempo_inicial_bpm": 60,
    "ejercicios": [
        {
            "nombre": "Pulso básico",
            "instrucciones": "Tocar a tempo constante.",
            "duracion_minutos": 5,
            "tempo_bpm": 60,
            "patron": None,
        }
    ],
    "respuesta": "Vista previa de prueba.",
    "fuentes": {},
    "progreso_considerado": 0,
    "confirmacion_usuario": True,
}

SESION_PARA_FEEDBACK = {key: value for key, value in SESION_CONFIRMADA.items() if key != "confirmacion_usuario"}
SESION_PARA_FEEDBACK["confirmacion_usuario"] = True

CASOS = [
    {
        "id": "V-01", "descripcion": "CA-09: estado disponible",
        "metodo": "GET", "ruta": "/api/v1/health", "estado": 200,
        "contiene": '"estado":"disponible"',
    },
    {
        "id": "V-02", "descripcion": "CA-01: genera sesión estructurada con RAG y progreso",
        "metodo": "POST", "ruta": "/api/v1/sessions/generate",
        "json": {
            "nivel": "principiante", "objetivo": "coordinar bombo y caja",
            "duracion_total_minutos": 8, "tempo_inicial_bpm": 60,
        },
        "estado": 200, "contiene": '"ejercicios"',
    },
    {
        "id": "V-03", "descripcion": "CA-10: guarda una sesión confirmada",
        "metodo": "POST", "ruta": "/api/v1/sessions", "json": SESION_CONFIRMADA,
        "estado": 201, "contiene": '"id"',
    },
    {
        "id": "V-04", "descripcion": "CA-09: lista sesiones recientes",
        "metodo": "GET", "ruta": "/api/v1/sessions?limit=5", "estado": 200,
        "contiene": '"sesiones"',
    },
    {
        "id": "V-05", "descripcion": "CA-07: registra feedback en una sesión existente",
        "preparar": {"metodo": "POST", "ruta": "/api/v1/sessions", "json": SESION_PARA_FEEDBACK},
        "metodo": "POST", "ruta": "/api/v1/sessions/{session_id}/feedback",
        "json": {"completada": True, "dificultad_percibida": 3, "comentario": "Caso de prueba."},
        "estado": 201, "contiene": '"dificultad_percibida":3',
    },
    {
        "id": "V-06", "descripcion": "CA-09: devuelve la lista de progreso con el esquema esperado",
        "metodo": "GET", "ruta": "/api/v1/progress?limit=3", "estado": 200,
        "contiene": '"registros"',
    },
    {
        "id": "V-07", "descripcion": "CA-04: solicitud fuera del corpus devuelve abstención y fuentes vacías",
        "metodo": "POST", "ruta": "/api/v1/sessions/generate",
        "json": {
            "nivel": "principiante", "objetivo": "cotización bursátil y precio de acciones",
            "duracion_total_minutos": 8, "tempo_inicial_bpm": 60,
        },
        "estado": 200, "contiene": '"fuentes":{}',
    },
    {
        "id": "I-01", "descripcion": "CA-16: faltan campos requeridos para generar",
        "metodo": "POST", "ruta": "/api/v1/sessions/generate", "json": {},
        "estado": 422, "contiene": '"codigo":"entrada_invalida"',
    },
    {
        "id": "I-02", "descripcion": "CA-16: duración total no positiva",
        "metodo": "POST", "ruta": "/api/v1/sessions/generate",
        "json": {"nivel": "principiante", "objetivo": "coordinación", "duracion_total_minutos": 0},
        "estado": 422, "contiene": '"codigo":"entrada_invalida"',
    },
    {
        "id": "I-03", "descripcion": "CA-16: BPM fuera de rango permitido",
        "metodo": "POST", "ruta": "/api/v1/sessions/generate",
        "json": {"nivel": "principiante", "objetivo": "coordinación", "duracion_total_minutos": 8, "tempo_inicial_bpm": 0},
        "estado": 422, "contiene": '"codigo":"entrada_invalida"',
    },
    {
        "id": "I-04", "descripcion": "CA-16: un paso rítmico debe estar entre 0 y 15",
        "metodo": "POST", "ruta": "/api/v1/sessions", "json": {
            **SESION_CONFIRMADA,
            "ejercicios": [{
                **SESION_CONFIRMADA["ejercicios"][0],
                "patron": {"compas": "4/4", "subdivisiones_por_compas": 16, "bpm": 60,
                           "pistas": [{"instrumento": "kick", "pasos": [16]}]},
            }],
        },
        "estado": 422, "contiene": '"codigo":"entrada_invalida"',
    },
    {
        "id": "I-05", "descripcion": "CA-11: rechaza el guardado sin confirmación explícita",
        "metodo": "POST", "ruta": "/api/v1/sessions", "json": {**SESION_CONFIRMADA, "confirmacion_usuario": False},
        "estado": 400, "contiene": '"codigo":"http_400"',
    },
    {
        "id": "I-06", "descripcion": "CA-16: feedback con dificultad fuera de 1 a 5",
        "metodo": "POST", "ruta": "/api/v1/sessions/no-existe/feedback",
        "json": {"completada": True, "dificultad_percibida": 6},
        "estado": 422, "contiene": '"codigo":"entrada_invalida"',
    },
    {
        "id": "I-07", "descripcion": "CA-07: la sesión indicada para feedback no existe",
        "metodo": "POST", "ruta": "/api/v1/sessions/no-existe/feedback",
        "json": {"completada": True, "dificultad_percibida": 3},
        "estado": 404, "contiene": '"codigo":"no_encontrado"',
    },
    {
        "id": "I-08", "descripcion": "CA-16: método no permitido para generación",
        "metodo": "GET", "ruta": "/api/v1/sessions/generate",
        "estado": 405, "contiene": '"codigo":"metodo_no_permitido"',
    },
    {
        "id": "I-09", "descripcion": "CA-16: ruta inexistente",
        "metodo": "GET", "ruta": "/api/v1/ruta-inexistente",
        "estado": 404, "contiene": '"codigo":"no_encontrado"',
    },
    {
        "id": "I-10", "descripcion": "CA-16: cuerpo JSON mal formado",
        "metodo": "POST", "ruta": "/api/v1/sessions/generate",
        "contenido": '{"nivel":', "estado": 422,
        "contiene": '"codigo":"entrada_invalida"',
    },
]


def _enviar(cliente, metodo, ruta, caso):
    if "contenido" in caso:
        return cliente.request(
            metodo, ruta, content=caso["contenido"],
            headers={"Content-Type": "application/json"},
        )
    return cliente.request(metodo, ruta, json=caso.get("json"))


def ejecutar_caso(cliente, caso):
    """Ejecuta preparación opcional y luego el caso con un cliente HTTP compatible."""
    ruta = caso["ruta"]
    if caso.get("preparar"):
        preparacion = caso["preparar"]
        respuesta_previa = cliente.request(
            preparacion["metodo"], preparacion["ruta"], json=preparacion.get("json")
        )
        if respuesta_previa.status_code != 201:
            return False, respuesta_previa.status_code, f"Falló la preparación: {respuesta_previa.text}"
        ruta = ruta.format(session_id=respuesta_previa.json()["id"])

    respuesta = _enviar(cliente, caso["metodo"], ruta, caso)
    ok = respuesta.status_code == caso["estado"] and caso["contiene"] in respuesta.text
    return ok, respuesta.status_code, respuesta.text
