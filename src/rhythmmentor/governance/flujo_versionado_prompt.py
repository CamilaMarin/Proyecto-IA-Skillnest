"""Propone y activa versiones del prompt RAG solo tras aprobación humana.

Ejecuta primero `python -m src.rhythmmentor.governance.flujo_versionado_prompt --decision rechazar`
y luego `python -m src.rhythmmentor.governance.flujo_versionado_prompt --decision aprobar` para
demostrar ambas rutas en ejecuciones separadas.
"""
import argparse
import difflib
import re
import uuid
from typing import TypedDict

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

from ..prompts.versiones import (
    activar_version,
    obtener_prompt_activo,
    obtener_version,
    registrar_decision,
)


VERSION_PROPUESTA_ID = "rhythmmentor-rag-v2"


class Estado(TypedDict):
    thread_id: str
    version_anterior_id: str
    huella_anterior: str
    version_propuesta_id: str
    huella_propuesta: str
    aprobado: bool
    version_activa_final: str
    huella_activa_final: str


def nuevo_thread_id() -> str:
    return f"prompt-rhythmmentor-{uuid.uuid4().hex[:12]}"


def _lineas_prompt(version: dict) -> list[str]:
    lineas = ["Prompt de sistema:"]
    lineas.extend(
        frase.strip() + ("." if not frase.strip().endswith(".") else "")
        for frase in re.split(r"(?<=\.)\s+", version["prompt_sistema"])
        if frase.strip()
    )
    lineas.extend(["", "Plantilla de usuario:"])
    lineas.extend(version["plantilla_usuario"].splitlines())
    return lineas


def diff_prompts(anterior: dict, propuesta: dict) -> list[str]:
    """Devuelve un diff legible de los prompts reales de sistema y usuario."""
    return list(
        difflib.unified_diff(
            _lineas_prompt(anterior),
            _lineas_prompt(propuesta),
            fromfile=anterior["id"],
            tofile=propuesta["id"],
            lineterm="",
        )
    )


def proponer_version(estado: Estado):
    print(
        "Propuesta pendiente:",
        estado["version_propuesta_id"],
        estado["huella_propuesta"],
    )
    return {}


def punto_supervision(estado: Estado):
    decision = interrupt(
        {
            "motivo": "Aprobar o rechazar una versión del prompt RAG de RhythmMentor",
            "version_anterior": estado["version_anterior_id"],
            "huella_anterior": estado["huella_anterior"],
            "version_propuesta": estado["version_propuesta_id"],
            "huella_propuesta": estado["huella_propuesta"],
        }
    )
    return {"aprobado": bool(decision)}


def aplicar_decision(estado: Estado):
    anterior = obtener_version(estado["version_anterior_id"])
    propuesta = obtener_version(estado["version_propuesta_id"])
    if estado["aprobado"]:
        activa = activar_version(propuesta["id"], estado["huella_propuesta"])
    else:
        activa = obtener_prompt_activo()
        if activa["id"] != anterior["id"]:
            raise RuntimeError("La versión activa cambió mientras la propuesta esperaba aprobación.")

    registrar_decision(
        thread_id=estado["thread_id"],
        version_anterior=anterior,
        version_propuesta=propuesta,
        aprobado=estado["aprobado"],
        version_activa=activa,
    )
    print("Decisión:", "aprobada" if estado["aprobado"] else "rechazada")
    print("Versión activa:", activa["id"], activa["huella_sha256"])
    return {
        "version_activa_final": activa["id"],
        "huella_activa_final": activa["huella_sha256"],
    }


def construir_grafo():
    grafo = StateGraph(Estado)
    grafo.add_node("proponer_version", proponer_version)
    grafo.add_node("punto_supervision", punto_supervision)
    grafo.add_node("aplicar_decision", aplicar_decision)
    grafo.add_edge(START, "proponer_version")
    grafo.add_edge("proponer_version", "punto_supervision")
    grafo.add_edge("punto_supervision", "aplicar_decision")
    grafo.add_edge("aplicar_decision", END)
    return grafo.compile(checkpointer=InMemorySaver())


def resolver(app, config: dict, aprobar: bool):
    """Reanuda exactamente el thread que quedó detenido en interrupt()."""
    snapshot = app.get_state(config)
    if not snapshot.next:
        raise ValueError("Este thread no tiene una aprobación pendiente.")
    return app.invoke(Command(resume=aprobar), config=config)


def ejecutar(decision_humana: bool) -> dict:
    anterior = obtener_prompt_activo()
    propuesta = obtener_version(VERSION_PROPUESTA_ID)
    if anterior["id"] == propuesta["id"]:
        raise SystemExit("La versión propuesta ya está activa; no hay una versión pendiente que aprobar.")

    print("Versión activa:", anterior["id"], anterior["huella_sha256"])
    print("Versión propuesta:", propuesta["id"], propuesta["huella_sha256"])
    print("\nDiff del cambio intencional:")
    print("\n".join(diff_prompts(anterior, propuesta)))

    thread_id = nuevo_thread_id()
    config = {"configurable": {"thread_id": thread_id}}
    app = construir_grafo()
    estado_inicial = {
        "thread_id": thread_id,
        "version_anterior_id": anterior["id"],
        "huella_anterior": anterior["huella_sha256"],
        "version_propuesta_id": propuesta["id"],
        "huella_propuesta": propuesta["huella_sha256"],
        "aprobado": False,
        "version_activa_final": anterior["id"],
        "huella_activa_final": anterior["huella_sha256"],
    }

    print("\nThread de esta decisión:", thread_id)
    resultado_pausado = app.invoke(estado_inicial, config=config)
    snapshot = app.get_state(config)
    if not snapshot.next:
        raise RuntimeError("El grafo no quedó pausado antes de activar el prompt.")
    print("Interrupción pendiente:", snapshot.interrupts[0].value)
    print("Reanudando el mismo thread con la decisión humana indicada...")
    resultado = resolver(app, config, decision_humana)
    print("Resultado:", resultado or resultado_pausado)
    return resultado


def main():
    parser = argparse.ArgumentParser(
        description="Revisa una propuesta de prompt y exige una decisión humana antes de activarla."
    )
    parser.add_argument(
        "--decision",
        choices=("aprobar", "rechazar"),
        required=True,
        help="Decisión humana para esta ejecución; usa la misma opción solo tras revisar el diff.",
    )
    args = parser.parse_args()
    ejecutar(decision_humana=args.decision == "aprobar")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
