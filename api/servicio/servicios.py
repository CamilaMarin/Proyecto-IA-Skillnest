"""Servicios de aplicación para sesiones y progreso.

La capa HTTP vive en ``main.py``; este módulo coordina componentes existentes
de ``src/rhythmmentor`` y mantiene SQLite como fuente del historial local.
"""

from __future__ import annotations

import json
import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

from .esquemas import SesionGenerada

from src.rhythmmentor.rag.servicio_rag import RAIZ, crear_servicio_desde_entorno
from src.rhythmmentor.sessions.repositorio_sesiones import RepositorioSesiones


RUTA_FEEDBACK = Path(os.getenv("RHYTHMENTOR_DB_PATH", RAIZ / "data" / "sesiones.db"))


class RepositorioProgreso:
    """Persistencia de autoevaluaciones asociadas a sesiones guardadas."""

    def __init__(self, ruta_db: str | Path = RUTA_FEEDBACK):
        self.ruta_db = Path(ruta_db)

    @contextmanager
    def _conexion(self):
        self.ruta_db.parent.mkdir(parents=True, exist_ok=True)
        conexion = sqlite3.connect(self.ruta_db)
        conexion.row_factory = sqlite3.Row
        conexion.execute(
            """CREATE TABLE IF NOT EXISTS feedback (
                id TEXT PRIMARY KEY,
                session_id TEXT NOT NULL REFERENCES sesiones(id),
                creado_en TEXT NOT NULL,
                completada INTEGER NOT NULL CHECK (completada IN (0, 1)),
                dificultad_percibida INTEGER NOT NULL CHECK (dificultad_percibida BETWEEN 1 AND 5),
                comentario TEXT
            )"""
        )
        try:
            yield conexion
            conexion.commit()
        except Exception:
            conexion.rollback()
            raise
        finally:
            conexion.close()

    def registrar(self, session_id: str, *, completada: bool, dificultad_percibida: int, comentario: str | None):
        from datetime import datetime, timezone
        from uuid import uuid4

        with self._conexion() as conexion:
            existe = conexion.execute("SELECT 1 FROM sesiones WHERE id = ?", (session_id,)).fetchone()
            if not existe:
                raise KeyError(session_id)
            feedback_id = str(uuid4())
            creado_en = datetime.now(timezone.utc).isoformat()
            conexion.execute(
                "INSERT INTO feedback VALUES (?, ?, ?, ?, ?, ?)",
                (feedback_id, session_id, creado_en, int(completada), dificultad_percibida, comentario),
            )
        return {
            "id": feedback_id,
            "session_id": session_id,
            "creado_en": creado_en,
            "completada": completada,
            "dificultad_percibida": dificultad_percibida,
            "comentario": comentario,
        }

    def recientes(self, limite: int = 3) -> list[dict]:
        with self._conexion() as conexion:
            filas = conexion.execute(
                """SELECT f.*, s.nivel, s.objetivo, s.tempo_inicial_bpm,
                          s.duracion_total_minutos
                   FROM feedback f JOIN sesiones s ON s.id = f.session_id
                   ORDER BY f.creado_en DESC, f.id DESC LIMIT ?""",
                (limite,),
            ).fetchall()
        return [dict(fila) | {"completada": bool(fila["completada"])} for fila in filas]


class ServicioGeneracion:
    """Genera vistas previas con contexto RAG y progreso reciente."""

    def __init__(self, rag, modelo, progreso: RepositorioProgreso):
        self.rag = rag
        self.modelo = modelo.with_structured_output(SesionGenerada)
        self.progreso = progreso

    def generar(self, solicitud: dict) -> dict:
        historial = self.progreso.recientes(3)
        consulta = f"{solicitud['nivel']}: {solicitud['objetivo']}"
        recuperacion = self.rag.consultar(consulta, k=3)
        fuentes = recuperacion.get("fuentes", {})
        contexto_progreso = [
            {
                "objetivo": item["objetivo"],
                "completada": item["completada"],
                "dificultad_percibida": item["dificultad_percibida"],
                "tempo_inicial_bpm": item["tempo_inicial_bpm"],
            }
            for item in historial
        ]
        prompt = f"""Diseña una sesión segura y gradual de práctica de batería.
Devuelve ejercicios cuyas duraciones sean enteros positivos y sumen exactamente
{solicitud['duracion_total_minutos']} minutos. Respeta nivel, objetivo y BPM.
Si una autoevaluación reciente del mismo objetivo tiene dificultad 4 o 5 y la
sesión asociada usó un tempo, conserva el objetivo y recomienda un tempo igual
o menor al de esa sesión.
Cada ejercicio puede incluir un patrón opcional de un compás 4/4 con 16 pasos,
instrumentos hi_hat, snare y kick. Usa pasos entre 0 y 15. No inventes fuentes.
Utiliza el contexto recuperado solo como apoyo; si está vacío, indícalo en respuesta.

Solicitud: {json.dumps(solicitud, ensure_ascii=False)}
Contexto recuperado: {json.dumps(recuperacion, ensure_ascii=False, default=str)}
Hasta tres autoevaluaciones recientes: {json.dumps(contexto_progreso, ensure_ascii=False)}
"""
        generado = self.modelo.invoke(prompt)
        resultado = generado.model_dump()
        ejercicios = resultado.get("ejercicios", [])
        if not ejercicios or sum(item["duracion_minutos"] for item in ejercicios) != solicitud["duracion_total_minutos"]:
            raise ValueError("La generación no respetó la duración total solicitada.")
        previas_mismo_objetivo = [
            item for item in historial
            if item["objetivo"].strip().casefold() == solicitud["objetivo"].strip().casefold()
            and item["dificultad_percibida"] >= 4
            and item["tempo_inicial_bpm"]
        ]
        if previas_mismo_objetivo:
            tempo_maximo = previas_mismo_objetivo[0]["tempo_inicial_bpm"]
            propuesto = resultado.get("tempo_inicial_bpm") or tempo_maximo
            resultado["tempo_inicial_bpm"] = min(propuesto, tempo_maximo)
            for ejercicio in ejercicios:
                tempo = ejercicio.get("tempo_bpm")
                if tempo is not None:
                    ejercicio["tempo_bpm"] = min(tempo, tempo_maximo)
                patron = ejercicio.get("patron")
                if patron:
                    patron["bpm"] = min(patron["bpm"], tempo_maximo)
        resultado.update(solicitud)
        if previas_mismo_objetivo:
            resultado["tempo_inicial_bpm"] = min(
                solicitud.get("tempo_inicial_bpm") or tempo_maximo,
                tempo_maximo,
            )
        resultado["fuentes"] = fuentes
        resultado["progreso_considerado"] = len(historial)
        if not fuentes:
            abstencion = recuperacion.get("respuesta", "No encuentro información de respaldo en las fuentes disponibles.")
            respuesta = resultado.get("respuesta", "")
            if abstencion not in respuesta:
                resultado["respuesta"] = f"{respuesta}\n\n{abstencion}".strip()
        return resultado


class ContenedorServicios:
    """Inicialización diferida de conexiones/modelos para facilitar despliegue."""

    def __init__(self):
        self.sesiones = RepositorioSesiones(RUTA_FEEDBACK)
        self.progreso = RepositorioProgreso(RUTA_FEEDBACK)
        self._generacion: ServicioGeneracion | None = None

    def preparar_db(self):
        """Inicializa el esquema de sesiones antes de consultar progreso."""
        self.sesiones.listar_sesiones()

    def generacion(self) -> ServicioGeneracion:
        if self._generacion is None:
            self.preparar_db()
            load_dotenv(RAIZ / ".env")
            api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
            if not api_key:
                raise RuntimeError("Falta GEMINI_API_KEY o GOOGLE_API_KEY.")
            rag = crear_servicio_desde_entorno()
            modelo = ChatGoogleGenerativeAI(
                model=os.getenv("RHYTHMENTOR_CHAT_MODEL", "gemini-3.5-flash-lite"),
                google_api_key=api_key,
            )
            self._generacion = ServicioGeneracion(rag, modelo, self.progreso)
        return self._generacion


servicios = ContenedorServicios()

