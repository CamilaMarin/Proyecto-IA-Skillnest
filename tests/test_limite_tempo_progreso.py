"""Regresión del límite de tempo por progreso: flags explícitos en la respuesta.

La regla de activación no cambia: solo aplica con una autoevaluación reciente
del mismo objetivo, dificultad 4 o 5 y tempo registrado. Estas pruebas comprueban
que la respuesta de generación informa si se aplicó y con qué BPM máximo.
"""
import copy
from types import SimpleNamespace

from api.servicio.servicios import ServicioGeneracion


RESPUESTA_MODELO = {
    "ejercicios": [
        {
            "nombre": "Pulso",
            "instrucciones": "Toca negras.",
            "duracion_minutos": 5,
            "tempo_bpm": 300,
            "patron": {
                "compas": "4/4",
                "subdivisiones_por_compas": 16,
                "bpm": 300,
                "pistas": [{"instrumento": "hi_hat", "pasos": [0, 2, 4, 6, 8, 10, 12, 14]}],
            },
        },
        {
            "nombre": "Coordinación",
            "instrucciones": "Añade caja y bombo.",
            "duracion_minutos": 5,
            "tempo_bpm": None,
            "patron": None,
        },
    ],
    "respuesta": "Practica el pulso.",
    "tempo_inicial_bpm": 300,
    "limite_tempo_aplicado": False,
    "tempo_limite_bpm": None,
}


class ModeloFalso:
    def with_structured_output(self, _schema):
        return self

    def invoke(self, _mensajes):
        return SimpleNamespace(model_dump=lambda: copy.deepcopy(RESPUESTA_MODELO))


class RAGFalso:
    def consultar(self, _consulta, k):
        assert k == 3
        return {"estado": "abstencion", "respuesta": "Sin fuentes.", "fuentes": {}, "eventos": []}


def _historial(*registros):
    return [
        {
            "objetivo": registro.get("objetivo", "coordinar bombo y caja"),
            "completada": registro.get("completada", True),
            "dificultad_percibida": registro.get("dificultad_percibida", 3),
            "tempo_inicial_bpm": registro.get("tempo_inicial_bpm", 80),
        }
        for registro in registros
    ]


def _servicio(registros):
    class ProgresoFalso:
        def recientes(self, _limite):
            return list(registros)

    return ServicioGeneracion(RAGFalso(), ModeloFalso(), ProgresoFalso())


def _solicitud(tempo=300):
    return {
        "nivel": "principiante",
        "objetivo": "coordinar bombo y caja",
        "duracion_total_minutos": 10,
        "tempo_inicial_bpm": tempo,
    }


def test_limite_aplicado_marca_flags_y_ajusta_tempos():
    servicio = _servicio(_historial({"dificultad_percibida": 5, "tempo_inicial_bpm": 80}))

    resultado = servicio.generar(_solicitud(tempo=300))

    assert resultado["limite_tempo_aplicado"] is True
    assert resultado["tempo_limite_bpm"] == 80
    assert resultado["tempo_solicitado_bpm"] == 300
    assert resultado["autoevaluacion_limite"] == {"dificultad_percibida": 5, "tempo_bpm": 80}
    assert resultado["tempo_inicial_bpm"] == 80
    assert resultado["ejercicios"][0]["tempo_bpm"] == 80
    assert resultado["ejercicios"][0]["patron"]["bpm"] == 80
    assert resultado["ejercicios"][1]["tempo_bpm"] is None
    assert resultado["ejercicios"][1]["patron"] is None


def test_limite_aplicado_usa_el_tempo_registrado_cuando_no_se_solicito_uno():
    servicio = _servicio(_historial({"dificultad_percibida": 4, "tempo_inicial_bpm": 90}))

    resultado = servicio.generar(_solicitud(tempo=None))

    assert resultado["limite_tempo_aplicado"] is True
    assert resultado["tempo_limite_bpm"] == 90
    assert resultado["tempo_solicitado_bpm"] is None
    assert resultado["autoevaluacion_limite"] == {"dificultad_percibida": 4, "tempo_bpm": 90}
    assert resultado["tempo_inicial_bpm"] == 90


def test_limite_no_aplicado_sin_autoevaluaciones_dificultad_alta():
    servicio = _servicio(_historial({"dificultad_percibida": 3, "tempo_inicial_bpm": 80}))

    resultado = servicio.generar(_solicitud(tempo=300))

    assert resultado["limite_tempo_aplicado"] is False
    assert resultado["tempo_limite_bpm"] is None
    assert resultado["tempo_solicitado_bpm"] == 300
    assert resultado["autoevaluacion_limite"] is None
    assert resultado["tempo_inicial_bpm"] == 300
    assert resultado["ejercicios"][0]["tempo_bpm"] == 300
    assert resultado["ejercicios"][0]["patron"]["bpm"] == 300


def test_limite_no_aplicado_cuando_el_objetivo_reciente_es_otro():
    servicio = _servicio(
        _historial({"objetivo": " fills de caja", "dificultad_percibida": 5, "tempo_inicial_bpm": 80})
    )

    resultado = servicio.generar(_solicitud(tempo=300))

    assert resultado["limite_tempo_aplicado"] is False
    assert resultado["tempo_limite_bpm"] is None
    assert resultado["tempo_inicial_bpm"] == 300


def test_limite_no_aplicado_sin_tempo_registrado():
    servicio = _servicio(_historial({"dificultad_percibida": 5, "tempo_inicial_bpm": None}))

    resultado = servicio.generar(_solicitud(tempo=300))

    assert resultado["limite_tempo_aplicado"] is False
    assert resultado["tempo_limite_bpm"] is None
    assert resultado["tempo_inicial_bpm"] == 300
