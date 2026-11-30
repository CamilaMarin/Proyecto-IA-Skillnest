"""Adaptador de compatibilidad a ServicioRAGRhythmMentor.

La implementación histórica del ejemplo está reemplazada por el servicio que
filtra documentos, valida citas y escribe únicamente eventos de auditoría mínimos.
"""

import os

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

from src.rhythmmentor.rag.servicio_rag import (
    DISTANCIA_MAXIMA_PREDETERMINADA,
    ServicioRAGRhythmMentor,
    crear_servicio_desde_entorno,
)


def ejecutar_consulta(vectorstore, pregunta: str, k: int = 3) -> dict:
    """Ejecuta la consulta protegida sobre un vectorstore RhythmMentor ya abierto."""
    load_dotenv()
    embeddings = getattr(vectorstore, "_embedding_function", None)
    if embeddings is None:
        raise ValueError("El vectorstore debe tener configurada su función de embeddings.")
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    modelo = ChatGoogleGenerativeAI(
        model=os.getenv("RHYTHMENTOR_CHAT_MODEL", "gemini-3.5-flash-lite"),
        google_api_key=api_key,
    )
    servicio = ServicioRAGRhythmMentor(
        vectorstore,
        embeddings,
        modelo,
        distancia_maxima=float(
            os.getenv("RHYTHMENTOR_RAG_MAX_DISTANCE", DISTANCIA_MAXIMA_PREDETERMINADA)
        ),
    )
    return servicio.consultar(pregunta, k=k)


if __name__ == "__main__":
    import argparse
    import json

    parser = argparse.ArgumentParser(description="Consulta el RAG protegido de RhythmMentor.")
    parser.add_argument("pregunta")
    parser.add_argument("--k", type=int, default=3)
    args = parser.parse_args()
    print(json.dumps(crear_servicio_desde_entorno().consultar(args.pregunta, args.k), ensure_ascii=False, indent=2))
