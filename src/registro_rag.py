"""Registro compatible con el servicio RAG protegido de RhythmMentor.

Los eventos escritos a JSONL usan una lista explícita de campos no sensibles.
No persisten la pregunta, el contexto ni la respuesta.
"""

import json
import os
import time
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

from .servicio_rag import (
    DISTANCIA_MAXIMA_PREDETERMINADA,
    ServicioRAGRhythmMentor,
)


RAIZ = Path(__file__).resolve().parent.parent
RUTA_REGISTRO_PREDETERMINADA = RAIZ / "registros_latencia_costo_rhythmmentor.jsonl"
CAMPOS_REGISTRO_PERMITIDOS = {
    "timestamp_utc",
    "trace_id",
    "k",
    "estado",
    "fuentes",
    "tiempo_ms",
    "tiempo_total_ms",
    "tokens",
    "costo_estimado_usd",
    "longitud_respuesta",
}


def aprox_tokens(texto: str) -> int:
    """Estimación gruesa solo para orientación; no sustituye usage_metadata."""
    return len(texto) // 4


@contextmanager
def medir(tiempos: dict, etapa: str):
    inicio = time.perf_counter()
    try:
        yield
    finally:
        tiempos[etapa] = time.perf_counter() - inicio


def calcular_costos(
    tokens_entrada: int,
    tokens_salida: int,
    tarifa_entrada_x1M: float = 0.3,
    tarifa_salida_1M: float = 2.5,
) -> float:
    costo_entrada = (tokens_entrada / 1_000_000) * tarifa_entrada_x1M
    costo_salida = (tokens_salida / 1_000_000) * tarifa_salida_1M
    return round(costo_entrada + costo_salida, 6)


def _crear_servicio(vectorstore) -> ServicioRAGRhythmMentor:
    load_dotenv(RAIZ / ".env")
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    embeddings = getattr(vectorstore, "_embedding_function", None)
    if embeddings is None:
        raise ValueError("El vectorstore debe tener configurada su función de embeddings.")
    modelo = ChatGoogleGenerativeAI(
        model=os.getenv("RHYTHMENTOR_CHAT_MODEL", "gemini-3.5-flash-lite"),
        google_api_key=api_key,
    )
    return ServicioRAGRhythmMentor(
        vectorstore,
        embeddings,
        modelo,
        distancia_maxima=float(
            os.getenv("RHYTHMENTOR_RAG_MAX_DISTANCE", DISTANCIA_MAXIMA_PREDETERMINADA)
        ),
    )


def registrar_consulta(vectorstore, pregunta: str, k: int = 3) -> dict:
    """Delegates retrieval/generation to the service; returns text only in memory."""
    servicio = _crear_servicio(vectorstore)
    resultado = servicio.consultar(pregunta, k=k)
    tiempos = resultado["tiempos_ms"]
    tiempo_total = round(sum(tiempos.values()), 2)
    return {
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "trace_id": resultado["trace_id"],
        "k": k,
        "estado": resultado["estado"],
        "respuesta": resultado["respuesta"],
        "fuentes": resultado["fuentes"],
        "tiempo_ms": tiempos,
        "tiempo_total_ms": tiempo_total,
        "tokens": resultado["tokens"],
        "costo_estimado_usd": None,
        "longitud_respuesta": len(resultado["respuesta"]),
    }


def guardar_registro_jsonl(
    registro: dict,
    ruta_archivo: str | Path = RUTA_REGISTRO_PREDETERMINADA,
) -> None:
    """Escribe solo métricas y estado; descarta texto y cualquier clave no permitida."""
    seguro = {clave: valor for clave, valor in registro.items() if clave in CAMPOS_REGISTRO_PERMITIDOS}
    ruta = Path(ruta_archivo)
    if not ruta.is_absolute():
        ruta = RAIZ / ruta
    ruta.parent.mkdir(parents=True, exist_ok=True)
    with ruta.open("a", encoding="utf-8") as archivo:
        archivo.write(json.dumps(seguro, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    import argparse

    from .servicio_rag import crear_servicio_desde_entorno

    parser = argparse.ArgumentParser(description="Ejecuta y registra una consulta RAG de RhythmMentor.")
    parser.add_argument("pregunta")
    parser.add_argument("--k", type=int, default=3)
    args = parser.parse_args()
    service = crear_servicio_desde_entorno()
    resultado = service.consultar(args.pregunta, k=args.k)
    tiempos = resultado["tiempos_ms"]
    registro = {
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "trace_id": resultado["trace_id"],
        "k": args.k,
        "estado": resultado["estado"],
        "respuesta": resultado["respuesta"],
        "fuentes": resultado["fuentes"],
        "tiempo_ms": tiempos,
        "tiempo_total_ms": round(sum(tiempos.values()), 2),
        "tokens": resultado["tokens"],
        "costo_estimado_usd": None,
        "longitud_respuesta": len(resultado["respuesta"]),
    }
    guardar_registro_jsonl(registro)
    print(json.dumps(resultado, ensure_ascii=False, indent=2))
