"""Lectura, huellas y activación controlada de prompts de RhythmMentor."""
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path


RAIZ = Path(__file__).resolve().parent.parent
DIRECTORIO_PROMPTS = RAIZ / "docs" / "prompts"
RUTA_VERSIONES = DIRECTORIO_PROMPTS / "versiones.json"
RUTA_ACTIVA = DIRECTORIO_PROMPTS / "activo.json"
RUTA_DECISIONES = DIRECTORIO_PROMPTS / "decisiones.jsonl"


def calcular_huella(prompt_sistema: str, plantilla_usuario: str) -> str:
    """Calcula SHA-256 determinista del prompt completo, sin datos de ejecución."""
    contenido = json.dumps(
        {
            "prompt_sistema": prompt_sistema,
            "plantilla_usuario": plantilla_usuario,
        },
        ensure_ascii=False,
        sort_keys=True,
        separators=(",", ":"),
    )
    return hashlib.sha256(contenido.encode("utf-8")).hexdigest()


def cargar_versiones() -> dict[str, dict]:
    datos = json.loads(RUTA_VERSIONES.read_text(encoding="utf-8"))
    versiones = {version["id"]: version for version in datos.get("versiones", [])}
    if len(versiones) != len(datos.get("versiones", [])):
        raise ValueError("Hay IDs de versión de prompt duplicados.")
    for version in versiones.values():
        huella = calcular_huella(version["prompt_sistema"], version["plantilla_usuario"])
        if version.get("huella_sha256") != huella:
            raise ValueError(f"La huella no coincide con el texto de {version['id']}.")
    return versiones


def obtener_version(version_id: str) -> dict:
    versiones = cargar_versiones()
    if version_id not in versiones:
        raise KeyError(f"Versión de prompt inexistente: {version_id}")
    return versiones[version_id]


def obtener_prompt_activo() -> dict:
    estado = json.loads(RUTA_ACTIVA.read_text(encoding="utf-8"))
    version = obtener_version(estado["version_id"])
    if estado.get("huella_sha256") != version["huella_sha256"]:
        raise ValueError("La huella del prompt activo no coincide con el registro versionado.")
    return version


def activar_version(version_id: str, huella_esperada: str) -> dict:
    """Actualiza solo el puntero activo después de la aprobación del grafo."""
    version = obtener_version(version_id)
    if version["huella_sha256"] != huella_esperada:
        raise ValueError("La huella propuesta cambió antes de la activación.")
    estado = {"version_id": version_id, "huella_sha256": huella_esperada}
    temporal = RUTA_ACTIVA.with_suffix(".json.tmp")
    temporal.write_text(json.dumps(estado, indent=2) + "\n", encoding="utf-8")
    temporal.replace(RUTA_ACTIVA)
    return {**version, **estado}


def registrar_decision(
    *,
    thread_id: str,
    version_anterior: dict,
    version_propuesta: dict,
    aprobado: bool,
    version_activa: dict,
) -> None:
    """Guarda metadatos de aprobación sin escribir el texto completo del prompt."""
    RUTA_DECISIONES.parent.mkdir(parents=True, exist_ok=True)
    registro = {
        "fecha_utc": datetime.now(timezone.utc).isoformat(),
        "thread_id": thread_id,
        "decision": "aprobado" if aprobado else "rechazado",
        "version_anterior": version_anterior["id"],
        "huella_anterior": version_anterior["huella_sha256"],
        "version_propuesta": version_propuesta["id"],
        "huella_propuesta": version_propuesta["huella_sha256"],
        "version_activa_final": version_activa["id"],
        "huella_activa_final": version_activa["huella_sha256"],
    }
    with RUTA_DECISIONES.open("a", encoding="utf-8") as archivo:
        archivo.write(json.dumps(registro, ensure_ascii=False) + "\n")
