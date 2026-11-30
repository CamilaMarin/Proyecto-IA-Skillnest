import pytest
from types import SimpleNamespace

from src.rhythmmentor.agents.agente_con_memoria import HISTORIALES, obtener_historial, registrar_traza


@pytest.fixture(autouse=True)
def reiniciar_historiales():
    HISTORIALES.clear()
    yield
    HISTORIALES.clear()


def test_mismo_session_id_reutiliza_el_historial():
    historial_inicial = obtener_historial("sesion_a")
    historial_inicial.add_user_message("Practico a 60 BPM.")

    historial_recuperado = obtener_historial("sesion_a")

    assert historial_recuperado is historial_inicial
    assert historial_recuperado.messages[0].content == "Practico a 60 BPM."


def test_distintos_session_id_no_comparten_el_historial():
    historial_a = obtener_historial("sesion_a")
    historial_a.add_user_message("Practico a 60 BPM.")

    historial_b = obtener_historial("sesion_b")

    assert historial_b is not historial_a
    assert historial_b.messages == []


def test_traza_nueva_no_persiste_textos_de_practica_ni_argumentos(monkeypatch, tmp_path):
    monkeypatch.chdir(tmp_path)
    texto_privado = "Practico coordinación a 60 BPM con objetivo secreto"
    resultado = {
        "intermediate_steps": [
            (
                SimpleNamespace(
                    tool="guardar_sesion_practica",
                    tool_input={"objetivo": texto_privado, "tempo_inicial_bpm": 60},
                ),
                f"Sesión guardada: {texto_privado}",
            )
        ],
        "output": f"Plan completado: {texto_privado}",
    }

    registrar_traza("persona-123", texto_privado, resultado)

    traza = (tmp_path / "trazas_agente.jsonl").read_text(encoding="utf-8")
    assert "rhythmmentor_agent_trace_v1" in traza
    assert "persona-123" not in traza
    assert texto_privado not in traza
    assert "Sesión guardada" not in traza
    assert "session_ref" in traza
    assert "longitud" in traza
