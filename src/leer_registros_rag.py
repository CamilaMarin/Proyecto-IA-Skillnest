"""Resume la última métrica de cada caso/k sin mostrar texto de consultas."""

import argparse
import json
import statistics
from pathlib import Path

from .registro_rag import RUTA_REGISTRO_PREDETERMINADA


def leer_registros(ruta):
    registros = []
    with Path(ruta).open(encoding="utf-8") as archivo:
        for numero, linea in enumerate(archivo, start=1):
            if not linea.strip():
                continue
            try:
                registro = json.loads(linea)
            except json.JSONDecodeError as error:
                raise ValueError(f"Línea JSONL inválida: {numero}") from error
            registros.append(registro)
    return registros


def resumir(registros):
    reales = [r for r in registros if r.get("corrida_real") is True]
    # El JSONL es append-only; para comparar estado actual y promedios se usa
    # la última observación de cada caso con cada k.
    ultimos = {}
    for registro in reales:
        ultimos[(registro.get("case_id"), registro.get("k"))] = registro
    actuales = list(ultimos.values())
    etapas = sorted({etapa for r in actuales for etapa in (r.get("tiempo_ms") or {})})
    resumen_etapas = {
        etapa: round(statistics.mean(r["tiempo_ms"][etapa] for r in actuales if etapa in r.get("tiempo_ms", {})), 2)
        for etapa in etapas
    }
    comparaciones = {}
    ids = {r.get("case_id") for r in actuales}
    for case_id in ids:
        grupo = [r for r in actuales if r.get("case_id") == case_id]
        por_k = {r.get("k"): r for r in grupo}
        if 3 in por_k and 6 in por_k:
            comparaciones[case_id] = {
                str(k): {
                    "tiempo_total_ms": r.get("tiempo_total_ms"),
                    "tokens_generacion": r.get("tokens"),
                    "estado": r.get("estado"),
                }
                for k, r in ((3, por_k[3]), (6, por_k[6]))
            }
    return {
        "registros_reales_en_archivo": len(reales),
        "casos_k_resumidos": len(actuales),
        "casos_k_actuales_sin_tokens_generacion": sum(r.get("tokens") is None for r in actuales),
        "latencia_promedio_etapas_ms": resumen_etapas,
        "comparacion_k3_k6": comparaciones,
        "nota_costos": "costo_generacion_estimado_usd es parcial; costo_estimado_usd permanece null porque no hay uso de embeddings.",
    }


def main():
    parser = argparse.ArgumentParser(description="Resume métricas RAG registradas, sin texto de consultas.")
    parser.add_argument("--registro", type=Path, default=RUTA_REGISTRO_PREDETERMINADA)
    args = parser.parse_args()
    print(json.dumps(resumir(leer_registros(args.registro)), ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
