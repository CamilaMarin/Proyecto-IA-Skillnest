# Evidencia de integración del Gate 2

**Estado:** integración local simulada, corrida real final e instalación desde clon de GitHub verificadas. Autoevaluación completada con un promedio ponderado de 84,25 % y los cuatro criterios no compensables confirmados según la evidencia disponible.
**Fecha de esta revisión:** 2026-11-30.

## Prueba integrada reproducible

Comando ejecutado desde la raíz del repositorio:

```bash
./venv/bin/pytest -q
```

**Resultado:** 100 pruebas aprobadas; una advertencia de deprecación de `InMemoryChatMessageHistory`. La prueba específica de Gate 2 es `tests/gates/test_gate2.py`; usa Chroma persistido en un directorio temporal, embeddings deterministas y un modelo simulado. No necesita credenciales ni llama a Gemini.

La prueba integrada verifica persistencia, repetición idempotente y reemplazo incremental de una fuente; recuperación y cita de una fuente propia; retención de una cita inválida; bloqueo de una entrada sospechosa y abstención sin contexto suficiente; correlación de eventos por `trace_id` sin texto crudo; pausa del grafo y aplicación/rechazo de prompt; y guardado persistente solo tras aprobación.

## Cuatro requisitos no compensables

| Requisito | Estado y alcance de la evidencia | Evidencia |
|---|---|---|
| Pipeline de punta a punta | Pasa en modo simulado y en la corrida real reportada: siete consultas respondidas por el servicio. | `tests/gates/test_gate2.py::test_no_compensable_pipeline_persistente_recupera_y_cita_fuente`; corrida real resumida abajo |
| Respuesta con cita verificable | Pasa en pruebas; las siete respuestas reales quedaron `respondida`, estado que el servicio asigna tras verificar citas válidas. No hubo revisión humana de sus textos. | `tests/gates/test_gate2.py`; `tests/rag/test_servicio_rag.py`; corrida real resumida abajo |
| Logs sin contenido crudo | Pasa: los registros conservan metadatos y un mismo `trace_id`, no consulta, documento ni respuesta. | `tests/gates/test_gate2.py::test_no_compensable_logs_sin_contenido_crudo_y_trace_id_correlacionado`; `tests/agents/test_agente_con_memoria.py` |
| Supervisión humana funcional | Pasa en el grafo local con interrupción, aprobación y rechazo; el guardado acepta solo aprobación. La bitácora de prompts conserva una decisión real de rechazo y otra de aprobación. | `tests/gates/test_gate2.py`; `tests/governance/test_versionado_prompt_langgraph.py`; `docs/prompts/decisiones.jsonl` |

## Evidencia previa del proyecto

### Ensayo desde un clon de GitHub

El **2026-11-30**, se clonó el repositorio desde GitHub en `Proyecto-IA-Skillnest`, se creó/activó `/tmp/rhythmmentor-gate2-venv` y se siguieron las instrucciones del README. En ese clon:

- `python -m pytest tests/gates/test_gate2.py -q`: **7 aprobadas**.
- Previsualización del corpus: **53 documentos fuente** (13 de documentación propia, 3 borradores de ejercicios y 37 fragmentos de papers).
- Indexación real completada: **258 chunks**, en 13 lotes; dos respuestas temporales 429 se reintentaron y los 13 lotes finalizaron. No se eliminaron chunks obsoletos.
- Consulta real sobre estado MIDI: `respondida`, con una fuente propia `rm_estado_midi` y una cita validada. Latencia total **1.553,50 ms** (425,37 ms embedding/búsqueda; 0,27 ms contexto; 1.127,86 ms generación), 469 tokens.

**Instalación limpia confirmada:** el proceso se repitió en una ruta temporal nueva; la instalación de `requirements.txt` y la prueba específica de Gate 2 finalizaron correctamente. Junto con la indexación real de 258 chunks y la consulta con cita válida desde el clon, queda cubierto el ensayo de instalación y uso documentado. No se encontraron problemas.

### Corrida real final de Gate 2

Se ejecutó `python -m src.rhythmmentor.observability.registro_rag --aplicar` el **2026-11-30** y luego `python -m src.rhythmmentor.observability.leer_registros_rag`. Las siete consultas resultaron `respondida`; el archivo local tenía 17 registros reales y el lector resumió las últimas observaciones de siete pares caso/`k`. La suite específica de Gate 2 pasó con **7 pruebas** y la suite completa con **100 pruebas aprobadas y una advertencia de deprecación**.

| Métrica de los siete pares actuales | Resultado |
|---|---:|
| Latencia total promedio | 1.693,25 ms |
| Búsqueda/embedding promedio | 570,09 ms |
| Armado de contexto promedio | 0,50 ms |
| Generación promedio | 1.122,66 ms |
| Costo estimado de generación (suma) | USD 0,0033133 |
| Costo total del RAG | No disponible: el uso/costo de embeddings no se informa |

Las dos comparaciones de `k` fueron respondidas. Para `rm_eval_06_bpm_inicial`, el total de tokens de generación pasó de 653 (`k=3`) a 658 (`k=6`) y la latencia de 1.367,81 a 1.411,61 ms. Para `rm_eval_14_sesion_completa`, los tokens pasaron de 1.052 a 1.621 y la latencia de 1.387,00 a 1.475,71 ms. El segundo caso muestra que el mayor `k` elevó el uso de tokens y la latencia en esta corrida; son solo dos pares, por lo que no bastan para establecer una tendencia general. El costo anotado es únicamente el estimado de generación con tarifa estándar, no el cargo real de la cuenta.

- `k=3` respondió los cinco casos y `k=6` respondió las dos comparaciones; esta salida resumida no incluye el texto de las respuestas ni el detalle de fuentes, así que no se usa para afirmar una revisión humana de exactitud factual.
- `registros_latencia_costo_rhythmmentor.jsonl` ya estaba versionado y se actualiza con esta corrida. Contiene las preguntas fijas del banco, IDs y métricas; no guarda respuestas completas ni preguntas libres. Los logs operativos y las trazas de usuario sí permanecen excluidos por `.gitignore`.

- **Recuperación (Bloque 27):** evaluación sobre 10 consultas respaldadas y 3 sin respaldo. Promedio precision@3 = 0,30, recall@3 = 0,90, F1@3 = 0,45; precision@5 = 0,20, recall@5 = 1,00, F1@5 = 0,333. Los tres casos sin respaldo quedan fuera del promedio. Resultados: `docs/evaluations/rag/evaluacion_rag_rhythmmentor_resultados.json`. La precisión baja muestra que hay chunks adicionales no relevantes y debe reconocerse en la autoevaluación.
- **Formato y tono:** 20 respuestas revisadas, 0 fallos de formato/tono. No equivale a una evaluación de exactitud factual, seguridad del consejo ni calidad musical. Resultados: `docs/evaluations/rag/evaluacion_respuestas_rag_rhythmmentor_resultados.json`.
- **Latencia y costo (Bloque 28):** evidencia real del 2026-11-30 en `docs/gates/gate2/evidencia_latencia_costo_rhythmmentor.md`; los siete pares actuales del JSONL terminaron `respondida`, con latencia total media de 1.693,25 ms y costo estimado de generación de USD 0,0033133. La comparación `rm_eval_14_sesion_completa` muestra que los tokens totales pasaron de 1.052 a 1.621. El costo registrado es parcial: faltan tokens/costo de embeddings, por lo que el costo total es `null`.
- **Personalización (Bloque 30):** decisión fundamentada a favor de RAG, puntajes RAG 2, fine-tuning 0 y PEFT 1, con límites y costo recurrente documentados en `docs/gates/gate2/decision_personalizacion.md`.
- **Versionado y gobierno (Bloques 31–32):** `rhythmmentor-rag-v2` está activa; `docs/prompts/decisiones.jsonl` registra rechazo previo de v2 y aprobación posterior. La matriz tiene seis riesgos propios, puntos de supervisión y estimaciones cualitativas en `docs/gates/gate2/matriz_riesgos.md`.
- **Trazas del agente:** tres interacciones reales revisadas con el esquema `rhythmmentor_agent_trace_v1`; el resumen sin contenido crudo está en `docs/gates/gate2/evidencia_trazas_agente.md`.
- **Servicio RAG:** evidencia anterior de una respuesta respaldada, una abstención fuera del corpus y pruebas locales del bloqueo de inyección en `docs/gates/gate2/evidencia_servicio_rag.md`.

## Autoevaluación

Se propone una puntuación prudente de 0 a 100 por dimensión, calculada con los pesos del Bloque S1. Los cuatro criterios no compensables se evalúan por separado. Los puntajes valoran la evidencia disponible, no una garantía de calidad pedagógica o musical.

Promedio ponderado = `pipeline×0,25 + recuperación×0,15 + costo/latencia×0,10 + personalización×0,15 + observabilidad×0,15 + seguridad/gobernanza×0,20`.

| Dimensión | Peso | Puntaje propuesto (0–100) |
|---|---:|---:|
| Pipeline funcional | 0,25 | 90 |
| Recuperación y citación | 0,15 | 75 |
| Costo y latencia | 0,10 | 80 |
| Personalización | 0,15 | 80 |
| Observabilidad | 0,15 | 90 |
| Seguridad y gobernanza | 0,20 | 85 |

**Promedio ponderado propuesto: 84,25 %.** Cálculo: `90×0,25 + 75×0,15 + 80×0,10 + 80×0,15 + 90×0,15 + 85×0,20`.

**Criterio de los puntajes:** el pipeline, la persistencia y la instrumentación tienen pruebas integradas y evidencia de ejecución real. Recuperación y citación reciben una valoración menor porque precision@3 es 0,30 y la validación de citas es estructural, no semántica. Costo/latencia no llega a una puntuación mayor porque falta el costo total de embeddings. Personalización está fundamentada para el caso, pero su muestra es pequeña y no tiene validación musical especializada. Seguridad/gobernanza considera que los controles funcionan en el alcance local, con límites de cobertura del filtro y persistencia de la supervisión documentados.

| No compensable | Evidencia actual | Evaluación final propuesta |
|---|---|---|
| Pipeline corre de punta a punta | Pasa en la prueba integrada simulada y en la corrida real de siete consultas reportada arriba. | Sí, según la evidencia disponible |
| Respuestas citan su fuente | Pasa en prueba integrada y evidencia previa del servicio; la comprobación valida citas contra fuentes recuperadas, no su respaldo semántico. | Sí, para la validación estructural implementada |
| Logs no exponen contenido crudo | Pasa en pruebas de RAG y trazas del agente, que revisan que no se guarden consulta, documentos ni respuesta. | Sí, según las rutas y pruebas revisadas |
| Supervisión humana funciona | Aprobación y rechazo probados; decisiones previas registradas. La pausa pendiente del demo local no sobrevive al reinicio del proceso. | Sí, en el flujo local probado |
