# Matriz de riesgos de RhythmMentor

Los puntajes son estimaciones cualitativas, no probabilidades medidas. P considera los controles técnicos actuales y no descuenta supervisión manual, aunque el rol esté asignado. I estima el efecto creíble en el prototipo local actual, sin suponer la futura API ni acciones económicas. Puntaje = P × I. Umbrales del Bloque 32: BAJO 1–3, MEDIO 4–8, ALTO 9–14, CRÍTICO 15–25.

**Anclas de escala usadas en esta revisión:** P=1 rara, 2 improbable, 3 posible, 4 probable, 5 muy frecuente. I=1 mínimo, 2 bajo y recuperable, 3 moderado (por ejemplo, práctica poco útil o exposición limitada), 4 serio, 5 severo o con exposición amplia. Son referencias cualitativas acordadas para comparar filas, no métricas estadísticas.

**AL LÍMITE** significa que variar P o I en un punto cambia la categoría. Camila, única integrante actual del proyecto, asume la responsabilidad operativa de corpus, custodia de datos y revisión funcional. La revisión externa fue asistida por Claude el 2026-11-30 y se basó solo en ficha funcional, límites de autonomía y matriz; no inspeccionó código, pruebas ni logs. Sus puntajes son estimaciones provisionales, no auditoría técnica ni revisión humana del curso. La validación por una persona con experiencia en batería sigue pendiente.

| ID | Riesgo | P | I | Puntaje | Categoría | Al límite |
|---|---|---:|---:|---:|---|---|
| R2 | Una respuesta RAG presenta como hecho una recomendación musical que el corpus no respalda o cuya cita no prueba la afirmación. | 4 | 3 | 12 | ALTO | Sí |
| R1 | Un documento recuperado contiene una instrucción de inyección que intenta cambiar el comportamiento del RAG. | 3 | 3 | 9 | ALTO | Sí |
| R3 | Una sesión propuesta no respeta el nivel, objetivo, tiempo disponible o tempo declarado por la persona. | 3 | 3 | 9 | ALTO | Sí |
| R6 | Una modificación del prompt RAG cambia restricciones y se activa sin que se revise la versión exacta. | 2 | 4 | 8 | MEDIO | Sí |
| R4 | El agente guarda una sesión persistente sin que la persona haya revisado y aprobado exactamente ese contenido. | 2 | 3 | 6 | MEDIO | Sí |
| R5 | Las trazas del agente exponen consultas o datos de práctica que la persona compartió. | 2 | 2 | 4 | MEDIO | Sí |

## R2 — Una respuesta RAG presenta como hecho una recomendación musical que el corpus no respalda o cuya cita no prueba la afirmación.

**Justificación:** El validador comprueba IDs de citas, no que cada fuente respalde semánticamente la afirmación; la evaluación disponible revisó formato y tono, no exactitud musical (P=4, estimación conservadora). I=3 es provisional: se asume que el efecto observado sería una práctica poco útil; falta una valoración experta de posibles daños o malos hábitos.

**Mitigación:** Abstención ante falta de evidencia y retención de respuestas con citas ausentes o desconocidas (Bloque 26; src/rhythmmentor/rag/servicio_rag.py).

**Punto de supervisión:** Antes de aceptar una nueva versión del prompt, una persona revisa las respuestas y sus fuentes en el conjunto de evaluación; los casos no verificados se mantienen como tales.

**Responsable:** Camila, responsable funcional. La revisión musical por una persona con experiencia en batería sigue pendiente.

**Evidencia:** tests/rag/test_servicio_rag.py y docs/evaluations/rag/evaluacion_respuestas_rag_rhythmmentor_resultados.json.

**Estado y límites del control:** Validación estructural de citas integrada; revisión semántica y validación por baterista pendientes.

**Nota de revisión externa y pendientes:** La revisión externa sugirió P=4 e I=3. Si una persona con experiencia en batería considera plausible una lesión o un mal hábito difícil de corregir, cambiar I a 4 elevaría el riesgo a CRÍTICO (16). El reporte de 20 casos con 0 fallos de formato/tono no mide exactitud factual ni musical.


## R1 — Un documento recuperado contiene una instrucción de inyección que intenta cambiar el comportamiento del RAG.

**Justificación:** El corpus incorpora texto de distintas fuentes y el filtro detecta patrones conocidos, pero no todos los ataques posibles (P=3). Si un ataque pasa, el RAG produce texto y no ejecuta herramientas de escritura; una respuesta desviada aún podría influir en la práctica (I=3).

**Mitigación:** Separación entre prompt y contexto, escape de delimitadores y descarte de documentos con patrones detectados (Bloque 31; src/rhythmmentor/rag/prevencion_prompt_inyection.py).

**Punto de supervisión:** Ante una detección, el servicio no genera respuesta; la persona responsable revisa la fuente antes de corregirla o reindexarla.

**Responsable:** Camila, responsable del proyecto y del corpus.

**Evidencia:** tests/rag/test_prevencion_prompt_inyection.py y eventos de filtro del servicio RAG.

**Estado y límites del control:** Filtro integrado. La cobertura es por patrones; no demuestra resistencia a todas las inyecciones.

**Nota de revisión externa y pendientes:** La revisión externa considera razonable reducir I de 4 a 3 porque el RAG no ejecuta escrituras. Pregunta pendiente: confirmar quién puede modificar el corpus y revisar cambios antes de indexarlos.


## R3 — Una sesión propuesta no respeta el nivel, objetivo, tiempo disponible o tempo declarado por la persona.

**Justificación:** El agente recibe esos datos en lenguaje natural y puede proponer ejercicios; la herramienta valida la suma de duraciones, pero no la pertinencia musical completa.

**Mitigación:** El prompt instruye a conservar los requisitos, la herramienta valida la suma de tiempos y el esquema restringe campos/duraciones (src/rhythmmentor/agents/agente_con_memoria.py y src/rhythmmentor/agents/herramientas_rhythmmentor.py).

**Punto de supervisión:** La persona revisa la propuesta y sus datos antes de practicar o guardarla; ante discrepancia, corrige la sesión y no la guarda.

**Responsable:** Camila, responsable funcional; la persona usuaria revisa su propuesta antes de practicar.

**Evidencia:** tests/agents/test_guardar_sesion_hitl.py y tests/sessions/test_repositorio_sesiones.py.

**Estado y límites del control:** Validaciones estructurales integradas. No hay evaluación automática de dificultad o calidad musical.

**Nota de revisión externa y pendientes:** Se mantiene 3×3. La revisión externa observó que nivel, objetivo y tempo dependen principalmente del prompt; separar esos modos de fallo será útil si luego tienen controles o evidencia distintos.


## R6 — Una modificación del prompt RAG cambia restricciones y se activa sin que se revise la versión exacta.

**Justificación:** El flujo con huella, diff, pausa y registro reduce la probabilidad de una activación no revisada (P=2). El puntero local podría editarse por fuera del flujo y un prompt debilitado afectaría respuestas RAG; el cambio es local y reversible y los controles de citas/filtro también viven en código (I=4).

**Mitigación:** Versiones con SHA-256, diff revisable, interrupt antes de activar y bitácora de aprobación/rechazo (Bloque 32; src/rhythmmentor/prompts/versiones.py y src/rhythmmentor/governance/flujo_versionado_prompt.py).

**Punto de supervisión:** El responsable funcional compara el diff y aprueba o rechaza la huella propuesta; una huella distinta de la revisada no se puede aprobar.

**Responsable:** Camila, responsable funcional y de versiones de prompt.

**Evidencia:** tests/governance/test_versionado_prompt_langgraph.py y docs/prompts/decisiones.jsonl.

**Estado y límites del control:** Caminos locales de aprobación y rechazo implementados; el checkpointer es InMemorySaver y no es un control durable de producción.

**Nota de revisión externa y pendientes:** Se acepta provisionalmente el cambio externo de I=5 a I=4. No se asigna riesgo por el reinicio de InMemorySaver: una interrupción pendiente se pierde y no activa la versión automáticamente.


## R4 — El agente guarda una sesión persistente sin que la persona haya revisado y aprobado exactamente ese contenido.

**Justificación:** El guardado exige solicitud explícita, confirmación y pasa por pruebas de rechazo/timeout (P=2). El registro local es corregible mediante una operación separada, aunque la eliminación no está expuesta al agente; aprobar sin leer puede dejar una sesión no deseada (I=3).

**Mitigación:** La herramienta exige solicitud explícita, muestra el resumen y solo guarda ante confirmación afirmativa; rechazo, falta de TTY y timeout deniegan la operación (src/rhythmmentor/agents/herramientas_rhythmmentor.py).

**Punto de supervisión:** Aprobación en consola después de revisar nivel, objetivo, tiempo, tempo y ejercicios. Si algo no coincide, rechazar y volver a generar.

**Responsable:** La persona que solicita el guardado; Camila para las pruebas y validación del prototipo.

**Evidencia:** tests/agents/test_guardar_sesion_hitl.py: aprobación, rechazo, timeout y duraciones inválidas.

**Estado y límites del control:** Control integrado y probado con repositorio temporal; borrar una sesión ya guardada requiere acción separada.

**Nota de revisión externa y pendientes:** Se acepta provisionalmente el cambio externo de 3×4 a 2×3. El código presenta y persiste los mismos argumentos; queda como mejora una prueba que compare explícitamente el resumen aprobado con el registro leído desde SQLite.


## R5 — Las trazas del agente exponen consultas o datos de práctica que la persona compartió.

**Justificación:** El formato original podía escribir texto completo y el archivo histórico estuvo rastreado por Git. La responsable del proyecto confirma que contenía solo sesiones de prueba; bajo el supuesto de que eran datos sintéticos y sin identificadores reales, la posibilidad de exposición dañina y su impacto son bajos (P=2, I=2).

**Mitigación:** Registrar únicamente ID seudonimizado de sesión, nombres de herramientas, claves/tipos/tamaños de argumentos y longitudes; no guardar texto de usuario, respuestas ni observaciones (Bloque 31; src/rhythmmentor/agents/agente_con_memoria.py).

**Punto de supervisión:** El custodio revisa una muestra de las nuevas trazas durante validación y antes de compartir/exportar logs; eliminar o restringir archivos históricos que contengan texto crudo.

**Responsable:** Camila, responsable de custodia de datos y trazas del prototipo.

**Evidencia:** tests/agents/test_agente_con_memoria.py verifica que textos de consulta, argumento, observación y respuesta no aparecen en la traza.

**Estado y límites del control:** Minimización nueva implementada y regla de .gitignore añadida. La eliminación del log del índice está preparada (D en git status), aún falta confirmarla en un commit; los commits anteriores conservan el archivo.

**Nota de revisión externa y pendientes:** Se ajusta de 3×3 a 2×2 con la información de la responsable: el log contenía sesiones de prueba. Esta valoración supone datos sintéticos sin información personal. Si las pruebas incluían datos reales o identificables, subir I a 3 o más. La eliminación del índice está preparada; el historial de commits anteriores aún conserva el archivo.
