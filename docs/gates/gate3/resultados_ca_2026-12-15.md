# Revisión de criterios de aceptación Gate 3

Informe actualizado el 15 de diciembre de 2026. La corrida detallada del 9 de diciembre se conserva junto con esta nueva corrida en archivos fechados.

## Resultado de la segunda corrida extensa

Se levantó una instancia aislada con Docker Compose en el puerto 8181 porque el 8080 ya estaba ocupado. Las imágenes se construyeron desde el proyecto actual y la matriz HTTP se ejecutó dentro del contenedor.

| Verificación | Resultado |
|---|---|
| Build y arranque de Docker Compose | API y frontend construidos; API healthy y frontend iniciado. |
| Matriz externa de API | 17/17 casos aprobados; incluye 10 entradas inválidas y respuestas 4xx, sin 5xx. El detalle está en [registro_api_2026-12-15.md](evidencias/registro_api_2026-12-15.md). |
| Generación real de 10 minutos | HTTP 200; 3 ejercicios; todas las duraciones positivas; suma de 10 minutos; 1 fuente; progreso considerado: 1 registro en la base aislada de esta corrida. |
| Persistencia tras reiniciar la API | Health HTTP 200; SQLite conservó 2 sesiones y 1 autoevaluación; Chroma conservó 258 chunks. |
| Suite Python | `./venv/bin/python -m pytest -q`: 144 aprobadas. |
| Suite frontend | `npm test -- --run`: 78 aprobadas en 15 archivos. |

El caso de generación usó datos de demostración sintéticos; Gemini y Chroma fueron servicios reales. La clave se inyectó al contenedor durante la ejecución y se excluyó del contexto Docker mediante `.dockerignore`; no se imprimió ni se incorporó al informe.

## Latencia y costo del flujo completo

Se midieron dos aspectos por separado. Primero, se ejecutaron las 20 preguntas del conjunto RAG contra `gemini-3.5-flash-lite`; las respuestas y métricas están en [evaluacion_respuestas_rag_rhythmmentor_resultados_2026-12-15.json](../../evaluations/rag/evaluacion_respuestas_rag_rhythmmentor_resultados_2026-12-15.json). Para 17 casos se sumaron las etapas registradas por el servicio. Tres abstenciones no tenían tiempos por etapa, por lo que esas consultas se repitieron para medir su tiempo de pared: 1,09 ms, 0,11 ms y 0,08 ms.

| Medida | Resultado |
|---|---:|
| Consultas completadas en 30 s o menos | 20/20 |
| Latencia media / mediana | 7,54 s / 7,51 s |
| Latencia máxima | 22,88 s |
| Consultas que generaron texto con tokens disponibles | 15/20 |
| Costo estimado de generación de texto, suma | USD 0,0058518 |

El costo es solo una estimación de tokens de entrada y salida de las 15 respuestas generadas, con las tarifas guardadas en el código (USD 0,30/1M tokens de entrada y USD 2,50/1M de salida, fechadas 2026-11-30). No incluye embeddings. Las otras cinco consultas terminaron en abstención; no hubo tokens de generación disponibles para calcular su costo. Por eso no presento USD 0,0058518 como costo total facturado de las 20 consultas.

Después se midió el endpoint completo `POST /api/v1/sessions/generate` 20 veces, de forma secuencial, con solicitudes sintéticas de 10 minutos a 60 BPM. Cada estado, latencia y costo disponible quedó registrado en [generacion_api_20_consultas_2026-12-15.json](evidencias/generacion_api_20_consultas_2026-12-15.json).

| Medida del endpoint completo | Resultado |
|---|---:|
| Respuestas HTTP 200 | 17/20 |
| Respuestas HTTP 502 | 3/20 |
| Respuestas dentro de 30 s | 10/20 |
| Latencia media / mediana | 37,90 s / 29,73 s |
| Latencia máxima | 110,55 s |
| Costo estimado de generación con tokens disponibles | USD 0,0455908 en 17/20 |

El caso que tardó 110,55 s agotó el timeout de 90 s del cliente de medición antes de que el servidor registrara HTTP 502. Las otras dos respuestas 502 tardaron 64,61 s y 63,74 s. Los costos estimados usan las mismas tarifas codificadas y no incluyen embeddings; no son una factura ni el costo total de las solicitudes fallidas.

### Repetición con pausas de 15 segundos y misma API key

La medición se repitió con la configuración actualizada, pausas de 15 s y un reintento externo tras 30 s. La serie se detuvo tras tres consultas completas porque la tercera también falló al reintentarse; el servidor registró además un cuarto intento inicial que terminó en 502 cuando se interrumpió el cliente. El [registro parcial](evidencias/generacion_api_parcial_espaciada_2026-12-15.json) conserva siete llamadas observadas por el API: cuatro primeras solicitudes terminaron en 502 `GoogleAPIError`; dos de tres consultas completas se recuperaron con el reintento externo y una no. Todas las latencias iniciales observadas excedieron 30 s. Los registros no incluyen el código detallado de Google, por lo que el patrón es compatible con cuota agotada o limitada, pero no confirma esa causa.Esta corrida parcial no es una muestra completa de 20 y no permite cerrar CA-15.

### Repetición con pausas de 15 segundos, espera de 3 minutos ante 502 y diferente API key

Se ejecutaron nuevamente las 20 solicitudes con la API key vigente, una pausa de 15 s entre consultas y un reintento externo tras esperar 180 s si aparecía un error 5xx. La corrida terminó completa: **20/20 HTTP 200, 20/20 en 30 s o menos, cero 502 y cero reintentos externos**. La latencia media fue 15,45 s, la mediana 14,60 s y la máxima 27,66 s. El costo estimado de generación fue USD 0,0516016 en total (USD 0,0025801 por consulta en promedio); incluye los 34.247 tokens de entrada y 16.531 de salida registrados por el API, pero no embeddings ni facturación real. El reporte por llamada conserva latencias de cliente y servidor, trace IDs, tokens y costo.

Con esta repetición, **CA-15 cumple en la muestra actual**. La corrida parcial anterior con 502 se conserva como evidencia de un episodio distinto. El resultado es compatible con que las pausas y la disponibilidad de cuota actual hayan ayudado, pero esta prueba no separa causalmente esos factores. No se cambió el modelo porque no apareció ningún 502.

## Evaluación de recuperación (CA-14)

La línea base del 15 de diciembre está en [evaluacion_rag_rhythmmentor_resultados_2026-12-15.json](../../evaluations/rag/evaluacion_rag_rhythmmentor_resultados_2026-12-15.json): 13 casos, 10 respaldados y 3 sin respaldo; P@3 = 0,300, R@3 = 0,900 y F1 = 0,450. Se conserva sin reemplazar.

Se preparó una segunda suite de 20 consultas en [evaluacion_rag_rhythmmentor_v2.json](../../evaluations/rag/evaluacion_rag_rhythmmentor_v2.json) y el resultado en [evaluacion_rag_rhythmmentor_resultados_2026-12-15_v2.json](../../evaluations/rag/evaluacion_rag_rhythmmentor_resultados_2026-12-15_v2.json). Incluye 17 consultas respaldadas por el manual, las tres fichas de ejercicios que carga el indexador y los estudios abiertos ya presentes en Chroma, además de 3 consultas sin respaldo sobre historial personal y MIDI. Se excluyó `corpus/ejercicios_bateria_500_referencias.jsonl`, ya que el indexador no lo incorpora. La suite anota `document_id` en vez de hashes de chunks y el evaluador resuelve los IDs vigentes al ejecutar.

En esta suite, P@3 = **0,294**, R@3 = **0,659** y F1 = **0,377**. Los 20 casos y las etiquetas corresponden al corpus actualmente indexado; P@3 y R@3 no alcanzan el objetivo escrito de 0,70. La precisión se calcula por chunks; las entradas del manual están representadas por un solo chunk pertinente cada una, así que para esas consultas P@3 no puede exceder 1/3. Se cierra CA-14 para esta entrega como **línea base documentada con salvedad**, sin cambiar la métrica ni afirmar que se alcanzó el objetivo. Ambos reportes se conservan.

## Qué significa el umbral de 0,70

Se revisaron la ficha, los informes Gate 2 y la documentación de evaluación para rastrear el origen del 0,70. La ficha de diseño lo establece como objetivo verificable de aceptación, pero no se encontró una fuente que explique por qué se eligió ese valor ni una calibración previa que lo respalde. Gate 2 ya había observado P@3 = 0,30 y R@3 = 0,90, sin proponer ese resultado como estándar. Por eso, el 0,70 se considera un compromiso escrito para esta entrega, no un umbral validado por datos del dominio.

La brecha tampoco es igual para ambas métricas: con la fórmula actual de chunks, P@3 está 0,406 bajo el objetivo y R@3 está 0,041 bajo. Como diagnóstico adicional, se agruparon los tres chunks recuperados por `document_id` y se contaron los documentos únicos: 12/17 preguntas respaldadas tuvieron el documento esperado en primer lugar (hit@1 = 0,706); 14/17 tuvieron al menos uno entre los tres documentos únicos (hit@3 = 0,824); recall@3 por documentos = 0,794. Este diagnóstico sugiere que la recuperación suele encontrar el documento principal, pero también trae contexto relacionado que la etiqueta binaria no considera relevante. No sustituye P@3/R@3 ni cambia el resultado contractual: usa otra unidad de relevancia y debe validarse antes de adoptarse.

La conclusión para esta entrega es conservar los valores como línea base del corpus actual. Más adelante se cargarán e indexarán los 500 ejercicios de batería pendientes y se ampliará la suite con consultas representativas de ese material. Precision@k mostrará qué proporción de lo recuperado es pertinente; recall@k, cuánto del contenido pertinente se encontró; F1 resumirá el equilibrio entre ambas. Son métricas de recuperación y no bastan por sí solas para juzgar la corrección o calidad pedagógica de las respuestas generadas. La próxima comparación mantendrá la definición de relevancia y registrará cualquier cambio de corpus, fragmentación o k; no modificará retroactivamente esta evaluación.

### Definición de `chunk_size` y `k`

El flujo actual de indexación usa `chunk_size=900` caracteres y `chunk_overlap=120`; el servicio RAG recupera `k=3` fragmentos por consulta. Los valores están definidos en el [comando de indexación](../../../src/rhythmmentor/rag/indexar_corpus.py), el [sincronizador del corpus](../../../src/rhythmmentor/rag/rag_indexer.py) y el [servicio RAG](../../../src/rhythmmentor/rag/servicio_rag.py). El módulo de indexación también conserva funciones auxiliares con valores predeterminados antiguos de 200/30; no son los valores que pasa el comando actual.

Los 900 caracteres buscan conservar suficiente contexto en cada fragmento y el solapamiento de 120 reduce la pérdida de información en los límites. Es una decisión inicial de configuración: no se encontró una comparación controlada de tamaños que demuestre que 900/120 sea óptimo. `k=3` limita el volumen de contexto enviado al modelo y coincide con el valor del servicio y la evaluación actual. En Gate 2, dos comparaciones de `k=3` frente a `k=6` mostraron más tokens de entrada con `k=6`; son pocos casos y no prueban superioridad de calidad para `k=3`. Después de ampliar el corpus convendrá comparar tamaños, solapamiento y `k` con la misma suite, midiendo recuperación, calidad de respuesta, latencia y costo.

## Estado de CA-01 a CA-23

El resumen para la presentación de S2 y la evidencia NC-1 a NC-4 están reunidos en [cierre_s2_no_compensables_2026-12-15.md](cierre_s2_no_compensables_2026-12-15.md). Gate 3 y S2 se cierran para el alcance entregado. CA-14 queda como línea base evaluada con P@3 y R@3 inferiores a 0,70; el cierre no implica que esos valores alcancen el objetivo.

| Criterio | Estado | Evidencia y resultado |
|---|---|---|
| CA-01 | Cumple en la repetición actual | La matriz contractual pasó 17/17. El primer benchmark de generación tuvo 17/20 HTTP 200 y 3 errores 502; en la repetición con pausas se obtuvieron 20/20 HTTP 200. La evidencia de ambas corridas permanece disponible. |
| CA-02 | Cumple | Se solicitaron 10 minutos; las 3 duraciones fueron positivas y sumaron 10. |
| CA-03 | Cumple | La generación respaldada devolvió 1 fuente; caso V-02 en el registro HTTP. |
| CA-04 | Cumple | Caso V-07: consulta sin respaldo, HTTP 200 y fuentes vacías. |
| CA-05 | Cumple | Prueba de API de progreso vacío y pruebas de generación con progreso inicial cero. |
| CA-06 | Cumple | Se añadió una prueba con cuatro autoevaluaciones; la consulta devuelve las tres más recientes y excluye la más antigua. El servicio de generación solicita hasta tres. |
| CA-07 | Cumple | Caso V-05 registra feedback asociado a la sesión y conserva completitud, dificultad y comentario. |
| CA-08 | Cumple | `tests/test_limite_tempo_progreso.py` cubre el límite por dificultad alta, mismo objetivo y tempo registrado, además de condiciones en que no se aplica. |
| CA-09 | Cumple | Casos HTTP válidos para salud, generación, guardado, feedback, historial y progreso; 17/17 aprobados. |
| CA-10 | Cumple | Caso V-03 guarda una sesión confirmada y recibe su identificador. |
| CA-11 | Cumple | Caso I-05 rechaza el guardado sin confirmación; pruebas frontend cubren confirmar y cancelar. |
| CA-12 | Cumple | Pruebas del repositorio validan suma de duraciones y rechazo de una sesión inconsistente. |
| CA-13 | Cumple | Pruebas HITL cubren aprobación y rechazo; el registro de API verifica el rechazo HTTP sin confirmación. |
| CA-14 | **Cerrado con salvedad de alcance** | Suite actual de 20 casos sobre el corpus indexado: P@3 0,294, R@3 0,659 y F1 0,377; P@3/R@3 quedan bajo 0,70. No se declara cumplido el objetivo. La suite v2 y la línea base anterior se conservan; la nueva carga de ejercicios y evaluación ampliada quedan para una etapa posterior. |
| CA-15 | **Cumple en repetición actual** | 20/20 HTTP 200 y 20/20 dentro de 30 s; media 15,45 s, máximo 27,66 s; costo estimado USD 0,0516016. Ver benchmark completo con pausas de 15 s y reintento configurado a 180 s. La corrida parcial anterior con 502 permanece archivada. |
| CA-16 | Cumple | Los 10 casos inválidos del registro devolvieron 4xx; no hubo 5xx. |
| CA-17 | Cumple por alcance | La instalación es de perfil local único, sin separación multiusuario. No hay otro perfil del que devolver datos. |
| CA-18 | Cumple | Tras reiniciar la API: SQLite conservó 2 sesiones y 1 feedback; Chroma conservó 258 chunks; health respondió 200. Se verificó que `.env` queda fuera del contexto Docker y no se copia desde el Dockerfile. |
| CA-19 | Cumple | Corrida en Docker con datos sintéticos de demostración; generación, recuperación de fuentes, guardado y feedback pasaron en el registro HTTP. |
| CA-20 | Cumple | El flujo se probó en vivo; las pruebas frontend también cubren la presentación de ejercicios y fuentes devueltas por la API. |
| CA-21 | Cumple | Las pruebas frontend cubren cuadrícula de 16 pasos y controles de reproducción/pausa/tempo; el backend valida la respuesta estructurada. |
| CA-22 | Cumple | Pruebas frontend y HTTP confirman que guardar requiere aceptación y se puede cancelar sin guardar. |
| CA-23 | Cumple | Pruebas frontend verifican el registro de completitud, dificultad y comentario, y la respuesta visible. |

## Seguimiento posterior al cierre

- Cargar e indexar los 500 ejercicios de batería y ampliar la suite con preguntas pertinentes a ese contenido. Revisar las etiquetas y mantener estable la unidad de relevancia para comparar resultados.
- Repetir precision@k, recall@k y F1 tras la carga; comparar con esta línea base sin reinterpretarla retroactivamente.
- Mantener los costos como estimaciones parciales mientras no se midan embeddings ni se contrasten con la facturación real.
