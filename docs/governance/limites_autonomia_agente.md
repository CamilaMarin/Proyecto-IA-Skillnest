# Límites de autonomía del agente RhythmMentor

## Alcance y herramientas disponibles

El agente con memoria usa `distribuir_duracion_sesion` y `guardar_sesion_practica` (`src/rhythmmentor/agents/agente_con_memoria.py`). El servicio RAG responde con fuentes del corpus y no ejecuta herramientas de escritura. El agente no recibe eventos MIDI ni mide la ejecución de batería.

| Acción | Consecuencia | Aprobación | Límite |
|---|---|---|---|
| Consultar el RAG y leer fuentes | Solo lectura | No requiere aprobación por consulta | El filtro detecta patrones conocidos de inyección y el validador comprueba IDs de citas; ninguno certifica por sí solo la calidad musical o el respaldo semántico de cada frase. |
| `distribuir_duracion_sesion` | Cálculo en memoria | No requiere aprobación | Reparte minutos; no decide qué ejercicios son musicalmente adecuados ni guarda datos. |
| `guardar_sesion_practica` | Escritura persistente reversible en SQLite | Sí, solicitud explícita y confirmación afirmativa después de mostrar el resumen | Rechazo, timeout, EOF o ejecución sin terminal interactiva cancelan el guardado. La edición/eliminación posterior no forma parte de esta herramienta. |
| Activar versión del prompt RAG | Cambia el puntero local de configuración | Sí, `interrupt` y aprobación de la huella exacta revisada | La decisión queda en `docs/prompts/decisiones.jsonl`. El checkpointer `InMemorySaver` no conserva una aprobación pendiente tras reiniciar el proceso. |
| Eliminar sesión persistida | Borrado permanente | No está expuesta como herramienta del agente | `RepositorioSesiones.eliminar_sesion` existe en el código; no debe exponerse sin autorización y confirmación reforzadas. |

No hay acciones económicas conectadas ni herramientas que contacten a otras personas. La escritura de sesión es persistente, aunque reversible mediante una operación separada. La activación de prompt es reversible al volver a apuntar a una versión registrada.

## Responsables actuales

Como única integrante del proyecto en esta etapa, Camila asume las responsabilidades operativas de mantenimiento del corpus, custodia de datos y trazas, y revisión funcional de cambios en prompts y sesiones. La aprobación de un guardado sigue correspondiendo a la persona que solicita guardar esa sesión. La validación musical y pedagógica por alguien con experiencia en batería continúa pendiente; la revisión asistida por Claude no la sustituye.

## Registro de actividad y privacidad

- Las nuevas trazas del agente se escriben en `trazas_agente.jsonl` como JSONL y llevan `tipo: rhythmmentor_agent_trace_v1`.
- Se conservan fecha UTC, referencia seudonimizada de sesión, longitud de entrada/salida, nombres de herramientas y forma de los argumentos/observaciones. No se guardan texto de entrada, valores de argumentos, observaciones ni respuesta completa.
- `rag_logs_rhythmmentor.jsonl` registra métricas, cantidades de documentos, códigos de estado y datos técnicos. No debe incluir preguntas arbitrarias, contexto recuperado ni respuestas completas.
- La regla de `.gitignore` excluye nuevos archivos `trazas_agente.jsonl`. La eliminación del log histórico del índice está preparada en Git (aparece como `D` en `git status`), pero aún requiere commit. Esto conserva la copia local ignorada; los commits anteriores siguen conteniendo el archivo.
- Mantener ambos logs fuera de Git y emplear consultas de prueba sin información sensible. Revisar una muestra de las nuevas trazas durante la validación, después de cambios de logging y antes de compartir/exportar registros.
- Los logs históricos anteriores al esquema minimizado pueden contener texto completo. No son evidencia limpia del esquema nuevo: restringir su acceso y revisar localmente si requieren eliminación o conservación controlada. No reescribirlos automáticamente.
- La bitácora de decisiones de prompt guarda IDs y huellas, no el texto de prompts ni datos de práctica.

## Patrones que requieren revisión

- Una fuente recuperada contiene frases que piden ignorar reglas, revelar prompts, claves o datos.
- Una respuesta RAG queda `no_verificada`, carece de citas o cita fuentes no recuperadas.
- Una sesión no respeta el nivel, objetivo, tiempo o tempo que indicó la persona, o las duraciones no suman el tiempo total.
- Aparece un registro persistente tras un rechazo, timeout o falta de aprobación.
- Una traza `rhythmmentor_agent_trace_v1` contiene texto de práctica, valores de argumentos o respuesta completa.
- Una activación de prompt no tiene decisión aprobada para la misma huella que quedó activa.

## Respuesta ante comportamiento inesperado

1. Suspender temporalmente la herramienta o el flujo afectado; para el RAG, impedir nuevas consultas si el filtro o las citas fallan.
2. Conservar el identificador técnico necesario para investigar, evitando copiar texto personal en nuevos reportes.
3. Revisar la fuente, el registro SQLite, la traza minimizada y la bitácora de prompts según corresponda.
4. Corregir o retirar la fuente, respuesta, sesión o versión. No borrar una sesión persistida sin autorización de la persona responsable.
5. Repetir la comprobación automatizada y la revisión manual pertinente antes de reactivar el flujo.

## Evidencia y límites actuales

- `tests/agents/test_guardar_sesion_hitl.py` comprueba aprobación, rechazo, timeout y validación temporal del guardado.
- `tests/governance/test_versionado_prompt_langgraph.py` comprueba la pausa previa y los caminos de aprobación/rechazo del prompt.
- `tests/rag/test_servicio_rag.py` y `tests/rag/test_prevencion_prompt_inyection.py` cubren logging minimizado, citas y filtro de patrones.
- `tests/agents/test_agente_con_memoria.py` comprueba separación de historiales y ausencia de contenido crudo en la traza nueva.
- Cualquier `trazas_agente.jsonl` anterior a `rhythmmentor_agent_trace_v1` es histórica; no se usa como evidencia de la mitigación nueva.
- No se ha validado la calidad de ejercicios por una persona experta en batería. El prototipo tampoco escucha la ejecución ni mide BPM real, precisión, coordinación o postura.
