"""Comprueba la cobertura y guarda el resultado real de las peticiones."""

import json
import sys
from datetime import date
from pathlib import Path

import httpx2

try:
    from .casos import CASOS, ejecutar_caso
    from .cliente_externo import BASE_URL
except ImportError:  # Permite `python api/registrar_pruebas.py` desde la raíz.
    from casos import CASOS, ejecutar_caso
    from cliente_externo import BASE_URL

RUTA = Path(__file__).resolve().parent / "docs" / "registro_pruebas.md"


def verificar_cobertura(casos):
    validos = [caso for caso in casos if caso["id"].startswith("V-")]
    invalidos = [caso for caso in casos if caso["id"].startswith("I-")]
    errores = []
    if len(validos) < 3:
        errores.append(f"Hay {len(validos)} casos válidos y se piden al menos 3.")
    if len(invalidos) < 5:
        errores.append(f"Hay {len(invalidos)} casos inválidos y se piden al menos 5.")
    for estado in sorted({404, 405, 422} - {caso["estado"] for caso in invalidos}):
        errores.append(f"Ningún caso inválido espera el estado {estado}.")
    rutas_validas = {
        (caso["metodo"], caso["ruta"].split("?", 1)[0])
        for caso in validos
    }
    requeridas = {
        ("GET", "/api/v1/health"),
        ("POST", "/api/v1/sessions/generate"),
        ("POST", "/api/v1/sessions"),
        ("GET", "/api/v1/sessions"),
        ("POST", "/api/v1/sessions/{session_id}/feedback"),
        ("GET", "/api/v1/progress"),
    }
    for metodo, ruta in sorted(requeridas - rutas_validas):
        errores.append(f"Falta un caso válido para {metodo} {ruta}.")
    if not any("abstención" in caso["descripcion"].lower() and '"fuentes":{}' in caso["contiene"] for caso in validos):
        errores.append("Falta un caso válido de abstención con fuentes vacías.")
    return errores


def describir(caso):
    cuerpo = caso.get("contenido")
    if "json" in caso:
        cuerpo = json.dumps(caso["json"], ensure_ascii=False)
    peticion = f"{caso['metodo']} {caso['ruta']}"
    if cuerpo is not None:
        resumen = cuerpo if len(cuerpo) <= 90 else cuerpo[:87] + "..."
        peticion += f" {resumen}"
    return peticion


def registrar(base_url: str) -> tuple[int, int]:
    filas = []
    cumplidos = 0
    with httpx2.Client(base_url=base_url, timeout=60) as cliente:
        for caso in CASOS:
            try:
                ok, estado, cuerpo = ejecutar_caso(cliente, caso)
            except httpx2.RequestError as error:
                ok, estado, cuerpo = False, "ERROR", type(error).__name__
            cumplidos += int(ok)
            filas.append(
                (
                    caso["id"], caso["descripcion"], describir(caso),
                    caso["estado"], estado, "PASA" if ok else f"FALLA: {cuerpo[:160]}",
                )
            )

    lineas = [
        "# Registro de pruebas de la API",
        "",
        f"- Fecha: {date.today().isoformat()}",
        f"- Servicio probado: {base_url} (cliente HTTP: httpx2)",
        f"- Resultado: {cumplidos} de {len(filas)} casos cumplidos",
        "",
        "| Caso | Descripción | Petición | Esperado | Obtenido | Resultado |",
        "|---|---|---|---:|---:|---|",
    ]
    for fila in filas:
        celdas = [str(celda).replace("|", r"\|").replace("\n", " ") for celda in fila]
        lineas.append("| " + " | ".join(celdas) + " |")

    RUTA.parent.mkdir(parents=True, exist_ok=True)
    RUTA.write_text("\n".join(lineas) + "\n", encoding="utf-8")
    return cumplidos, len(filas)


if __name__ == "__main__":
    base = sys.argv[1] if len(sys.argv) > 1 else BASE_URL
    errores = verificar_cobertura(CASOS)
    if errores:
        for error in errores:
            print(f"ERROR: {error}")
        sys.exit(1)
    try:
        cumplidos, total = registrar(base)
    except httpx2.RequestError as exc:
        sys.exit(f"No se completó la conexión a {base} ({type(exc).__name__}).")
    print(f"Registro escrito en api/docs/registro_pruebas.md: {cumplidos} de {total} casos")
    sys.exit(0 if cumplidos == total else 1)
