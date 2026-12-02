"""Pruebas de contrato con FastAPI TestClient; no requieren Gemini ni Chroma."""

import pytest
from fastapi.testclient import TestClient

from api.casos import CASOS, ejecutar_caso
from api.registrar_pruebas import verificar_cobertura
from api.servicio import main as api_main
from api.servicio.servicios import RepositorioProgreso
from src.rhythmmentor.sessions.repositorio_sesiones import RepositorioSesiones


class GeneracionSimulada:
    def generar(self, solicitud):
        return {
            **solicitud,
            "ejercicios": [
                {
                    "nombre": "Pulso",
                    "instrucciones": "Mantener un pulso estable.",
                    "duracion_minutos": solicitud["duracion_total_minutos"],
                    "tempo_bpm": solicitud.get("tempo_inicial_bpm"),
                    "patron": None,
                }
            ],
            "respuesta": "No encontré fuentes de respaldo en esta prueba simulada.",
            "fuentes": {},
            "progreso_considerado": 0,
        }


@pytest.fixture
def cliente_api(tmp_path, monkeypatch):
    ruta_db = tmp_path / "sesiones-test.db"
    repositorio = RepositorioSesiones(ruta_db)
    repositorio.listar_sesiones()  # Inicializa las tablas de sesión.
    progreso = RepositorioProgreso(ruta_db)
    monkeypatch.setattr(api_main.servicios, "sesiones", repositorio)
    monkeypatch.setattr(api_main.servicios, "progreso", progreso)
    monkeypatch.setattr(
        api_main.servicios,
        "generacion",
        lambda: GeneracionSimulada(),
    )
    with TestClient(api_main.app) as cliente:
        yield cliente


@pytest.mark.parametrize("caso", CASOS, ids=lambda caso: caso["id"])
def test_casos_http(cliente_api, caso):
    ok, estado, cuerpo = ejecutar_caso(cliente_api, caso)
    assert ok, (
        f"{caso['id']} esperaba HTTP {caso['estado']} y {caso['contiene']!r}; "
        f"recibió HTTP {estado}: {cuerpo}"
    )


def test_feedback_reciente_vacio(cliente_api):
    respuesta = cliente_api.get("/api/v1/progress")

    assert respuesta.status_code == 200
    assert respuesta.json() == {"registros": []}


def test_generacion_con_abstencion_y_sin_fuentes(cliente_api):
    respuesta = cliente_api.post(
        "/api/v1/sessions/generate",
        json={
            "nivel": "principiante",
            "objetivo": "práctica sin fuentes de respaldo",
            "duracion_total_minutos": 8,
            "tempo_inicial_bpm": 60,
        },
    )

    assert respuesta.status_code == 200
    assert respuesta.json()["fuentes"] == {}
    assert respuesta.json()["progreso_considerado"] == 0
    assert "No encontré fuentes" in respuesta.json()["respuesta"]


def test_cobertura_minima_de_casos():
    validos = [caso for caso in CASOS if caso["id"].startswith("V-")]
    invalidos = [caso for caso in CASOS if caso["id"].startswith("I-")]

    assert len(validos) >= 3
    assert len(invalidos) >= 5
    assert {404, 405, 422} <= {caso["estado"] for caso in invalidos}
    assert verificar_cobertura(CASOS) == []
