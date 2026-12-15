"""Persistencia JSONL de eventos HTTP de la API."""

import json
import os
import threading
from pathlib import Path


RAIZ_PROYECTO = Path(__file__).resolve().parents[3]
_LOCK_ARCHIVO = threading.Lock()


def guardar_evento_api(evento: dict) -> Path:
    """Añade un evento HTTP sanitizado al registro JSONL configurado."""
    ruta = Path(
        os.getenv(
            "RHYTHMENTOR_API_LOG_PATH",
            RAIZ_PROYECTO / "logs" / "solicitudes_api.jsonl",
        )
    )
    ruta.parent.mkdir(parents=True, exist_ok=True)
    linea = json.dumps(evento, ensure_ascii=False, default=str)
    with _LOCK_ARCHIVO:
        with ruta.open("a", encoding="utf-8") as archivo:
            archivo.write(linea + "\n")
    return ruta
