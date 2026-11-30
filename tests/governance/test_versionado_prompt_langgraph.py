import json

from src.rhythmmentor.prompts import versiones as prompts_versionados
from src.rhythmmentor.prompts.versiones import obtener_version
from src.rhythmmentor.governance.flujo_versionado_prompt import (
    construir_grafo,
    diff_prompts,
    resolver,
)


def preparar_archivos_temporales(monkeypatch, tmp_path):
    version_inicial = obtener_version("rhythmmentor-rag-v1")
    ruta_activa = tmp_path / "activo.json"
    ruta_decisiones = tmp_path / "decisiones.jsonl"
    ruta_activa.write_text(
        json.dumps({
            "version_id": version_inicial["id"],
            "huella_sha256": version_inicial["huella_sha256"],
        }),
        encoding="utf-8",
    )
    monkeypatch.setattr(prompts_versionados, "RUTA_ACTIVA", ruta_activa)
    monkeypatch.setattr(prompts_versionados, "RUTA_DECISIONES", ruta_decisiones)
    return version_inicial, ruta_activa, ruta_decisiones


def crear_estado(version_inicial, version_propuesta, thread_id):
    return {
        "thread_id": thread_id,
        "version_anterior_id": version_inicial["id"],
        "huella_anterior": version_inicial["huella_sha256"],
        "version_propuesta_id": version_propuesta["id"],
        "huella_propuesta": version_propuesta["huella_sha256"],
        "aprobado": False,
        "version_activa_final": version_inicial["id"],
        "huella_activa_final": version_inicial["huella_sha256"],
    }


def test_el_diff_muestra_solo_el_cambio_intencional():
    version_inicial = obtener_version("rhythmmentor-rag-v1")
    version_propuesta = obtener_version("rhythmmentor-rag-v2")

    diff = diff_prompts(version_inicial, version_propuesta)
    agregados = [linea for linea in diff if linea.startswith("+") and not linea.startswith("+++")]
    eliminados = [linea for linea in diff if linea.startswith("-") and not linea.startswith("---")]

    assert len(agregados) == 2
    assert "dolor o una molestia física" in agregados[0]
    assert "Si el dolor aparece durante la práctica" in agregados[1]
    assert eliminados == []


def test_propuesta_pausa_y_rechazo_conserva_version_anterior(monkeypatch, tmp_path):
    version_inicial, ruta_activa, ruta_decisiones = preparar_archivos_temporales(
        monkeypatch, tmp_path
    )
    version_propuesta = obtener_version("rhythmmentor-rag-v2")
    app = construir_grafo()
    config = {"configurable": {"thread_id": "rechazo-test"}}

    app.invoke(crear_estado(version_inicial, version_propuesta, "rechazo-test"), config=config)

    assert app.get_state(config).next
    assert json.loads(ruta_activa.read_text(encoding="utf-8"))["version_id"] == version_inicial["id"]

    resultado = resolver(app, config, aprobar=False)

    assert resultado["version_activa_final"] == version_inicial["id"]
    assert json.loads(ruta_activa.read_text(encoding="utf-8"))["version_id"] == version_inicial["id"]
    decision = json.loads(ruta_decisiones.read_text(encoding="utf-8").strip())
    assert decision["decision"] == "rechazado"
    assert decision["version_propuesta"] == version_propuesta["id"]
    assert decision["version_activa_final"] == version_inicial["id"]


def test_aprobacion_activa_la_version_propuesta_tras_reanudar(monkeypatch, tmp_path):
    version_inicial, ruta_activa, ruta_decisiones = preparar_archivos_temporales(
        monkeypatch, tmp_path
    )
    version_propuesta = obtener_version("rhythmmentor-rag-v2")
    app = construir_grafo()
    config = {"configurable": {"thread_id": "aprobacion-test"}}

    app.invoke(crear_estado(version_inicial, version_propuesta, "aprobacion-test"), config=config)

    assert app.get_state(config).next
    assert json.loads(ruta_activa.read_text(encoding="utf-8"))["version_id"] == version_inicial["id"]

    resultado = resolver(app, config, aprobar=True)

    assert resultado["version_activa_final"] == version_propuesta["id"]
    assert json.loads(ruta_activa.read_text(encoding="utf-8"))["version_id"] == version_propuesta["id"]
    decision = json.loads(ruta_decisiones.read_text(encoding="utf-8").strip())
    assert decision["decision"] == "aprobado"
    assert decision["version_anterior"] == version_inicial["id"]
    assert decision["version_propuesta"] == version_propuesta["id"]
    assert decision["version_activa_final"] == version_propuesta["id"]
