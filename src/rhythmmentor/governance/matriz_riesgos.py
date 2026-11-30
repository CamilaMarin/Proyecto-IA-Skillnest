"""Matriz de riesgos de RhythmMentor para el Core del Bloque 32."""
import json
from pathlib import Path


RAIZ = Path(__file__).resolve().parents[3]
DOCS = RAIZ / "docs" / "gates" / "gate2"

# Estimaciones cualitativas del riesgo actual, no frecuencias medidas.
RIESGOS = [
    {
        "id": "R1",
        "riesgo": "Un documento recuperado contiene una instrucción de inyección que intenta cambiar el comportamiento del RAG.",
        "probabilidad": 3,
        "impacto": 3,
        "justificacion": "El corpus incorpora texto de distintas fuentes y el filtro detecta patrones conocidos, pero no todos los ataques posibles (P=3). Si un ataque pasa, el RAG produce texto y no ejecuta herramientas de escritura; una respuesta desviada aún podría influir en la práctica (I=3).",
        "mitigacion": "Separación entre prompt y contexto, escape de delimitadores y descarte de documentos con patrones detectados (Bloque 31; src/rhythmmentor/rag/prevencion_prompt_inyection.py).",
        "supervision": "Ante una detección, el servicio no genera respuesta; la persona responsable revisa la fuente antes de corregirla o reindexarla.",
        "responsable": "Camila, responsable del proyecto y del corpus.",
        "evidencia": "tests/test_prevencion_prompt_inyection.py y eventos de filtro del servicio RAG.",
        "estado": "Filtro integrado. La cobertura es por patrones; no demuestra resistencia a todas las inyecciones.",
        "nota_revision": "La revisión externa considera razonable reducir I de 4 a 3 porque el RAG no ejecuta escrituras. Pregunta pendiente: confirmar quién puede modificar el corpus y revisar cambios antes de indexarlos.",
    },
    {
        "id": "R2",
        "riesgo": "Una respuesta RAG presenta como hecho una recomendación musical que el corpus no respalda o cuya cita no prueba la afirmación.",
        "probabilidad": 4,
        "impacto": 3,
        "justificacion": "El validador comprueba IDs de citas, no que cada fuente respalde semánticamente la afirmación; la evaluación disponible revisó formato y tono, no exactitud musical (P=4, estimación conservadora). I=3 es provisional: se asume que el efecto observado sería una práctica poco útil; falta una valoración experta de posibles daños o malos hábitos.",
        "mitigacion": "Abstención ante falta de evidencia y retención de respuestas con citas ausentes o desconocidas (Bloque 26; src/rhythmmentor/rag/servicio_rag.py).",
        "supervision": "Antes de aceptar una nueva versión del prompt, una persona revisa las respuestas y sus fuentes en el conjunto de evaluación; los casos no verificados se mantienen como tales.",
        "responsable": "Camila, responsable funcional. La revisión musical por una persona con experiencia en batería sigue pendiente.",
        "evidencia": "tests/test_servicio_rag.py y docs/evaluations/rag/evaluacion_respuestas_rag_rhythmmentor_resultados.json.",
        "estado": "Validación estructural de citas integrada; revisión semántica y validación por baterista pendientes.",
        "nota_revision": "La revisión externa sugirió P=4 e I=3. Si una persona con experiencia en batería considera plausible una lesión o un mal hábito difícil de corregir, cambiar I a 4 elevaría el riesgo a CRÍTICO (16). El reporte de 20 casos con 0 fallos de formato/tono no mide exactitud factual ni musical.",
    },
    {
        "id": "R3",
        "riesgo": "Una sesión propuesta no respeta el nivel, objetivo, tiempo disponible o tempo declarado por la persona.",
        "probabilidad": 3,
        "impacto": 3,
        "justificacion": "El agente recibe esos datos en lenguaje natural y puede proponer ejercicios; la herramienta valida la suma de duraciones, pero no la pertinencia musical completa.",
        "mitigacion": "El prompt instruye a conservar los requisitos, la herramienta valida la suma de tiempos y el esquema restringe campos/duraciones (src/rhythmmentor/agents/agente_con_memoria.py y src/rhythmmentor/agents/herramientas_rhythmmentor.py).",
        "supervision": "La persona revisa la propuesta y sus datos antes de practicar o guardarla; ante discrepancia, corrige la sesión y no la guarda.",
        "responsable": "Camila, responsable funcional; la persona usuaria revisa su propuesta antes de practicar.",
        "evidencia": "tests/test_guardar_sesion_hitl.py y tests/test_repositorio_sesiones.py.",
        "estado": "Validaciones estructurales integradas. No hay evaluación automática de dificultad o calidad musical.",
        "nota_revision": "Se mantiene 3×3. La revisión externa observó que nivel, objetivo y tempo dependen principalmente del prompt; separar esos modos de fallo será útil si luego tienen controles o evidencia distintos.",
    },
    {
        "id": "R4",
        "riesgo": "El agente guarda una sesión persistente sin que la persona haya revisado y aprobado exactamente ese contenido.",
        "probabilidad": 2,
        "impacto": 3,
        "justificacion": "El guardado exige solicitud explícita, confirmación y pasa por pruebas de rechazo/timeout (P=2). El registro local es corregible mediante una operación separada, aunque la eliminación no está expuesta al agente; aprobar sin leer puede dejar una sesión no deseada (I=3).",
        "mitigacion": "La herramienta exige solicitud explícita, muestra el resumen y solo guarda ante confirmación afirmativa; rechazo, falta de TTY y timeout deniegan la operación (src/rhythmmentor/agents/herramientas_rhythmmentor.py).",
        "supervision": "Aprobación en consola después de revisar nivel, objetivo, tiempo, tempo y ejercicios. Si algo no coincide, rechazar y volver a generar.",
        "responsable": "La persona que solicita el guardado; Camila para las pruebas y validación del prototipo.",
        "evidencia": "tests/test_guardar_sesion_hitl.py: aprobación, rechazo, timeout y duraciones inválidas.",
        "estado": "Control integrado y probado con repositorio temporal; borrar una sesión ya guardada requiere acción separada.",
        "nota_revision": "Se acepta provisionalmente el cambio externo de 3×4 a 2×3. El código presenta y persiste los mismos argumentos; queda como mejora una prueba que compare explícitamente el resumen aprobado con el registro leído desde SQLite.",
    },
    {
        "id": "R5",
        "riesgo": "Las trazas del agente exponen consultas o datos de práctica que la persona compartió.",
        "probabilidad": 2,
        "impacto": 2,
        "justificacion": "El formato original podía escribir texto completo y el archivo histórico estuvo rastreado por Git. La responsable del proyecto confirma que contenía solo sesiones de prueba; bajo el supuesto de que eran datos sintéticos y sin identificadores reales, la posibilidad de exposición dañina y su impacto son bajos (P=2, I=2).",
        "mitigacion": "Registrar únicamente ID seudonimizado de sesión, nombres de herramientas, claves/tipos/tamaños de argumentos y longitudes; no guardar texto de usuario, respuestas ni observaciones (Bloque 31; src/rhythmmentor/agents/agente_con_memoria.py).",
        "supervision": "El custodio revisa una muestra de las nuevas trazas durante validación y antes de compartir/exportar logs; eliminar o restringir archivos históricos que contengan texto crudo.",
        "responsable": "Camila, responsable de custodia de datos y trazas del prototipo.",
        "evidencia": "tests/test_agente_con_memoria.py verifica que textos de consulta, argumento, observación y respuesta no aparecen en la traza.",
        "estado": "Minimización nueva implementada y regla de .gitignore añadida. La eliminación del log del índice está preparada (D en git status), aún falta confirmarla en un commit; los commits anteriores conservan el archivo.",
        "nota_revision": "Se ajusta de 3×3 a 2×2 con la información de la responsable: el log contenía sesiones de prueba. Esta valoración supone datos sintéticos sin información personal. Si las pruebas incluían datos reales o identificables, subir I a 3 o más. La eliminación del índice está preparada; el historial de commits anteriores aún conserva el archivo.",
    },
    {
        "id": "R6",
        "riesgo": "Una modificación del prompt RAG cambia restricciones y se activa sin que se revise la versión exacta.",
        "probabilidad": 2,
        "impacto": 4,
        "justificacion": "El flujo con huella, diff, pausa y registro reduce la probabilidad de una activación no revisada (P=2). El puntero local podría editarse por fuera del flujo y un prompt debilitado afectaría respuestas RAG; el cambio es local y reversible y los controles de citas/filtro también viven en código (I=4).",
        "mitigacion": "Versiones con SHA-256, diff revisable, interrupt antes de activar y bitácora de aprobación/rechazo (Bloque 32; src/rhythmmentor/prompts/versiones.py y src/rhythmmentor/governance/flujo_versionado_prompt.py).",
        "supervision": "El responsable funcional compara el diff y aprueba o rechaza la huella propuesta; una huella distinta de la revisada no se puede aprobar.",
        "responsable": "Camila, responsable funcional y de versiones de prompt.",
        "evidencia": "tests/test_versionado_prompt_langgraph.py y docs/prompts/decisiones.jsonl.",
        "estado": "Caminos locales de aprobación y rechazo implementados; el checkpointer es InMemorySaver y no es un control durable de producción.",
        "nota_revision": "Se acepta provisionalmente el cambio externo de I=5 a I=4. No se asigna riesgo por el reinicio de InMemorySaver: una interrupción pendiente se pierde y no activa la versión automáticamente.",
    },
]


def puntaje_riesgo(probabilidad: int, impacto: int) -> int:
    """Multiplica probabilidad e impacto, ambos enteros del 1 al 5."""
    if any(type(valor) is not int or not 1 <= valor <= 5 for valor in (probabilidad, impacto)):
        raise ValueError("Probabilidad e impacto deben ser enteros entre 1 y 5.")
    return probabilidad * impacto


def categoria_riesgo(puntaje: int) -> str:
    if type(puntaje) is not int or not 1 <= puntaje <= 25:
        raise ValueError("El puntaje debe ser un entero entre 1 y 25.")
    if puntaje >= 15:
        return "CRITICO"
    if puntaje >= 9:
        return "ALTO"
    if puntaje >= 4:
        return "MEDIO"
    return "BAJO"


def esta_en_el_limite(probabilidad: int, impacto: int) -> bool:
    """Marca si variar P o I en un punto cambia la categoría."""
    actual = categoria_riesgo(puntaje_riesgo(probabilidad, impacto))
    vecinos = (
        (probabilidad + 1, impacto), (probabilidad - 1, impacto),
        (probabilidad, impacto + 1), (probabilidad, impacto - 1),
    )
    return any(
        categoria_riesgo(p * i) != actual
        for p, i in vecinos
        if 1 <= p <= 5 and 1 <= i <= 5
    )


def completar_matriz() -> list[dict]:
    filas = []
    for riesgo in RIESGOS:
        fila = dict(riesgo)
        fila["puntaje"] = puntaje_riesgo(fila["probabilidad"], fila["impacto"])
        fila["categoria"] = categoria_riesgo(fila["puntaje"])
        fila["al_limite"] = esta_en_el_limite(fila["probabilidad"], fila["impacto"])
        filas.append(fila)
    return sorted(filas, key=lambda fila: (-fila["puntaje"], fila["id"]))


def generar_documentacion(filas: list[dict]) -> str:
    lineas = [
        "# Matriz de riesgos de RhythmMentor", "",
        "Los puntajes son estimaciones cualitativas, no probabilidades medidas. P considera los controles técnicos actuales y no descuenta supervisión manual, aunque el rol esté asignado. I estima el efecto creíble en el prototipo local actual, sin suponer la futura API ni acciones económicas. Puntaje = P × I. Umbrales del Bloque 32: BAJO 1–3, MEDIO 4–8, ALTO 9–14, CRÍTICO 15–25.", "",
        "**Anclas de escala usadas en esta revisión:** P=1 rara, 2 improbable, 3 posible, 4 probable, 5 muy frecuente. I=1 mínimo, 2 bajo y recuperable, 3 moderado (por ejemplo, práctica poco útil o exposición limitada), 4 serio, 5 severo o con exposición amplia. Son referencias cualitativas acordadas para comparar filas, no métricas estadísticas.", "",
        "**AL LÍMITE** significa que variar P o I en un punto cambia la categoría. Camila, única integrante actual del proyecto, asume la responsabilidad operativa de corpus, custodia de datos y revisión funcional. La revisión externa fue asistida por Claude el 2026-11-30 y se basó solo en ficha funcional, límites de autonomía y matriz; no inspeccionó código, pruebas ni logs. Sus puntajes son estimaciones provisionales, no auditoría técnica ni revisión humana del curso. La validación por una persona con experiencia en batería sigue pendiente.", "",
        "| ID | Riesgo | P | I | Puntaje | Categoría | Al límite |",
        "|---|---|---:|---:|---:|---|---|",
    ]
    for fila in filas:
        lineas.append(f"| {fila['id']} | {fila['riesgo']} | {fila['probabilidad']} | {fila['impacto']} | {fila['puntaje']} | {fila['categoria']} | {'Sí' if fila['al_limite'] else 'No'} |")
    for fila in filas:
        lineas.extend(["", f"## {fila['id']} — {fila['riesgo']}", ""])
        for campo, etiqueta in (
            ("justificacion", "Justificación"), ("mitigacion", "Mitigación"),
            ("supervision", "Punto de supervisión"), ("responsable", "Responsable"),
            ("evidencia", "Evidencia"), ("estado", "Estado y límites del control"),
            ("nota_revision", "Nota de revisión externa y pendientes"),
        ):
            lineas.extend([f"**{etiqueta}:** {fila[campo]}", ""])
    return "\n".join(lineas).rstrip() + "\n"


def main() -> None:
    filas = completar_matriz()
    DOCS.mkdir(parents=True, exist_ok=True)
    (DOCS / "matriz_riesgos.md").write_text(generar_documentacion(filas), encoding="utf-8")
    (DOCS / "matriz_riesgos.json").write_text(
        json.dumps(filas, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    for fila in filas:
        marca = " — AL LÍMITE: revisar con otra persona" if fila["al_limite"] else ""
        print(f"{fila['categoria']:8} ({fila['puntaje']:2}) {fila['id']} — {fila['riesgo']}{marca}")


if __name__ == "__main__":
    main()
