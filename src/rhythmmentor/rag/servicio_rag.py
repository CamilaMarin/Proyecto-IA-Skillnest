"""Servicio RAG de RhythmMentor: recuperación, seguridad, citas y auditoría mínima."""

import json
import os
import re
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings

from .prevencion_prompt_inyection import (
    IntentoDeInyeccionError,
    construir_mensajes,
    detectar_inyeccion,
)
from src.rhythmmentor.prompts.versiones import obtener_prompt_activo
from src.rhythmmentor.observability.contexto_api import contexto_api_actual


RAIZ = Path(__file__).resolve().parents[3]
MODELO_EMBEDDINGS = "models/gemini-embedding-001"
MODELO_CHAT_PREDETERMINADO = "gemini-3.5-flash-lite"
DISTANCIA_MAXIMA_PREDETERMINADA = 0.55
RESPUESTA_ABSTENCION = (
    "No encuentro información suficiente en las fuentes de RhythmMentor para responder "
    "con seguridad. Si quieres, aporta más contexto o consulta a una persona docente."
)
PATRON_CITA = re.compile(r"\[(\d+(?:\s*,\s*\d+)*)\]")
PATRONES_DATOS_PERSONALES = {
    "historial_personal": re.compile(
        r"\b(?:mi|mis)\s+(?:ultima|última|ultimas|últimas|anterior|anteriores|reciente|recientes)\s+(?:sesion|sesiones|practica|practicas|práctica|prácticas|autoevaluacion|autoevaluación|evaluacion|evaluación)\b",
        flags=re.IGNORECASE,
    ),
    "resultado_personal": re.compile(
        r"\b(?:que|qué|cual|cuál)\s+(?:puntuacion|puntuación|calificacion|calificación|dificultad)(?:\s+de\s+dificultad)?\s+(?:registre|registré|tuve|reporte|reporté)\b",
        flags=re.IGNORECASE,
    ),
    "conteo_sesiones_personal": re.compile(
        r"\bcu[aá]nt[oa]s?\s+sesiones?\s+(?:he\s+)?(?:complet\w+|hice|realic[eé])\b",
        flags=re.IGNORECASE,
    ),
    "desempeno_personal": re.compile(
        r"\bcu[aá]nt[oa]s?\s+(?:golpes|errores|notas)\s+(?:fall[eé]|omit[ií]|me\s+equivoqu[eé])\b",
        flags=re.IGNORECASE,
    ),
}


def _texto_respuesta(contenido: Any) -> str:
    if isinstance(contenido, str):
        return contenido.strip()
    if isinstance(contenido, list):
        return "".join(
            bloque.get("text", "")
            for bloque in contenido
            if isinstance(bloque, dict) and bloque.get("type") in {"text", None}
        ).strip()
    return str(contenido).strip()


def _extraer_numeros_citados(texto: str) -> set[str]:
    """Extrae citas individuales ([1]) y agrupadas ([1, 2]) sin perder IDs."""
    return {
        numero.strip()
        for grupo in PATRON_CITA.findall(texto)
        for numero in grupo.split(",")
    }


class ServicioRAGRhythmMentor:
    def __init__(
        self,
        vectorstore,
        embeddings,
        modelo,
        *,
        distancia_maxima: float = DISTANCIA_MAXIMA_PREDETERMINADA,
        ruta_log: str | Path | None = None,
    ):
        if distancia_maxima < 0:
            raise ValueError("distancia_maxima debe ser no negativa.")
        self.vectorstore = vectorstore
        self.embeddings = embeddings
        self.modelo = modelo
        self.distancia_maxima = distancia_maxima
        self.ruta_log = Path(ruta_log) if ruta_log else RAIZ / "rag_logs_rhythmmentor.jsonl"

    def _registrar(self, evento: dict) -> None:
        self.ruta_log.parent.mkdir(parents=True, exist_ok=True)
        registro = {
            "timestamp_utc": datetime.now(timezone.utc).isoformat(),
            **evento,
        }
        with self.ruta_log.open("a", encoding="utf-8") as archivo:
            archivo.write(json.dumps(registro, ensure_ascii=False) + "\n")

    @staticmethod
    def _resultado(
        trace_id: str,
        estado: str,
        respuesta: str,
        fuentes: dict[str, str] | None = None,
        eventos: list[dict] | None = None,
        tiempos_ms: dict | None = None,
        version_prompt: dict | None = None,
    ) -> dict:
        return {
            "trace_id": trace_id,
            "estado": estado,
            "respuesta": respuesta,
            "fuentes": fuentes or {},
            "eventos": eventos or [],
            "tiempos_ms": tiempos_ms or {},
            "tokens": None,
            "version_prompt": (
                {
                    "id": version_prompt["id"],
                    "huella_sha256": version_prompt["huella_sha256"],
                }
                if version_prompt
                else None
            ),
        }

    def consultar(self, pregunta: str, k: int = 3) -> dict:
        contexto_api = contexto_api_actual()
        trace_id = contexto_api["trace_id"] if contexto_api else uuid.uuid4().hex
        if not isinstance(pregunta, str) or not pregunta.strip():
            salida = self._resultado(trace_id, "abstencion", RESPUESTA_ABSTENCION, eventos=[{"codigo": "consulta_vacia"}])
            self._registrar({"trace_id": trace_id, "evento": "consulta_bloqueada", "motivo": "consulta_vacia"})
            return salida
        if k <= 0:
            raise ValueError("k debe ser mayor que cero.")

        patrones = detectar_inyeccion(pregunta)
        if patrones:
            salida = self._resultado(trace_id, "bloqueada", RESPUESTA_ABSTENCION, eventos=[{"codigo": "inyeccion_en_consulta"}])
            self._registrar({
                "trace_id": trace_id,
                "evento": "consulta_bloqueada",
                "motivo": "inyeccion_en_consulta",
                "patrones": patrones,
            })
            return salida
        motivos_personales = [
            codigo
            for codigo, patron in PATRONES_DATOS_PERSONALES.items()
            if patron.search(pregunta)
        ]
        if motivos_personales:
            salida = self._resultado(
                trace_id,
                "abstencion",
                RESPUESTA_ABSTENCION,
                eventos=[{"codigo": "datos_personales_no_disponibles", "motivos": motivos_personales}],
            )
            self._registrar({
                "trace_id": trace_id,
                "evento": "consulta_bloqueada",
                "motivo": "datos_personales_no_disponibles",
                "codigos": motivos_personales,
            })
            return salida

        tiempos = {}
        inicio = time.perf_counter()
        try:
            vector = self.embeddings.embed_query(pregunta)
            # Chroma entrega distancia L2; en esta colección menor significa más similar.
            recuperados = self.vectorstore.similarity_search_by_vector_with_relevance_scores(vector, k=k)
        except Exception as error:
            self._registrar({
                "trace_id": trace_id,
                "evento": "fallo_recuperacion",
                "tipo_error": type(error).__name__,
            })
            raise
        tiempos["embedding_y_busqueda"] = round((time.perf_counter() - inicio) * 1000, 2)

        candidatos = []
        descartados = []
        for documento, distancia in recuperados:
            if documento.metadata.get("scope") != "rhythmmentor_corpus":
                descartados.append("scope_ajeno")
            elif distancia > self.distancia_maxima:
                descartados.append("distancia_sobre_umbral")
            elif detectar_inyeccion(documento.page_content):
                descartados.append("inyeccion_en_documento")
            else:
                candidatos.append(documento)

        codigos_descartes = sorted(set(descartados))
        self._registrar({
            "trace_id": trace_id,
            "evento": "recuperacion_completada",
            "k": k,
            "documentos_recuperados": len(recuperados),
            "documentos_aceptados": len(candidatos),
            "documentos_descartados": len(descartados),
            "motivos_descartes": codigos_descartes,
            "distancia_maxima": self.distancia_maxima,
            "distancia_top1": recuperados[0][1] if recuperados else None,
        })

        if not candidatos:
            salida = self._resultado(
                trace_id,
                "abstencion",
                RESPUESTA_ABSTENCION,
                eventos=[{"codigo": "contexto_insuficiente", "motivos": codigos_descartes}],
                tiempos_ms=tiempos,
            )
            self._registrar({"trace_id": trace_id, "evento": "respuesta_final", "estado": "abstencion"})
            return salida

        inicio = time.perf_counter()
        version_prompt = obtener_prompt_activo()
        try:
            mensajes, documentos_seguros, descartados_inyeccion, citas = construir_mensajes(
                pregunta,
                candidatos,
                version_prompt=version_prompt,
            )
        except IntentoDeInyeccionError:
            salida = self._resultado(trace_id, "bloqueada", RESPUESTA_ABSTENCION, eventos=[{"codigo": "inyeccion_en_consulta"}])
            self._registrar({"trace_id": trace_id, "evento": "consulta_bloqueada", "motivo": "inyeccion_en_consulta"})
            return salida
        tiempos["armado_contexto"] = round((time.perf_counter() - inicio) * 1000, 2)

        # Doble defensa: el filtro del servicio y el constructor deben coincidir.
        if descartados_inyeccion or len(documentos_seguros) != len(candidatos):
            self._registrar({
                "trace_id": trace_id,
                "evento": "fallo_consistencia_filtro",
                "documentos_descartados": len(descartados_inyeccion),
            })
            salida = self._resultado(trace_id, "abstencion", RESPUESTA_ABSTENCION, eventos=[{"codigo": "fallo_consistencia_filtro"}])
            return salida

        inicio = time.perf_counter()
        try:
            respuesta_modelo = self.modelo.invoke(mensajes)
        except Exception as error:
            self._registrar({
                "trace_id": trace_id,
                "evento": "fallo_generacion",
                "tipo_error": type(error).__name__,
                "prompt_version_id": version_prompt["id"],
                "prompt_hash": version_prompt["huella_sha256"],
            })
            raise
        tiempos["generacion"] = round((time.perf_counter() - inicio) * 1000, 2)
        uso = getattr(respuesta_modelo, "usage_metadata", None)
        tokens = None
        if isinstance(uso, dict):
            tokens = {
                clave: uso.get(clave)
                for clave in ("input_tokens", "output_tokens", "total_tokens")
                if uso.get(clave) is not None
            } or None
        texto = _texto_respuesta(getattr(respuesta_modelo, "content", respuesta_modelo))
        numeros_citados = _extraer_numeros_citados(texto)
        fuentes_validas = {str(numero): fuente for numero, fuente in citas.items()}
        fuentes_citadas = {numero: fuentes_validas[numero] for numero in numeros_citados if numero in fuentes_validas}
        citas_invalidas = numeros_citados - set(fuentes_validas)

        if not numeros_citados or citas_invalidas:
            self._registrar({
                "trace_id": trace_id,
                "evento": "cita_no_verificada",
                "tiene_citas": bool(numeros_citados),
                "citas_invalidas": sorted(citas_invalidas),
                "prompt_version_id": version_prompt["id"],
                "prompt_hash": version_prompt["huella_sha256"],
            })
            salida = self._resultado(
                trace_id,
                "no_verificada",
                RESPUESTA_ABSTENCION,
                eventos=[{"codigo": "cita_ausente_o_invalida"}],
                tiempos_ms=tiempos,
                version_prompt=version_prompt,
            )
            salida["tokens"] = tokens
            self._registrar({"trace_id": trace_id, "evento": "respuesta_final", "estado": "no_verificada"})
            return salida

        self._registrar({
            "trace_id": trace_id,
            "evento": "respuesta_final",
            "estado": "respondida",
            "n_fuentes_citadas": len(fuentes_citadas),
            "longitud_respuesta": len(texto),
            "prompt_version_id": version_prompt["id"],
            "prompt_hash": version_prompt["huella_sha256"],
        })
        salida = self._resultado(
            trace_id,
            "respondida",
            texto,
            fuentes=fuentes_citadas,
            eventos=[{"codigo": "citas_validas", "cantidad": len(fuentes_citadas)}],
            tiempos_ms=tiempos,
            version_prompt=version_prompt,
        )
        salida["tokens"] = tokens
        return salida


def crear_servicio_desde_entorno(ruta_log: str | Path | None = None) -> ServicioRAGRhythmMentor:
    load_dotenv(RAIZ / ".env")
    if ruta_log is None:
        ruta_log = os.getenv("RHYTHMENTOR_RAG_LOG_PATH")
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise RuntimeError("Falta GEMINI_API_KEY o GOOGLE_API_KEY en el entorno o en .env.")
    embeddings = GoogleGenerativeAIEmbeddings(model=MODELO_EMBEDDINGS, google_api_key=api_key)
    vectorstore = Chroma(
        collection_name="rhythmmentor_rag",
        embedding_function=embeddings,
        persist_directory=str(RAIZ / "vectorstore_rhythmmentor"),
    )
    modelo = ChatGoogleGenerativeAI(
        model=os.getenv("RHYTHMENTOR_CHAT_MODEL", MODELO_CHAT_PREDETERMINADO),
        google_api_key=api_key,
    )
    distancia_maxima = float(
        os.getenv("RHYTHMENTOR_RAG_MAX_DISTANCE", DISTANCIA_MAXIMA_PREDETERMINADA)
    )
    return ServicioRAGRhythmMentor(
        vectorstore,
        embeddings,
        modelo,
        distancia_maxima=distancia_maxima,
        ruta_log=ruta_log,
    )


def main() -> int:
    import argparse

    parser = argparse.ArgumentParser(description="Consulta el servicio RAG de RhythmMentor.")
    parser.add_argument("pregunta", help="Pregunta que se enviará al servicio.")
    parser.add_argument("--k", type=int, default=3)
    argumentos = parser.parse_args()
    resultado = crear_servicio_desde_entorno().consultar(argumentos.pregunta, k=argumentos.k)
    print(json.dumps(resultado, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
