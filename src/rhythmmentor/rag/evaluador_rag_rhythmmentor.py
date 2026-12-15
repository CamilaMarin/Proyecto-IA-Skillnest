"""Evalúa recuperación con el corpus propio de RhythmMentor."""

import argparse
import json
import os
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings


RAIZ = Path(__file__).resolve().parents[3]
RUTA_CASOS = RAIZ / "docs" / "evaluations" / "rag" / "evaluacion_rag_rhythmmentor.json"
RUTA_REPORTE = RAIZ / "docs" / "evaluations" / "rag" / "evaluacion_rag_rhythmmentor_resultados.json"
DIRECTORIO_VECTORSTORE = RAIZ / "vectorstore_rhythmmentor"
MODELO_EMBEDDINGS = "models/gemini-embedding-001"


def precision_at_k(ids_recuperados: list[str], ids_relevantes: set[str]) -> float:
    return sum(identificador in ids_relevantes for identificador in ids_recuperados) / len(ids_recuperados) if ids_recuperados else 0.0


def recall_at_k(ids_recuperados: list[str], ids_relevantes: set[str]) -> float | None:
    if not ids_relevantes:
        return None
    return sum(identificador in ids_relevantes for identificador in ids_recuperados) / len(ids_relevantes)


def f1_score(precision: float, recall: float | None) -> float | None:
    if recall is None:
        return None
    if precision + recall == 0:
        return 0.0
    return 2 * precision * recall / (precision + recall)


def cargar_casos(ruta: Path = RUTA_CASOS) -> list[dict]:
    casos = json.loads(ruta.read_text(encoding="utf-8"))["casos"]
    if len(casos) < 13:
        raise ValueError("El conjunto debe incluir al menos 10 casos con respaldo y 3 sin respaldo.")
    ids = set()
    for caso in casos:
        if caso["id"] in ids:
            raise ValueError(f"ID de caso duplicado: {caso['id']}")
        ids.add(caso["id"])
        tiene_respaldo = bool(caso.get("documentos_relevantes", caso.get("ids_relevantes", [])))
        if tiene_respaldo != caso["respaldo_en_corpus"]:
            raise ValueError(f"Los IDs relevantes no concuerdan con el respaldo de {caso['id']}.")
    if sum(caso["respaldo_en_corpus"] for caso in casos) < 10:
        raise ValueError("Se requieren al menos 10 casos respaldados por el corpus.")
    if sum(not caso["respaldo_en_corpus"] for caso in casos) < 3:
        raise ValueError("Se requieren al menos 3 casos sin respaldo.")
    return casos


def resolver_ids_relevantes(vectorstore, casos: list[dict]) -> list[dict]:
    """Resuelve IDs estables de chunks desde document_id anotados en la suite."""
    ids_indice = vectorstore.get(include=["metadatas"])
    por_documento: dict[str, list[str]] = {}
    for identificador, metadata in zip(ids_indice["ids"], ids_indice["metadatas"]):
        por_documento.setdefault(metadata.get("document_id", ""), []).append(identificador)

    resueltos = []
    for caso in casos:
        documentos = caso.get("documentos_relevantes")
        if documentos is None:
            resueltos.append(caso)
            continue
        faltantes = set(documentos) - set(por_documento)
        if faltantes:
            raise ValueError(f"Documentos relevantes ausentes del índice para {caso['id']}: {sorted(faltantes)}")
        resueltos.append({**caso, "ids_relevantes": [
            identificador
            for documento in documentos
            for identificador in por_documento[documento]
        ]})
    return resueltos


def evaluar(vectorstore, embeddings, casos: list[dict], valores_k: list[int]) -> dict:
    # Cada consulta se incrusta una vez; esos mismos vectores se usan para todos los k.
    vectores = embeddings.embed_documents([caso["pregunta"] for caso in casos])
    if len(vectores) != len(casos):
        raise ValueError("Gemini no devolvió un embedding para cada consulta.")
    detalle = []
    for caso, vector in zip(casos, vectores):
        por_k = {}
        for k in valores_k:
            documentos_y_scores = vectorstore.similarity_search_by_vector_with_relevance_scores(vector, k=k)
            documentos = [doc for doc, _ in documentos_y_scores]
            distancias = [score for _, score in documentos_y_scores]
            ids_recuperados = [doc.id for doc in documentos]
            if any(identificador is None for identificador in ids_recuperados):
                raise ValueError("Chroma devolvió un resultado sin ID estable.")
            if caso["respaldo_en_corpus"]:
                precision = precision_at_k(ids_recuperados, set(caso["ids_relevantes"]))
                recall = recall_at_k(ids_recuperados, set(caso["ids_relevantes"]))
                f1 = f1_score(precision, recall)
            else:
                precision = recall = f1 = None
            por_k[str(k)] = {
                "ids_recuperados": ids_recuperados,
                "documentos_recuperados": [doc.metadata.get("document_id") for doc in documentos],
                "distancias_l2": distancias,
                "precision_at_k": precision,
                "recall_at_k": recall,
                "f1": f1,
            }
        detalle.append({**caso, "resultados_por_k": por_k})

    resumen = {}
    for k in valores_k:
        mediciones = [
            caso["resultados_por_k"][str(k)]
            for caso in detalle
            if caso["respaldo_en_corpus"]
        ]
        resumen[str(k)] = {
            "casos_con_respaldo": len(mediciones),
            "precision_at_k_promedio": sum(m["precision_at_k"] for m in mediciones) / len(mediciones),
            "recall_at_k_promedio": sum(m["recall_at_k"] for m in mediciones) / len(mediciones),
            "f1_promedio": sum(m["f1"] for m in mediciones) / len(mediciones),
            "casos_sin_respaldo_n_a": sum(not caso["respaldo_en_corpus"] for caso in detalle),
        }
    return {
        "fecha_utc": datetime.now(timezone.utc).isoformat(),
        "indice": "rhythmmentor_rag",
        "modelo_embeddings": MODELO_EMBEDDINGS,
        "metrica": "precision@k, recall@k y F1 por IDs estables; casos sin respaldo se reportan como n/a",
        "valores_k": valores_k,
        "resumen": resumen,
        "casos": detalle,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Evalúa recuperación de RhythmMentor por IDs de chunks.")
    parser.add_argument("--aplicar", action="store_true", help="Llama a Gemini para incrustar las consultas.")
    parser.add_argument("--k", nargs="+", type=int, default=[3, 5, 10])
    parser.add_argument("--casos", type=Path, default=RUTA_CASOS, help="Suite JSON de consultas; permite conservar la suite anterior.")
    parser.add_argument("--salida", type=Path, default=RUTA_REPORTE, help="Ruta del reporte JSON; permite conservar reportes anteriores.")
    args = parser.parse_args()
    if not args.k or any(k <= 0 for k in args.k):
        raise SystemExit("Todos los valores de --k deben ser mayores que cero.")
    valores_k = sorted(set(args.k))
    casos = cargar_casos(args.casos)
    print(f"Casos: {len(casos)} ({sum(c['respaldo_en_corpus'] for c in casos)} con respaldo; {sum(not c['respaldo_en_corpus'] for c in casos)} sin respaldo).")
    print(f"k: {valores_k}")
    if not args.aplicar:
        print("Previsualización local; no se llamó a Gemini. Usa --aplicar para medir.")
        return 0

    load_dotenv(RAIZ / ".env")
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise SystemExit("Falta GEMINI_API_KEY o GOOGLE_API_KEY en el entorno o en .env.")
    embeddings = GoogleGenerativeAIEmbeddings(model=MODELO_EMBEDDINGS, google_api_key=api_key)
    vectorstore = Chroma(
        collection_name="rhythmmentor_rag",
        embedding_function=embeddings,
        persist_directory=str(DIRECTORIO_VECTORSTORE),
    )
    ids_indice = set(vectorstore.get(include=["metadatas"])["ids"])
    casos = resolver_ids_relevantes(vectorstore, casos)
    faltantes = {ident for caso in casos for ident in caso.get("ids_relevantes", [])} - ids_indice
    if faltantes:
        raise SystemExit(f"Hay {len(faltantes)} IDs relevantes ausentes del índice; actualiza casos o reindexa.")
    reporte = evaluar(vectorstore, embeddings, casos, valores_k)
    args.salida.parent.mkdir(parents=True, exist_ok=True)
    args.salida.write_text(json.dumps(reporte, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for k, metricas in reporte["resumen"].items():
        print(f"k={k}: P={metricas['precision_at_k_promedio']:.3f} R={metricas['recall_at_k_promedio']:.3f} F1={metricas['f1_promedio']:.3f}; sin respaldo=n/a ({metricas['casos_sin_respaldo_n_a']}).")
    print(f"Reporte: {args.salida}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
