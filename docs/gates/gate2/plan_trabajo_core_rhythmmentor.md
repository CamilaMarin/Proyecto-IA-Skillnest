# Checklist de trabajo: adaptación de los bloques core a RhythmMentor

Este plan convierte las brechas identificadas en tareas concretas. El orden respeta las dependencias: primero corpus e índice; después servicio y seguridad; finalmente medición, gobernanza y entrega.

## Alcance y estado inicial

- [ ] Usar como raíz del proyecto `Proyecto IA Skillnest` (el directorio abierto como `RhythmMentor` está vacío salvo por `visualizations/`).
- [ ] Antes de implementar, revisar `git status` y conservar los cambios locales ya existentes en `docs/TODO.md`, `corpus/`, `vectorstore_ejemplo/`, `postman/` y otros archivos sin seguimiento.
- [ ] No usar `vectorstore_ejemplo/` como índice final de RhythmMentor: contiene material de ejemplo de otro dominio.
- [ ] Mantener `.env` y credenciales fuera de Git. No incluir preguntas, respuestas, sesiones ni datos personales sin filtrar en logs o evidencias.
- [ ] Tratar este documento como plan: las casillas no marcadas todavía no están implementadas ni verificadas.

## Fase 1 — Corpus e indexación persistente

**Objetivo:** que RhythmMentor recupere información propia, con fuente identificable y actualizaciones repetibles.

**Archivos que se cambian o agregan**

- `corpus/manual_de_usuario.txt` — contenido factual propio ya ampliado y contrastado con el código/documentación.
- `corpus/referencias/catalogo_fuentes.md` y las nueve fichas `corpus/referencias/*.yaml` — catálogo y registro de licencias/usos ya organizados.
- `corpus/fuentes_abiertas/papers/` — contiene los tres artículos identificados con licencia CC BY, pendientes de extracción e indexación.
- `data/books/` — conserva seis documentos de derechos reservados o no confirmados; no indexar íntegramente.
- `corpus/ejercicios_rhythmmentor.jsonl` — tres borradores originales marcados como no validados; requieren revisión con bateristas principiantes.
- Modificar `src/rhythmmentor/rag/rag_indexer.py` para construir documentos con metadatos y sincronización por IDs estables.
- Agregar `src/rhythmmentor/rag/indexar_corpus.py` como punto de entrada con previsualización sin API y aplicación explícita con Gemini.
- Agregar extracción PDF con metadatos de atribución para las fuentes elegibles; mantener las fichas YAML fuera del texto recuperable.
- Agregar `pypdf` y `fonttools` a `requirements.txt` para extraer texto y decodificar fuentes PDF incrustadas.
- Agregar `tests/rag/test_rag_indexer.py`.
- Modificar `.gitignore` para excluir el índice local generado, por ejemplo `vectorstore_rhythmmentor/`.
- Modificar `README.md` con los comandos de indexación y actualización.

**Pasos**

- [x] Ampliar el corpus propio con objetivo del producto, público/niveles, diseño y reparto de sesiones, progresión y BPM, evaluación/registro, límites del prototipo y estado MIDI en `corpus/manual_de_usuario.txt`.
- [x] Registrar nueve fuentes en `corpus/referencias/` con cita, ubicación, licencia/derechos, resumen, límites y posible relevancia; separar catálogo bibliográfico del contenido que el recuperador consultará.
- [x] Separar los tres artículos identificados con licencia CC BY en `corpus/fuentes_abiertas/papers/` y dejar en `data/books/` los seis documentos con derechos reservados o licencia no confirmada.
- [x] Redactar tres fichas de ejercicios propios en `corpus/ejercicios_rhythmmentor.jsonl`, con objetivo, nivel declarado, equipo, tempo, criterio de éxito y dificultad; marcar como hipótesis lo no validado por estudios de batería.
- [ ] (Pospuesto para una etapa posterior, según acuerdo) Revisar esos borradores con una persona con experiencia en batería y probar claridad/realización con principiantes antes de presentarlos como rutinas validadas.
- [x] Implementar extracción solo de texto para PDFs cuyo catálogo marca estado elegible y licencia CC BY, conservando cita, URL, licencia, página y limitaciones en cada `Document`.
- [x] Excluir de la carga los documentos en `data/books/` y las fichas YAML; se usan solo como catálogo/registro bibliográfico, no como contenido recuperable.
- [x] Conservar el contexto de aplicabilidad de cada estudio en metadatos y añadirlo al contexto enviado al modelo; no se presentan estudios de guitarra/piano como resultados directos de batería.
- [x] Separar cada ficha propia, ficha de ejercicio y página de paper como `Document` con metadatos de fuente, tema, tipo e identificador.
- [x] Añadir `url` y `licencia` a metadatos de las fuentes externas elegibles.
- [x] Implementar IDs estables basados en fuente, documento/página, posición, contenido y metadatos.
- [x] Implementar sincronización incremental: conserva chunks idénticos, agrega los nuevos y retira los obsoletos en una colección dedicada.
- [x] Rechazar chunks vacíos, documentos sin metadatos requeridos, fuentes fuera del alcance e IDs duplicados antes de indexar.
- [x] Usar `vectorstore_rhythmmentor/` separado y excluido de Git; la sincronización rehúsa colecciones con contenido de otra aplicación.
- [x] Documentar en README la previsualización sin API y el comando explícito para crear/actualizar el índice.
- [x] Instalar las dependencias de extracción y ejecutar la previsualización: se prepararon 13 fichas propias, 3 ejercicios y 37 páginas de artículos sin advertencias de codificación.
- [x] Revisar el texto de licencia extraído: aparecen los avisos generales de material de terceros, sin líneas de crédito específicas detectadas en la capa de texto. No se extraen imágenes; cualquier material visual queda fuera del índice.
- [x] Ejecutar la primera indexación real y revisar que las citas y metadatos queden en Chroma; colección `rhythmmentor_rag` con 258 chunks y consulta semántica de prueba recupera `fuente` y contenido pertinente.
- [x] Repetir la sincronización sin cambios: 258 chunks preparados, 0 agregados, 258 sin cambios y 0 obsoletos eliminados.
- [x] Simular una modificación de una fuente en un vectorstore efímero: cambió 1 chunk, se conservó el resto (257) y se retiró 1 versión obsoleta; no se llamó a Gemini.
- [x] Incorporar esas comprobaciones como pruebas reproducibles en `tests/rag/test_rag_indexer.py`; ambas pasan con vectorstore simulado y sin Gemini.
- [x] Revisar `.gitignore` para excluir `.env`, sesiones/datos locales, `vectorstore_rhythmmentor/`, logs nuevos y configuración personal de Postman, conservando corpus, fichas de licencia, código, documentación y `.env.example` para revisión.
- Nota para la entrega: `chroma_db/` y `vectorstore_ejemplo/` ya tienen archivos rastreados por Git; las reglas de ignore no dejan de rastrearlos ni limpian modificaciones binarias locales. Revisar esos cambios preexistentes antes de preparar la evidencia/commit de evaluación.

**Criterio de cierre**

- [x] Cada fuente que entra al índice tiene permiso de uso registrado y atribución recuperable; ninguna fuente de `data/books/` entra sin revisar y resolver sus derechos.
- [x] Los chunks de investigación mantienen identificables la fuente, licencia, tema y límites de aplicabilidad.
- [x] El catálogo de ejercicios contiene material propio y distingue reglas del producto de hipótesis educativas aún no validadas.
- [x] Una segunda indexación idéntica no aumenta el número de chunks.
- [x] La lógica de actualización cambia los chunks de una fuente editada y conserva las fuentes no modificadas; comprobado con una prueba reproducible sobre vectorstore simulado.
- [x] Cada resultado recuperado incluye `fuente` y el índice sobrevive al reinicio del proceso; comprobado mediante consulta desde un proceso nuevo.

## Fase 2 — Evaluación de recuperación sobre el corpus propio

**Objetivo:** medir si el índice recupera los fragmentos correctos antes de evaluar la respuesta generada.

**Archivos que se cambian o agregan**

- Agregar `src/rhythmmentor/rag/evaluador_rag_rhythmmentor.py` como evaluador independiente para no alterar la demostración histórica, ahora archivada en `examples/curso/archivo_chroma/evaluador_rag.py`.
- Revisar `src/rhythmmentor/evaluation/text_metrics/precision.py` para distinguir la coincidencia de palabras de las métricas de recuperación por IDs.
- Agregar `docs/evaluations/rag/evaluacion_rag_rhythmmentor.json` (o un formato equivalente con casos, IDs relevantes y resultados).
- Agregar `tests/rag/test_evaluador_rag_rhythmmentor.py`.

**Pasos**

- [x] Crear 10 consultas respaldadas por el corpus, cubriendo sesiones, duración, nivel, tempo, progresión, evaluación, autoevaluación y guardado.
- [x] Crear 3 consultas sin datos personales de respaldo; quedan disponibles para verificar abstención en la Fase 3.
- [x] Asignar IDs relevantes desde los chunks estables del índice RhythmMentor, no desde UUIDs del índice de ejemplo.
- [x] Implementar `precision@k`, `recall@k` y `F1` para varios `k`; los casos sin respaldo se reportan como `n/a` y quedan fuera de los promedios.
- [x] Mantener separadas estas métricas de recuperación de las métricas textuales de respuestas de `src/rhythmmentor/evaluation/text_metrics/precision.py`.
- [x] Guardar futuros resultados bajo un nombre nuevo para no mezclar ni sobrescribir evaluaciones históricas.
- [x] Ejecutar la evaluación real con Gemini para `k=3, 5, 10` e inspeccionar los documentos e IDs recuperados; reporte en `docs/evaluations/rag/evaluacion_rag_rhythmmentor_resultados.json`.
- [x] Agregar pruebas unitarias de métricas, casos respaldados/sin respaldo y ejecutar las pruebas de las fases 1 y 2: 5 pasan.

**Criterio de cierre**

- [x] Cada caso de evaluación tiene pregunta, fuente esperada e IDs relevantes reproducibles.
- [x] Las consultas sin respaldo no se presentan como aciertos de recuperación; métricas n/a, excluidas de promedios.
- Nota de interpretación: hay un chunk relevante etiquetado por consulta respaldada; inspeccionar o ampliar esos juicios antes de usar precision como umbral de aprobación. En la línea base, 9/10 chunks relevantes aparecen en top 3 y 10/10 en top 5.

## Fase 3 — Servicio RAG integrado, citas y filtro de inyección

**Objetivo:** reunir recuperación, filtro, generación, citas y trazabilidad en un flujo ejecutable.

**Archivos que se cambian o agregan**

- Modificar `src/rhythmmentor/rag/prevencion_prompt_inyection.py` para aceptar y devolver objetos `Document` reales, conservando sus metadatos.
- Modificar `src/rhythmmentor/observability/logs_rag.py` para delegar al servicio único de RhythmMentor; eliminar el flujo de ejemplo sin filtro.
- Modificar `src/rhythmmentor/observability/registro_rag.py` para delegar al servicio y persistir solo métricas/códigos permitidos.
- Agregar `src/rhythmmentor/rag/servicio_rag.py` como orquestador de la consulta completa.
- Agregar `tests/rag/test_servicio_rag.py` y `tests/rag/test_prevencion_prompt_inyection.py`.
- Agregar `docs/evidencia_servicio_rag.md` con resultados reales sin texto de respuesta en logs.
- Modificar `README.md` con el comando de consulta.

**Pasos**

- [x] Definir un prompt de sistema propio: RhythmMentor ayuda a principiantes de batería electrónica, responde solo con contexto confiable cuando la pregunta depende del corpus y no inventa datos personales ni progreso no informado.
- [x] Recuperar desde `vectorstore_rhythmmentor/` y filtrar los `Document` antes de construir el contexto.
- [x] Registrar cuántos documentos se recuperaron, cuántos se descartaron y los motivos codificados; no registrar texto crudo de consulta, documento o respuesta.
- [x] Si todos los documentos se descartan o no hay contexto suficiente, responder con abstención segura y sin invocar el modelo.
- [x] Incluir una referencia de fuente junto a cada fragmento de contexto y pedir citas en la respuesta.
- [x] Validar que las citas de la respuesta correspondan a fuentes realmente recuperadas. Si falta una cita o aparece una fuente desconocida, marcar la respuesta como no verificada y devolver una salida segura.
- [x] Devolver en el resultado `trace_id`, respuesta, fuentes válidas y eventos de auditoría no sensibles.
- [x] Mantener una separación explícita entre instrucciones del sistema y contenido recuperado, escapar delimitadores y probar patrones sospechosos tanto en la consulta como en documentos.
- [x] Calibrar y documentar el umbral inicial de distancia: máximo 0.55; la consulta respaldada real de MIDI midió 0.517 y una consulta fuera del dominio se abstuvo. Las solicitudes de datos personales se bloquean por regla determinista; mantener estos controles en revisión al ampliar el conjunto de casos.
- Nota de seguimiento: el umbral y el detector de solicitudes personales son controles iniciales, no una garantía general; ampliar los casos de evaluación al cambiar el corpus o conectar historial de práctica.
- [x] Ejecutar las pruebas locales de las fases 1–3: 19 pasan. Probar también una consulta real respaldada y una pregunta real fuera del dominio; registrar evidencia en `docs/evidencia_servicio_rag.md`.

**Criterio de cierre**

- [x] Una consulta respaldada devuelve respuesta con citas válidas.
- [x] Una consulta sin respaldo se abstiene.
- [x] Un documento sospechoso se descarta y no llega al modelo.
- [x] Los eventos de log no contienen la consulta, el contenido de chunks, la respuesta ni datos personales en claro.

## Fase 4 — Instrumentación real de latencia y costo

**Objetivo:** guardar evidencia de consultas reales al flujo RAG con desglose por etapa y tokens del proveedor.

**Archivos que se cambian o agregan**

- Modificar `src/rhythmmentor/observability/registro_rag.py`.
- Agregar `registros_latencia_costo_rhythmmentor.jsonl` para evidencia propia, separada del registro histórico `registro_latencia_costo_rag.jsonl`.
- Agregar `src/rhythmmentor/observability/leer_registros_rag.py` para resumir consultas, `k`, etapas, tokens y costo.
- Modificar `README.md` con requisitos de API y ejecución.

**Pasos**

- [x] Medir recuperación/embedding, armado del prompt y generación; el total se calcula como suma de etapas medidas.
- [x] Registrar fecha UTC, ID de caso, `k`, tiempos, `usage_metadata`, modelo y tarifas documentadas.
- [x] Si el proveedor no devuelve `usage_metadata`, guardar `tokens: null`; el costo de generación y el costo total también quedan en `null` cuando falten datos.
- [x] No guardar la respuesta completa, contexto ni preguntas arbitrarias; se registra únicamente el texto fijo del caso de evaluación asociado a su `case_id`.
- [x] Ejecutar al menos tres preguntas distintas del conjunto de evaluación con llamadas reales a Gemini y guardar las líneas de evidencia. La primera corrida tuvo dos consultas respondidas y tres salidas `no_verificada`; véase el informe de evidencia.
- [x] Repetir los casos que inicialmente quedaron con `tokens: null` tras corregir la captura de `usage_metadata`; las tres corridas nuevas sí contienen tokens.
- [x] Confirmar que `input_tokens` aumente al comparar `k=3` con `k=6`. El caso `rm_eval_14_sesion_completa` subió de 827 a 1.380 tokens (+553; +66,9%); el filtro aceptó 3 chunks con `k=3` y 6 con `k=6`.
- [x] Calcular costo de generación con tarifas estándar pagadas vigentes al momento de la corrida y registrar fecha/fuente. El costo total queda `null` porque faltan los tokens de embeddings.

**Criterio de cierre**

- [x] Hay al menos tres registros reales y válidos en JSON Lines.
- [x] Se conserva una comparación de la misma pregunta con ambos valores de `k`; el caso `rm_eval_14_sesion_completa` produjo respuestas verificadas y tokens informados en ambas corridas.
- [x] La comparación demuestra un aumento de `input_tokens` con `k=6`: 827 → 1.380 (+66,9%).
- [x] Los registros distinguen datos reales de cualquier ejecución simulada mediante `corrida_real`.
- [x] Se documentan el resultado observado, las latencias, el costo parcial y las limitaciones en [la evidencia de Fase 4](./evidencia_latencia_costo_rhythmmentor.md).

## Fase 5 — Decisión de estrategia de personalización

**Objetivo:** justificar RAG, fine-tuning o PEFT con evidencia de RhythmMentor.

**Archivos que se cambian o agregan**

- Agregar `docs/decision_personalizacion.md`.
- Agregar `src/decision.py` para conservar el cálculo reproducible y generar el documento por consola.
- Agregar `docs/evaluations/rag/evaluacion_respuestas_rag_rhythmmentor.json` y `src/rhythmmentor/rag/evaluador_respuestas_rag.py` para producir la muestra de respuestas del flujo RAG.
- Conservar `docs/evaluations/rag/evaluacion_respuestas_rag_rhythmmentor_resultados.json` como evidencia revisada.
- Actualizar `README.md` para enlazar la decisión.

**Pasos**

- [x] Describir el problema actual de personalización sin elegir de antemano la técnica: orientar propuestas futuras con los datos de la práctica y el corpus propio.
- [x] Revisar las fuentes del producto del periodo reciente. La evolución observada en octubre y noviembre corresponde al desarrollo del prototipo y la preparación del corpus; el contenido actual no requiere actualizaciones mensuales. La biblioteca compartida de prácticas queda fuera del alcance.
- [x] Revisar 20 respuestas reales del servicio RAG con una rúbrica fija para formato y tono. Se observaron 0 fallos de 20 en la corrida vigente, registrada en [la evaluación de respuestas RAG](../../evaluations/rag/evaluacion_respuestas_rag_rhythmmentor_resultados.json).
- [x] Contar y revisar los ejemplos de tuning: hay 10 pares sintéticos; se inspeccionaron los 10 y no se detectaron contradicciones internas. No existe una muestra de 20 ni un dataset de 200 ejemplos etiquetados y validados.
- [x] Registrar la limitación de créditos gratuitos, la dependencia de costo de generación por API y la necesidad actual de una sola variante de comportamiento.
- [x] Aplicar la tabla de puntajes del Bloque 30 y conservar evidencia: RAG 2, PEFT 1 y fine-tuning completo 0.
- [x] Resolver la selección: no hubo empate; RAG es la candidata por puntaje. No se identifican fuentes obligatorias pendientes de indexar para el alcance actual; la biblioteca compartida queda fuera de alcance.

**Criterio de cierre**

- [x] El documento incluye problema, puntajes, técnica candidata con justificación y requisitos/limitaciones para mantenerla.
- [x] Los números y afirmaciones se apoyan en observaciones del proyecto y la revisión manual, no en el ejemplo del curso.

## Fase 6 — Versionado de prompts y aprobación humana

**Objetivo:** versionar el prompt real y demostrar que el cambio no se activa sin una decisión humana.

**Archivos que se cambian o agregan**

- Modificar `src/rhythmmentor/governance/flujo_versionado_prompt.py` para usar el prompt real del servicio RAG y conectar registro, propuesta y aprobación.
- Agregar `src/rhythmmentor/prompts/versiones.py` y `docs/prompts/` con el registro de versiones, puntero activo y bitácora de decisiones sin texto completo en logs.
- Conectar `src/rhythmmentor/rag/prevencion_prompt_inyection.py`, `src/rhythmmentor/rag/servicio_rag.py` y `src/rhythmmentor/observability/registro_rag.py` con el prompt activo y sus metadatos.
- Agregar `tests/governance/test_versionado_prompt_langgraph.py`.

**Pasos**

- [x] Registrar dos versiones reales del prompt RAG con autoría, fecha, nota, huella SHA-256 y textos en `docs/prompts/versiones.json`; v2 fue aprobada y activada.
- [x] Guardar un diff que muestra solo la adición intencional para consultas sobre dolor o molestias.
- [x] Proponer la huella y detener el grafo en `interrupt()`; una prueba confirma que `activo.json` no cambia antes de reanudar.
- [x] Registrar rechazo y aprobación en ejecuciones separadas. La bitácora confirma que el rechazo conservó v1 y la aprobación posterior activó v2.
- [x] Reutilizar el mismo `thread_id` al iniciar y reanudar cada decisión; cobertura en pruebas de aprobación/rechazo.
- [x] Elegir `InMemorySaver` para el demo local y documentar que una operación entre reinicios requiere un checkpointer persistente.
- [x] Mantener el texto completo en el registro versionado de documentación; logs operativos y bitácora de decisiones solo conservan IDs y huellas.

**Criterio de cierre**

- [x] El servicio carga el puntero activo, y las pruebas verifican que la propuesta no se activa antes de reanudar con aprobación.
- [x] Registrar las decisiones humanas de aprobación y rechazo en la bitácora con sus IDs y huellas.

## Fase 7 — Matriz de riesgos y límites de autonomía

**Objetivo:** completar la matriz core con riesgos propios, mitigaciones construidas y puntos de supervisión claros.

**Archivos que se cambian o agregan**

- Agregar `src/rhythmmentor/governance/matriz_riesgos.py`.
- Agregar `docs/matriz_riesgos.md` con el resultado y el razonamiento de cada fila.
- Modificar `docs/governance/limites_autonomia_agente.md` para reflejar herramientas y trazas reales.
- Modificar `src/rhythmmentor/agents/agente_con_memoria.py` si se implementa redacción/registro seguro de trazas.
- Agregar `tests/governance/test_matriz_riesgos.py` y pruebas de redacción de trazas.

**Pasos**

- [x] Incluir al menos cinco riesgos concretos de RhythmMentor: inyección, respaldo/citas, ajuste de sesión, guardado persistente, privacidad de trazas y activación de prompts.
- [x] Asignar probabilidad e impacto de 1 a 5 con justificación cualitativa basada en el estado actual; aclarar que no son frecuencias medidas.
- [x] Calcular puntaje `probabilidad × impacto` y categoría conforme a los umbrales del Bloque 32.
- [x] Implementar la detección de riesgos al límite de categoría y marcar las filas para revisión por otra persona.
- [x] Para cada riesgo `ALTO` o `CRITICO`, asociar un punto de supervisión concreto.
- [x] Vincular mitigaciones a componentes existentes y bloques; distinguir controles implementados de límites pendientes.
- [x] Actualizar límites de autonomía con cada herramienta clasificada por consecuencia: lectura, escritura reversible o acción irreversible/económica.
- [x] Especificar aprobaciones, frecuencia de revisión, patrones sospechosos y pasos de respuesta ante comportamiento inesperado.
- [ ] Diferenciar las trazas históricas del nuevo esquema `rhythmmentor_agent_trace_v1`; la prueba automatizada verifica redacción. La eliminación del índice está preparada, falta confirmarla en un commit; también falta guardar una ejecución real nueva con el esquema minimizado y revisar esa evidencia.

**Criterio de cierre**

- [x] Hay cinco o más riesgos propios, puntajes reproducibles y mitigaciones concretas.
- [x] Todo riesgo alto/crítico tiene un responsable o punto de supervisión accionable; asumo los roles operativos mientras sea la única integrante. La validación musical por una persona experta sigue pendiente.
- [x] La documentación de autonomía coincide con lo que implementa el código.

## Fase 8 — Gate 2 integrado, README y evidencia final

**Objetivo:** demostrar todos los componentes juntos en una ejecución reproducible.

**Archivos que se cambian o agregan**

- Agregar `tests/gates/test_gate2.py` para comprobar criterios no compensables sin depender de llamadas reales a Gemini.
- Modificar `README.md` con instalación limpia, variables, corpus, indexación, consulta, métricas y solución de problemas.
- Agregar `docs/evidencia_gate2.md` con fecha, configuración, resultados y enlaces a artefactos generados.
- Actualizar `docs/TODO.md` solo después de validar qué pendientes de este plan ya se completaron.

**Pasos**

- [x] Crear `tests/gates/test_gate2.py` con Chroma persistido temporal, embeddings/modelo simulados, filtro, citas, logs, aprobación/rechazo de prompt y guardado HITL.
- [x] Confirmar por separado los cuatro requisitos no compensables en la prueba integrada y registrar qué criterios además cuentan con evidencia de corrida real.
- [x] Ejecutar con dobles de prueba una consulta respaldada, una pregunta fuera del umbral, una entrada sospechosa, una cita inválida y guardados aprobados/rechazados.
- [x] Ejecutar el flujo real con Gemini después de pasar las pruebas simuladas; registrar tres casos y las comparaciones de `k` en `docs/evidencia_gate2.md`.
- [x] Seguir el README desde un clon directo de GitHub; verificar previsualización, indexación real y una consulta con cita válida. Evidencia en `docs/evidencia_gate2.md`.
- [x] Confirmé la instalación de dependencias en un venv temporal nuevo y pasé la prueba específica de Gate 2 el 2026-11-30.
- [ ] Completar la autoevaluación de las seis dimensiones del Gate 2 y confirmar personalmente los cuatro criterios no compensables.
- [x] Revisar `git status`: credenciales, `.env`, `data/`, índices, logs operativos y trazas están ignorados; el JSONL de latencia está versionado como evidencia con preguntas fijas y métricas. Excluir `vectorstore_ejemplo/` y otros archivos ajenos al Gate del commit.

**Criterio de cierre**

- [x] Una persona puede instalar desde un venv vacío siguiendo el README, indexar, consultar y verificar citas; ensayo desde clon de GitHub y venv nuevo completado.
- [x] Los cuatro requisitos no compensables pasan de manera independiente en la prueba integrada simulada; la corrida real final también fue registrada.
- [x] La evidencia real está separada de la simulada y del material histórico de ejemplo en `docs/evidencia_gate2.md`.

## Orden sugerido de ejecución

1. Fase 1: corpus e índice.
2. Fase 2: evaluación de recuperación.
3. Fase 3: servicio RAG, filtro y citas.
4. Fase 4: latencia y costo.
5. Fase 5: decisión de personalización.
6. Fase 6: versionado y aprobación.
7. Fase 7: matriz de riesgos y límites de autonomía.
8. Fase 8: integración, README y evidencia Gate 2.

Las fases 5 a 7 pueden avanzarse en paralelo después de definir el prompt y los riesgos reales del flujo, pero sus documentos deben describir el código implementado al momento de cerrar Gate 2.
