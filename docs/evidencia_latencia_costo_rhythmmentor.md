# Evidencia de latencia y costo del flujo RAG

## Corrida real actualizada

- Fecha de las corridas: 2026-11-30, aproximadamente 07:05–07:35 UTC.
- Se ejecutaron tres casos distintos y comparaciones con `k=3` y `k=6`; después se repitieron los tres casos cuyo registro inicial no tenía tokens y se añadió la comparación `rm_eval_14_sesion_completa`.
- El JSONL append-only contiene 10 filas reales. El lector resume las últimas observaciones por combinación de caso y `k`, es decir, 7 resultados actuales. Las tres filas históricas iniciales sin tokens se conservan como evidencia de la corrección.
- Archivo: [`registros_latencia_costo_rhythmmentor.jsonl`](../registros_latencia_costo_rhythmmentor.jsonl). Todas las filas registran `corrida_real: true` e incluyen solo la pregunta fija del caso de evaluación; no incluyen preguntas arbitrarias, respuestas ni contexto.
- Latencia promedio de los siete resultados actuales: **2.122,28 ms** en total. Por etapa: recuperación/embedding **783,20 ms**; armado del contexto **0,34 ms**; generación **1.338,74 ms**.

| Caso | k | Estado | Latencia total | Tokens de generación (entrada/salida) | Costo de generación estimado |
|---|---:|---|---:|---:|---:|
| `rm_eval_03_datos_sesion` | 3 | `respondida` | 2.514,40 ms | 645 / 41 | USD 0,000296 |
| `rm_eval_05_progresion` | 3 | `no_verificada` | 2.457,26 ms | 522 / 48 | USD 0,0002766 |
| `rm_eval_09_aprobacion_guardado` | 3 | `respondida` | 1.239,76 ms | 690 / 77 | USD 0,0003995 |
| `rm_eval_06_bpm_inicial` | 3 | `no_verificada` | 1.750,10 ms | 526 / 64 | USD 0,0003178 |
| `rm_eval_06_bpm_inicial` | 6 | `no_verificada` | 2.024,35 ms | 526 / 66 | USD 0,0003228 |
| `rm_eval_14_sesion_completa` | 3 | `respondida` | 2.939,61 ms | 827 / 185 | USD 0,0007106 |
| `rm_eval_14_sesion_completa` | 6 | `respondida` | 1.930,46 ms | 1.380 / 173 | USD 0,0008465 |

El estimado de generación para los siete resultados actuales suma **USD 0,0031698** con las tarifas estándar pagadas registradas en el JSONL. No equivale necesariamente al cobro de una cuenta que use el nivel gratuito.

### Comparación de k

La comparación inicial `rm_eval_06_bpm_inicial` no aumentó los tokens: el filtro aceptó 2 chunks para ambos valores de `k`. La segunda comparación, `rm_eval_14_sesion_completa`, sí cumple el criterio: los chunks aceptados subieron de **3 a 6** y `input_tokens` subió de **827 a 1.380** (+553; **66,9%**). Ambas respuestas fueron `respondida`. Los tokens de salida fueron 185 con `k=3` y 173 con `k=6`; el costo de generación estimado subió de USD 0,0007106 a USD 0,0008465 (+USD 0,0001359). La latencia total observada fue 2.939,61 ms con `k=3` y 1.930,46 ms con `k=6`; una sola pareja no permite concluir que `k=6` sea más rápido.

**Criterio de aumento de tokens cumplido:** los eventos de recuperación de `rm_eval_14_sesion_completa` confirman 3 documentos aceptados con `k=3` y 6 con `k=6`, coherente con el aumento de `input_tokens`.

El registro incluye ahora la clave `pregunta` junto con `case_id`; el escritor fuerza el texto del banco asociado a ese ID y descarta preguntas libres. Conserva `timestamp_utc` y `tiempo_ms` como nombres de las otras claves, aunque el ejemplo didáctico las llama `timestamp` y `tiempos_ms`.

La primera corrida no conservó tokens en tres salidas `no_verificada` debido a un retorno temprano antes de copiar `usage_metadata`. Se corrigió el servicio y la repetición de esos casos ya capturó los tokens. La diferencia es visible en las filas históricas y actuales del JSONL.

`costo_generacion_estimado_usd` cubre solo generación. Como la integración no informa el uso de tokens de embeddings, `costo_embeddings_estimado_usd` y el costo total `costo_estimado_usd` permanecen `null`. Las tarifas se contrastaron con la [página oficial de precios de Gemini](https://ai.google.dev/gemini-api/docs/pricing/).
