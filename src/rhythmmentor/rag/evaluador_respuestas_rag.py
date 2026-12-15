"""Genera una muestra fija de 20 respuestas RAG para revisión humana.

La evaluación de recuperación permanece en evaluador_rag_rhythmmentor.py.
Este módulo ejecuta el servicio completo y conserva texto de salida solo para
casos de prueba controlados; no guarda consultas libres de usuarios.
"""
import argparse
import json
import os
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv


RAIZ = Path(__file__).resolve().parents[3]
RUTA_CASOS = RAIZ / "docs" / "evaluations" / "rag" / "evaluacion_respuestas_rag_rhythmmentor.json"
RUTA_RESULTADOS = RAIZ / "docs" / "evaluations" / "rag" / "evaluacion_respuestas_rag_rhythmmentor_resultados.json"


def cargar_casos():
    datos = json.loads(RUTA_CASOS.read_text(encoding="utf-8"))
    casos = datos["casos"]
    ids = [caso["id"] for caso in casos]
    if len(casos) != 20 or len(set(ids)) != 20:
        raise ValueError("La evaluación debe tener exactamente 20 casos con IDs únicos.")
    if any(not caso.get("pregunta", "").strip() for caso in casos):
        raise ValueError("Cada caso debe incluir una pregunta no vacía.")
    return datos


def _guardar(datos, ruta_resultados=RUTA_RESULTADOS):
    ruta_resultados = Path(ruta_resultados)
    ruta_resultados.parent.mkdir(parents=True, exist_ok=True)
    ruta_resultados.write_text(
        json.dumps(datos, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def _resumen_revision(casos):
    revisados = [
        caso for caso in casos
        if isinstance(caso.get("revision_manual", {}).get("formato_ok"), bool)
        and isinstance(caso.get("revision_manual", {}).get("tono_ok"), bool)
    ]
    fallidos = [
        caso for caso in revisados
        if not caso["revision_manual"]["formato_ok"]
        or not caso["revision_manual"]["tono_ok"]
    ]
    return {
        "casos_revisados": len(revisados),
        "fallos_formato_o_tono": len(fallidos),
        "ids_con_fallos": [caso["id"] for caso in fallidos],
    }


def ejecutar(*, k=3, solo_pendientes=False, ruta_resultados=RUTA_RESULTADOS):
    from src.rhythmmentor.rag.servicio_rag import crear_servicio_desde_entorno
    from src.rhythmmentor.observability.registro_rag import (
        FECHA_TARIFAS,
        FUENTE_TARIFAS,
        TARIFA_ENTRADA_USD_X_1M,
        TARIFA_SALIDA_USD_X_1M,
        costo_desde_uso,
    )

    especificacion = cargar_casos()
    existentes = {}
    ruta_resultados = Path(ruta_resultados)
    if ruta_resultados.exists():
        previos = json.loads(ruta_resultados.read_text(encoding="utf-8"))
        existentes = {fila["id"]: fila for fila in previos.get("casos", [])}

    servicio = crear_servicio_desde_entorno()
    resultados = dict(existentes)
    for caso in especificacion["casos"]:
        anterior = existentes.get(caso["id"], {})
        if solo_pendientes and anterior.get("respuesta") is not None:
            continue

        salida = servicio.consultar(caso["pregunta"], k=k)
        # Una respuesta recién generada debe revisarse de nuevo; no conservar
        # etiquetas humanas correspondientes a una salida anterior.
        revision = {"formato_ok": None, "tono_ok": None, "observacion": ""}
        resultados[caso["id"]] = {
            "id": caso["id"],
            "origen": caso.get("origen"),
            "pregunta": caso["pregunta"],
            "puntos_revision": caso["puntos_revision"],
            "k": k,
            "estado": salida.get("estado"),
            "respuesta": salida.get("respuesta"),
            "fuentes": salida.get("fuentes", {}),
            "version_prompt": salida.get("version_prompt"),
            "eventos": salida.get("eventos", []),
            "tiempos_ms": salida.get("tiempos_ms", {}),
            "tiempo_total_ms": round(sum((salida.get("tiempos_ms") or {}).values()), 2),
            "tokens": salida.get("tokens"),
            "costo_generacion_estimado_usd": costo_desde_uso(salida.get("tokens")),
            "costo_embeddings_estimado_usd": None,
            "costo_estimado_total_usd": None,
            "revision_manual": revision,
        }
        casos_guardados = [
            resultados[definicion["id"]]
            for definicion in especificacion["casos"]
            if definicion["id"] in resultados
        ]
        reporte = {
            "fecha_utc": datetime.now(timezone.utc).isoformat(),
            "indice": "rhythmmentor_rag",
            "modelo": os.getenv("RHYTHMENTOR_CHAT_MODEL", "gemini-3.5-flash-lite"),
            "tarifas_generacion": {
                "nivel": "standard_paid_tier",
                "fecha": FECHA_TARIFAS,
                "fuente": FUENTE_TARIFAS,
                "entrada_usd_x_1m": TARIFA_ENTRADA_USD_X_1M,
                "salida_usd_x_1m": TARIFA_SALIDA_USD_X_1M,
            },
            "cantidad_casos": len(especificacion["casos"]),
            "rubrica": especificacion["rubrica"],
            "resumen_revision": _resumen_revision(casos_guardados),
            "casos": casos_guardados,
        }
        _guardar(reporte, ruta_resultados)
        completados = sum(
            definicion["id"] in resultados
            for definicion in especificacion["casos"]
        )
        print(f"[{completados}/20] {caso['id']}: {salida.get('estado')}")
    return ruta_resultados


def main():
    parser = argparse.ArgumentParser(
        description="Genera 20 respuestas del servicio RAG para revisión manual de formato y tono."
    )
    parser.add_argument("--aplicar", action="store_true", help="Llama al servicio Gemini para ejecutar los casos.")
    parser.add_argument("--k", type=int, default=3, help="Cantidad de fragmentos a recuperar (por defecto: 3).")
    parser.add_argument("--solo-pendientes", action="store_true", help="Conserva respuestas existentes y ejecuta solo casos pendientes.")
    parser.add_argument("--salida", type=Path, default=RUTA_RESULTADOS, help="Ruta del reporte JSON; permite conservar reportes anteriores.")
    args = parser.parse_args()
    if args.k <= 0:
        raise SystemExit("--k debe ser mayor que cero.")

    especificacion = cargar_casos()
    if not args.aplicar:
        print(f"Vista previa: {len(especificacion['casos'])} respuestas del servicio RAG, k={args.k}.")
        print("No se llamó al modelo. Agrega --aplicar para generar las respuestas; se guardarán en:")
        print(RUTA_RESULTADOS)
        return 0

    load_dotenv(RAIZ / ".env")
    if not (os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")):
        raise SystemExit("Falta GEMINI_API_KEY o GOOGLE_API_KEY en el entorno o en .env.")
    ruta = ejecutar(k=args.k, solo_pendientes=args.solo_pendientes, ruta_resultados=args.salida)
    print(f"Respuestas guardadas en: {ruta}")
    print("Completa revision_manual.formato_ok, tono_ok y observacion en cada caso.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
