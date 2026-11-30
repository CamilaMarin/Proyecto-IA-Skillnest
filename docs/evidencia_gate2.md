# Evidencia de integración del Gate 2

**Estado:** integración local simulada y corrida final real con Gemini verificadas; faltan repetir el ensayo de instalación limpia sobre la versión actual del README y completar la autoevaluación de la autora.  
**Fecha de esta revisión:** 2026-11-30.

## Prueba integrada reproducible

Comando ejecutado desde la raíz del repositorio:

```bash
./venv/bin/pytest -q
```

**Resultado:** 100 pruebas aprobadas; una advertencia de deprecación de `InMemoryChatMessageHistory`. La prueba específica de Gate 2 es `tests/test_gate2.py`; usa Chroma persistido en un directorio temporal, embeddings deterministas y un modelo simulado. No necesita credenciales ni llama a Gemini.

La prueba integrada verifica persistencia, repetición idempotente y reemplazo incremental de una fuente; recuperación y cita de una fuente propia; retención de una cita inválida; bloqueo de una entrada sospechosa y abstención sin contexto suficiente; correlación de eventos por `trace_id` sin texto crudo; pausa del grafo y aplicación/rechazo de prompt; y guardado persistente solo tras aprobación.

## Cuatro requisitos no compensables

| Requisito | Estado y alcance de la evidencia | Evidencia |
|---|---|---|
| Pipeline de punta a punta | Pasa en modo simulado y en la corrida real reportada: siete consultas respondidas por el servicio. | `tests/test_gate2.py::test_no_compensable_pipeline_persistente_recupera_y_cita_fuente`; corrida real resumida abajo |
| Respuesta con cita verificable | Pasa en pruebas; las siete respuestas reales quedaron `respondida`, estado que el servicio asigna tras verificar citas válidas. No hubo revisión humana de sus textos. | `tests/test_gate2.py`; `tests/test_servicio_rag.py`; corrida real resumida abajo |
| Logs sin contenido crudo | Pasa: los registros conservan metadatos y un mismo `trace_id`, no consulta, documento ni respuesta. | `tests/test_gate2.py::test_no_compensable_logs_sin_contenido_crudo_y_trace_id_correlacionado`; `tests/test_agente_con_memoria.py` |
| Supervisión humana funcional | Pasa en el grafo local con interrupción, aprobación y rechazo; el guardado acepta solo aprobación. La bitácora de prompts conserva una decisión real de rechazo y otra de aprobación. | `tests/test_gate2.py`; `tests/test_versionado_prompt_langgraph.py`; `docs/prompts/decisiones.jsonl` |

## Evidencia previa del proyecto

### Corrida real final de Gate 2

La autora ejecutó `python -m src.registro_rag --aplicar` el **2026-11-30** y compartió la salida de `python -m src.leer_registros_rag`. Las siete consultas resultaron `respondida`; el archivo local tenía 17 registros reales y el lector resumió las últimas observaciones de siete pares caso/`k`. La suite específica de Gate 2 pasó con **7 pruebas** y la suite completa con **100 pruebas aprobadas y una advertencia de deprecación**.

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

- **Recuperación (Bloque 27):** evaluación sobre 10 consultas respaldadas y 3 sin respaldo. Promedio precision@3 = 0,30, recall@3 = 0,90, F1@3 = 0,45; precision@5 = 0,20, recall@5 = 1,00, F1@5 = 0,333. Los tres casos sin respaldo quedan fuera del promedio. Resultados: `docs/evaluacion_rag_rhythmmentor_resultados.json`. La precisión baja muestra que hay chunks adicionales no relevantes y debe reconocerse en la autoevaluación.
- **Formato y tono:** 20 respuestas revisadas, 0 fallos de formato/tono. No equivale a una evaluación de exactitud factual, seguridad del consejo ni calidad musical. Resultados: `docs/evaluacion_respuestas_rag_rhythmmentor_resultados.json`.
- **Latencia y costo (Bloque 28):** evidencia real del 2026-11-30 en `docs/evidencia_latencia_costo_rhythmmentor.md`; 7 resultados actuales, latencia media total de 2.122,28 ms. La comparación `rm_eval_14_sesion_completa` muestra 3→6 documentos aceptados y un aumento de 66,9 % en tokens de entrada. El costo registrado es parcial: faltan tokens/costo de embeddings, por lo que el costo total es `null`.
- **Personalización (Bloque 30):** decisión fundamentada a favor de RAG, puntajes RAG 2, fine-tuning 0 y PEFT 1, con límites y costo recurrente documentados en `docs/decision_personalizacion.md`.
- **Versionado y gobierno (Bloques 31–32):** `rhythmmentor-rag-v2` está activa; `docs/prompts/decisiones.jsonl` registra rechazo previo de v2 y aprobación posterior. La matriz tiene seis riesgos propios, puntos de supervisión y estimaciones cualitativas en `docs/matriz_riesgos.md`.
- **Trazas del agente:** tres interacciones reales revisadas con el esquema `rhythmmentor_agent_trace_v1`; el resumen sin contenido crudo está en `docs/evidencia_trazas_agente.md`.
- **Servicio RAG:** evidencia anterior de una respuesta respaldada, una abstención fuera del corpus y pruebas locales del bloqueo de inyección en `docs/evidencia_servicio_rag.md`.

## Pendiente antes de la entrega final

1. Repetir la instalación limpia después de los cambios actuales al README y comprobar previsualización/indexación y una consulta del servicio. La indexación y consulta real necesitan Gemini; la prueba integrada simulada no sustituye este ensayo.
2. Completar la autoevaluación personal del Gate 2. No se asignan puntajes en este documento en nombre de la autora.

## Autoevaluación de la autora

Usa una estimación honesta de 0 a 100 por dimensión y calcula el promedio con los pesos del Bloque S1. Mantén los cuatro criterios no compensables como decisiones separadas.

Promedio ponderado = `pipeline×0,25 + recuperación×0,15 + costo/latencia×0,10 + personalización×0,15 + observabilidad×0,15 + seguridad/gobernanza×0,20`.

| Dimensión | Peso | Puntaje de Camila (0–100) |
|---|---:|---:|
| Pipeline funcional | 0,25 | Pendiente |
| Recuperación y citación | 0,15 | Pendiente |
| Costo y latencia | 0,10 | Pendiente |
| Personalización | 0,15 | Pendiente |
| Observabilidad | 0,15 | Pendiente |
| Seguridad y gobernanza | 0,20 | Pendiente |

| No compensable | Evidencia actual | Evaluación final de Camila |
|---|---|---|
| Pipeline corre de punta a punta | Pasa en la prueba integrada simulada y en la corrida real de siete consultas reportada arriba. | Pendiente de confirmación personal |
| Respuestas citan su fuente | Pasa en prueba integrada y evidencia previa del servicio. | Pendiente |
| Logs no exponen contenido crudo | Pasa en pruebas de RAG y trazas del agente. | Pendiente |
| Supervisión humana funciona | Aprobación y rechazo probados; decisiones previas registradas. | Pendiente |
