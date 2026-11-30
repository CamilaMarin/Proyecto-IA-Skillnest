"""Métricas RAG de RhythmMentor con persistencia mínima y sin texto de usuario."""

import argparse
import json
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv


RAIZ = Path(__file__).resolve().parents[3]
RUTA_REGISTRO_PREDETERMINADA = RAIZ / "registros_latencia_costo_rhythmmentor.jsonl"
MODELO_CHAT_PREDETERMINADO = "gemini-3.5-flash-lite"
FECHA_TARIFAS = "2026-11-30"
FUENTE_TARIFAS = "https://ai.google.dev/gemini-api/docs/pricing/"
TARIFA_ENTRADA_USD_X_1M = 0.30
TARIFA_SALIDA_USD_X_1M = 2.50

# Preguntas fijas del banco: el JSONL guarda estos textos controlados, nunca
# una pregunta arbitraria recibida en tiempo de ejecución.
CASOS_PRUEBA = {
    "rm_eval_03_datos_sesion": "¿Qué datos usa RhythmMentor para proponer una sesión de práctica?",
    "rm_eval_05_progresion": "¿Qué regla usa el sistema para decidir cuándo subir el BPM?",
    "rm_eval_09_aprobacion_guardado": "¿Qué debe ocurrir antes de guardar una sesión de práctica?",
}
CASOS_COMPARACION_K = {
    "rm_eval_06_bpm_inicial": "Si indico un BPM inicial, ¿debe conservarse o aumentarse automáticamente?",
    "rm_eval_14_sesion_completa": "¿Cómo organiza RhythmMentor una sesión de práctica para una persona principiante: qué datos considera, cómo reparte los minutos entre ejercicios y cómo conserva y revisa el BPM indicado?",
}
PREGUNTAS_POR_CASO = {**CASOS_PRUEBA, **CASOS_COMPARACION_K}

CAMPOS_REGISTRO_PERMITIDOS = {
    "timestamp_utc", "trace_id", "case_id", "pregunta", "corrida_real", "k", "estado", "fuentes",
    "modelo", "tarifas", "tiempo_ms", "tiempo_total_ms", "tokens",
    "version_prompt", "costo_generacion_estimado_usd", "costo_embeddings_estimado_usd",
    "costo_estimado_usd", "longitud_respuesta",
}


def calcular_costos(tokens_entrada, tokens_salida, tarifa_entrada_x1M=TARIFA_ENTRADA_USD_X_1M,
                    tarifa_salida_x1M=TARIFA_SALIDA_USD_X_1M):
    """Calcula costo de generación en tier pagado; no incluye embeddings."""
    valores = (tokens_entrada, tokens_salida, tarifa_entrada_x1M, tarifa_salida_x1M)
    if any(isinstance(v, bool) or not isinstance(v, (int, float)) or v < 0 for v in valores):
        raise ValueError("Tokens y tarifas deben ser valores numéricos no negativos.")
    return round((tokens_entrada * tarifa_entrada_x1M + tokens_salida * tarifa_salida_x1M) / 1_000_000, 10)


def costo_desde_uso(tokens):
    if not isinstance(tokens, dict):
        return None
    entrada, salida = tokens.get("input_tokens"), tokens.get("output_tokens")
    if any(isinstance(v, bool) or not isinstance(v, int) or v < 0 for v in (entrada, salida)):
        return None
    return calcular_costos(entrada, salida)


def crear_registro(resultado, *, case_id, k, modelo, corrida_real=True):
    tiempos = resultado.get("tiempos_ms") or {}
    tiempos = {str(nombre): round(float(ms), 2) for nombre, ms in tiempos.items()}
    costo_generacion = costo_desde_uso(resultado.get("tokens"))
    return {
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "trace_id": resultado.get("trace_id") or uuid.uuid4().hex,
        "case_id": case_id,
        "pregunta": PREGUNTAS_POR_CASO.get(case_id),
        "corrida_real": bool(corrida_real),
        "k": k,
        "estado": resultado.get("estado"),
        "fuentes": resultado.get("fuentes", {}),
        "modelo": modelo,
        "version_prompt": resultado.get("version_prompt"),
        "tarifas": {
            "nivel": "standard_paid_tier",
            "fecha": FECHA_TARIFAS,
            "fuente": FUENTE_TARIFAS,
            "entrada_usd_x_1m": TARIFA_ENTRADA_USD_X_1M,
            "salida_usd_x_1m": TARIFA_SALIDA_USD_X_1M,
        },
        "tiempo_ms": tiempos,
        "tiempo_total_ms": round(sum(tiempos.values()), 2),
        "tokens": resultado.get("tokens"),
        "costo_generacion_estimado_usd": costo_generacion,
        # Este cliente no expone tokens de la consulta de embedding.
        "costo_embeddings_estimado_usd": None,
        # No se presenta el costo parcial de generación como costo total del RAG.
        "costo_estimado_usd": None,
        "longitud_respuesta": len(resultado.get("respuesta", "")),
    }


def guardar_registro_jsonl(registro, ruta_archivo=RUTA_REGISTRO_PREDETERMINADA):
    """Guarda campos permitidos y solo la pregunta fija asociada al caso."""
    seguro = {
        clave: valor for clave, valor in registro.items()
        if clave in CAMPOS_REGISTRO_PERMITIDOS and clave != "pregunta"
    }
    pregunta_fija = PREGUNTAS_POR_CASO.get(registro.get("case_id"))
    if pregunta_fija:
        seguro["pregunta"] = pregunta_fija
    ruta = Path(ruta_archivo)
    if not ruta.is_absolute():
        ruta = RAIZ / ruta
    ruta.parent.mkdir(parents=True, exist_ok=True)
    with ruta.open("a", encoding="utf-8") as archivo:
        archivo.write(json.dumps(seguro, ensure_ascii=False) + "\n")


def ejecutar_bateria(ruta_archivo=RUTA_REGISTRO_PREDETERMINADA, solo_sin_tokens=False):
    """Hace tres consultas y compara una cuarta consulta con k=3 y k=6."""
    from src.rhythmmentor.rag.servicio_rag import crear_servicio_desde_entorno

    servicio = crear_servicio_desde_entorno()
    modelo = os.getenv("RHYTHMENTOR_CHAT_MODEL", MODELO_CHAT_PREDETERMINADO)
    corridas = [(id_caso, pregunta, 3) for id_caso, pregunta in CASOS_PRUEBA.items()]
    corridas += [(id_caso, pregunta, k) for id_caso, pregunta in CASOS_COMPARACION_K.items() for k in (3, 6)]
    if solo_sin_tokens and Path(ruta_archivo).exists():
        existentes = {}
        for linea in Path(ruta_archivo).read_text(encoding="utf-8").splitlines():
            if linea.strip():
                fila = json.loads(linea)
                existentes[(fila.get("case_id"), fila.get("k"))] = fila
        corridas = [
            corrida for corrida in corridas
            if (corrida[0], corrida[2]) not in existentes
            or existentes[(corrida[0], corrida[2])].get("tokens") is None
        ]
    resumen = []
    for case_id, pregunta, k in corridas:
        resultado = servicio.consultar(pregunta, k=k)
        registro = crear_registro(resultado, case_id=case_id, k=k, modelo=modelo)
        guardar_registro_jsonl(registro, ruta_archivo)
        resumen.append({key: registro[key] for key in (
            "case_id", "pregunta", "k", "estado", "tiempo_ms", "tiempo_total_ms", "tokens",
            "costo_generacion_estimado_usd", "costo_estimado_usd",
        )})
    return resumen


def main():
    parser = argparse.ArgumentParser(description="Mide RAG sin persistir texto libre de consultas o respuestas.")
    parser.add_argument("--aplicar", action="store_true", help="Ejecuta siete consultas reales a Gemini.")
    parser.add_argument("--solo-sin-tokens", action="store_true", help="Repite solo los casos cuya última corrida no registró tokens.")
    parser.add_argument("--registro", type=Path, default=RUTA_REGISTRO_PREDETERMINADA)
    args = parser.parse_args()
    if not args.aplicar:
        if args.solo_sin_tokens and args.registro.exists():
            existentes = {}
            for linea in args.registro.read_text(encoding="utf-8").splitlines():
                if linea.strip():
                    fila = json.loads(linea)
                    existentes[(fila.get("case_id"), fila.get("k"))] = fila
            total = len(CASOS_PRUEBA) + 2 * len(CASOS_COMPARACION_K)
            pendientes = sum(
                (case_id, k) not in existentes or existentes[(case_id, k)].get("tokens") is None
                for case_id, _, k in [
                    *((case_id, q, 3) for case_id, q in CASOS_PRUEBA.items()),
                    *((case_id, q, k) for case_id, q in CASOS_COMPARACION_K.items() for k in (3, 6)),
                ]
            )
            print(f"Vista previa: {pendientes} de {total} casos sin tokens se repetirían.")
        else:
            print("Vista previa: 3 casos con k=3 y 2 casos comparados con k=3 y k=6 (7 consultas en total).")
        print("Agrega --aplicar para llamar a Gemini y guardar solo métricas e IDs de caso.")
        return 0
    load_dotenv(RAIZ / ".env")
    print(json.dumps(ejecutar_bateria(args.registro, solo_sin_tokens=args.solo_sin_tokens), ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
