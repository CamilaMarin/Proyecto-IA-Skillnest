import json

import pytest

from src.rhythmmentor.observability.registro_rag import calcular_costos, crear_registro, guardar_registro_jsonl
from src.rhythmmentor.observability.leer_registros_rag import resumir


def test_costo_generation_uses_paid_rates():
    assert calcular_costos(1000, 500) == pytest.approx(0.00155)


def test_missing_or_invalid_token_usage_keeps_cost_null():
    for tokens in (None, {}, {"input_tokens": -1, "output_tokens": 2}):
        registro = crear_registro(
            {"respuesta": "respuesta", "tiempos_ms": {}, "tokens": tokens},
            case_id="caso", k=3, modelo="modelo",
        )
        assert registro["costo_generacion_estimado_usd"] is None
        assert registro["costo_estimado_usd"] is None


def test_jsonl_includes_only_fixed_case_question_and_drops_other_text(tmp_path):
    path = tmp_path / "metricas.jsonl"
    guardar_registro_jsonl({
        "case_id": "rm_eval_03_datos_sesion", "pregunta": "texto privado", "contexto": "corpus",
        "respuesta": "salida privada", "tiempo_total_ms": 10,
    }, path)

    row = json.loads(path.read_text(encoding="utf-8"))
    assert row["pregunta"] == "¿Qué datos usa RhythmMentor para proponer una sesión de práctica?"
    assert row["case_id"] == "rm_eval_03_datos_sesion"
    assert row["tiempo_total_ms"] == 10
    assert "texto privado" not in path.read_text(encoding="utf-8")
    assert "salida privada" not in path.read_text(encoding="utf-8")


def test_jsonl_drops_question_for_unknown_case(tmp_path):
    path = tmp_path / "metricas.jsonl"
    guardar_registro_jsonl({"case_id": "desconocido", "pregunta": "texto libre"}, path)

    row = json.loads(path.read_text(encoding="utf-8"))
    assert "pregunta" not in row
    assert "texto libre" not in path.read_text(encoding="utf-8")


def test_report_comparison_shows_same_case_for_k3_and_k6():
    base = {"corrida_real": True, "case_id": "comparacion", "estado": "respondida",
            "tiempo_total_ms": 15, "tokens": {"input_tokens": 10}, "tiempo_ms": {"generacion": 5}}
    report = resumir([{**base, "k": 3}, {**base, "k": 6, "tiempo_total_ms": 20}])
    assert report["registros_reales_en_archivo"] == 2
    assert report["casos_k_resumidos"] == 2
    assert report["comparacion_k3_k6"]["comparacion"]["6"]["tiempo_total_ms"] == 20


def test_report_uses_latest_row_for_each_case_and_k():
    base = {"corrida_real": True, "case_id": "caso", "k": 3, "estado": "no_verificada",
            "tiempo_total_ms": 20, "tiempo_ms": {"generacion": 10}, "tokens": None}
    actualizado = {**base, "tiempo_total_ms": 25, "tiempo_ms": {"generacion": 15},
                   "tokens": {"input_tokens": 10, "output_tokens": 2}}

    report = resumir([base, actualizado])

    assert report["registros_reales_en_archivo"] == 2
    assert report["casos_k_resumidos"] == 1
    assert report["casos_k_actuales_sin_tokens_generacion"] == 0
    assert report["latencia_promedio_etapas_ms"] == {"generacion": 15}
