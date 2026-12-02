"""Ejecuta los casos compartidos contra una API RhythmMentor ya levantada."""

import os
import sys

import httpx2

try:
    from .casos import CASOS, ejecutar_caso
except ImportError:  # Permite `python api/cliente_externo.py` desde la raíz.
    from casos import CASOS, ejecutar_caso


BASE_URL = os.getenv("RHYTHMENTOR_API_URL", "http://127.0.0.1:8000")


def ejecutar(base_url: str = BASE_URL) -> tuple[int, int]:
    correctos = 0
    with httpx2.Client(base_url=base_url, timeout=60) as cliente:
        for caso in CASOS:
            try:
                ok, estado, cuerpo = ejecutar_caso(cliente, caso)
            except httpx2.RequestError as error:
                print(f"{caso['id']} ERROR ({type(error).__name__})")
                continue
            correctos += int(ok)
            detalle = "PASA" if ok else f"FALLA; HTTP {estado}; {cuerpo[:180]}"
            print(f"{caso['id']} {caso['metodo']} {caso['ruta']}: {detalle}")
    return correctos, len(CASOS)


if __name__ == "__main__":
    aprobados, total = ejecutar(sys.argv[1] if len(sys.argv) > 1 else BASE_URL)
    print(f"Resultado: {aprobados}/{total} casos")
    sys.exit(0 if aprobados == total else 1)
