"""Previsualiza o sincroniza el corpus propio de RhythmMentor con Chroma.

La previsualización es local. La opción --aplicar genera embeddings con Gemini
y puede consumir cuota o generar costos.
"""

import argparse
import os
from collections import Counter
from pathlib import Path

from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings

from .rag_indexer import cargar_corpus_rhythmmentor, sincronizar_corpus_vectorstore


RAIZ_PROYECTO = Path(__file__).resolve().parent.parent
DIRECTORIO_VECTORSTORE = RAIZ_PROYECTO / "vectorstore_rhythmmentor"
NOMBRE_COLECCION = "rhythmmentor_rag"
MODELO_EMBEDDINGS = "models/gemini-embedding-001"


def crear_argumentos() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Previsualiza o actualiza incrementalmente el índice RAG de RhythmMentor."
    )
    parser.add_argument(
        "--aplicar",
        action="store_true",
        help="Genera embeddings y escribe en vectorstore_rhythmmentor/ (usa cuota de Gemini).",
    )
    parser.add_argument(
        "--sin-papers",
        action="store_true",
        help="Incluye solo el manual factual propio y el catálogo de ejercicios.",
    )
    parser.add_argument("--chunk-size", type=int, default=900)
    parser.add_argument("--chunk-overlap", type=int, default=120)
    parser.add_argument("--batch-size", type=int, default=20, help="Chunks por lote de embeddings (predeterminado: 20).")
    parser.add_argument("--max-reintentos", type=int, default=5, help="Reintentos por cuota temporal 429 (predeterminado: 5).")
    return parser


def main() -> int:
    argumentos = crear_argumentos().parse_args()
    if argumentos.chunk_size <= 0:
        raise SystemExit("--chunk-size debe ser mayor que cero.")
    if argumentos.chunk_overlap < 0 or argumentos.chunk_overlap >= argumentos.chunk_size:
        raise SystemExit("--chunk-overlap debe ser no negativo y menor que --chunk-size.")
    if argumentos.batch_size <= 0:
        raise SystemExit("--batch-size debe ser mayor que cero.")
    if argumentos.max_reintentos < 0:
        raise SystemExit("--max-reintentos no puede ser negativo.")

    load_dotenv(RAIZ_PROYECTO / ".env")
    documentos = cargar_corpus_rhythmmentor(
        RAIZ_PROYECTO,
        incluir_papers=not argumentos.sin_papers,
    )
    if not documentos:
        raise SystemExit("No se encontraron documentos elegibles para preparar el índice.")

    conteo = Counter(documento.metadata["tipo_fuente"] for documento in documentos)
    print("Documentos preparados:")
    for tipo, cantidad in sorted(conteo.items()):
        print(f"- {tipo}: {cantidad}")
    print(f"- total: {len(documentos)}")
    print(f"- colección: {NOMBRE_COLECCION}")
    print(f"- ubicación: {DIRECTORIO_VECTORSTORE}")

    if not argumentos.aplicar:
        print("Previsualización solamente; no se llamaron embeddings ni se escribió en Chroma.")
        print("Para crear o actualizar el índice, vuelve a ejecutar con --aplicar.")
        return 0

    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise SystemExit("Falta GEMINI_API_KEY o GOOGLE_API_KEY en el entorno o en el archivo .env.")

    embeddings = GoogleGenerativeAIEmbeddings(
        model=MODELO_EMBEDDINGS,
        google_api_key=api_key,
    )
    vectorstore = Chroma(
        collection_name=NOMBRE_COLECCION,
        embedding_function=embeddings,
        persist_directory=str(DIRECTORIO_VECTORSTORE),
    )
    resultado = sincronizar_corpus_vectorstore(
        vectorstore,
        documentos,
        chunk_size=argumentos.chunk_size,
        chunk_overlap=argumentos.chunk_overlap,
        batch_size=argumentos.batch_size,
        max_retries=argumentos.max_reintentos,
    )
    print("Sincronización completada:")
    for clave, valor in resultado.items():
        print(f"- {clave}: {valor}")
    print("Las fuentes elegibles quedaron en el índice persistente de RhythmMentor.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
