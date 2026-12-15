"""Mide generación API secuencialmente y conserva errores/reintentos externos."""

import argparse
import json
import statistics
import time
from datetime import datetime, timezone
from pathlib import Path

import requests


def crear_reporte(args, resultados: list[dict]) -> dict:
    latencias = [r["latencia_inicial_s"] for r in resultados]
    exitos_iniciales = [r for r in resultados if r["http_inicial"] == 200]
    return {
        "fecha_utc": datetime.now(timezone.utc).isoformat(),
        "endpoint": "POST /api/v1/sessions/generate",
        "modelo": "gemini-3.5-flash-lite",
        "solicitudes_secuenciales": True,
        "intervalo_segundos_entre_solicitudes": args.intervalo,
        "timeout_por_intento_segundos": args.timeout,
        "reintentos_externos_por_consulta": args.reintentos,
        "espera_antes_de_reintentar_segundos": args.espera_reintento,
        "detener_si_reintento_falla": args.detener_si_reintento_falla,
        "suite_completada": len(resultados) == args.consultas,
        "nota_reintentos": "Se registra cada intento cliente. Los reintentos internos del SDK Gemini no se exponen en la respuesta API.",
        "resumen": {
            "consultas_completadas_cliente": len(resultados),
            "http_200_iniciales": len(exitos_iniciales),
            "http_200_finales": sum(r["resultado_final_http"] == 200 for r in resultados),
            "iniciales_dentro_30s": sum(r["http_inicial"] == 200 and r["latencia_inicial_s"] <= 30 for r in resultados),
            "media_inicial_s": round(statistics.mean(latencias), 3) if latencias else None,
            "mediana_inicial_s": round(statistics.median(latencias), 3) if latencias else None,
            "max_inicial_s": round(max(latencias), 3) if latencias else None,
            "reintentos_cliente_totales": sum(r["reintentos_cliente"] for r in resultados),
        },
        "resultados": resultados,
    }


def medir(args) -> dict:
    resultados = []
    payload = {
        "nivel": "principiante",
        "objetivo": "coordinar bombo y caja",
        "duracion_total_minutos": 10,
        "tempo_inicial_bpm": 60,
    }
    with requests.Session() as sesion:
        for numero in range(1, args.consultas + 1):
            intentos = []
            inicio_caso = time.perf_counter()
            for numero_intento in range(1, args.reintentos + 2):
                inicio = time.perf_counter()
                intento = {"numero": numero_intento, "inicio_utc": datetime.now(timezone.utc).isoformat()}
                try:
                    respuesta = sesion.post(
                        args.url,
                        json=payload,
                        timeout=args.timeout,
                    )
                    intento["http"] = respuesta.status_code
                    intento["trace_id"] = respuesta.headers.get("x-trace-id")
                    try:
                        cuerpo = respuesta.json()
                    except ValueError:
                        cuerpo = {}
                    if respuesta.status_code >= 400:
                        detalle = cuerpo.get("detail")
                        intento["error"] = str(detalle)[:300] if detalle else f"HTTP {respuesta.status_code}"
                    else:
                        ejercicios = cuerpo.get("ejercicios", [])
                        intento["ejercicios"] = len(ejercicios)
                        intento["minutos_devuelto"] = sum(
                            e.get("duracion_minutos", 0) for e in ejercicios
                        )
                        intento["fuentes"] = len(cuerpo.get("fuentes", {}))
                except requests.RequestException as error:
                    intento["http"] = None
                    intento["error"] = type(error).__name__
                intento["latencia_s"] = round(time.perf_counter() - inicio, 3)
                intentos.append(intento)
                if intento["http"] is not None and intento["http"] < 500:
                    break
                if numero_intento <= args.reintentos:
                    time.sleep(args.espera_reintento)

            primero = intentos[0]
            resultados.append({
                "consulta": numero,
                "http_inicial": primero["http"],
                "latencia_inicial_s": primero["latencia_s"],
                "latencia_total_s": round(time.perf_counter() - inicio_caso, 3),
                "reintentos_cliente": len(intentos) - 1,
                "resultado_final_http": intentos[-1]["http"],
                "intentos": intentos,
            })
            args.salida.parent.mkdir(parents=True, exist_ok=True)
            args.salida.write_text(
                json.dumps(crear_reporte(args, resultados), ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )
            print(
                f"{numero:02d}/{args.consultas}: inicial={primero['http']} "
                f"{primero['latencia_s']:.2f}s; reintentos={len(intentos)-1}; "
                f"final={intentos[-1]['http']}"
            , flush=True)
            if numero < args.consultas:
                time.sleep(args.intervalo)
            if (
                args.detener_si_reintento_falla
                and intentos[-1]["http"] is not None
                and intentos[-1]["http"] >= 500
            ):
                print("Detengo la serie: el reintento también falló.", flush=True)
                break

    return crear_reporte(args, resultados)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:8181/api/v1/sessions/generate")
    parser.add_argument("--consultas", type=int, default=20)
    parser.add_argument("--intervalo", type=float, default=15)
    parser.add_argument("--timeout", type=float, default=180)
    parser.add_argument("--reintentos", type=int, default=1)
    parser.add_argument("--espera-reintento", type=float, default=180)
    parser.add_argument("--detener-si-reintento-falla", action="store_true")
    parser.add_argument("--salida", type=Path, required=True)
    args = parser.parse_args()
    try:
        reporte = medir(args)
    except KeyboardInterrupt:
        print(f"Corrida interrumpida; se conserva el parcial: {args.salida}")
        raise SystemExit(130)
    args.salida.parent.mkdir(parents=True, exist_ok=True)
    args.salida.write_text(json.dumps(reporte, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(reporte["resumen"], ensure_ascii=False))
    print(f"Reporte: {args.salida}")


if __name__ == "__main__":
    main()
