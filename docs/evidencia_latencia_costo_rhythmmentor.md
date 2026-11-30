# Evidencia de latencia y costo del flujo RAG

## Corrida real reportada

- Fecha: 2026-11-30.
- El registro append-only `registros_latencia_costo_rhythmmentor.jsonl` contiene 17 filas reales. El resumen toma la observación más reciente de cada combinación de caso y `k`: siete resultados en total, todos con estado `respondida`.
- El JSONL conserva las preguntas fijas del banco de evaluación, IDs y métricas; no guarda respuestas completas ni preguntas libres.
- Latencia total promedio: **1.693,25 ms**. Por etapa: embedding/búsqueda **570,09 ms**, armado del contexto **0,50 ms** y generación **1.122,66 ms**.

| Caso | k | Estado | Latencia total | Tokens de entrada / salida | Costo estimado de generación |
|---|---:|---|---:|---:|---:|
| `rm_eval_03_datos_sesion` | 3 | `respondida` | 2.506,12 ms | 705 / 43 | USD 0,0003190 |
| `rm_eval_05_progresion` | 3 | `respondida` | 1.691,00 ms | 582 / 57 | USD 0,0003171 |
| `rm_eval_09_aprobacion_guardado` | 3 | `respondida` | 2.013,49 ms | 750 / 76 | USD 0,0004150 |
| `rm_eval_06_bpm_inicial` | 3 | `respondida` | 1.367,81 ms | 586 / 67 | USD 0,0003433 |
| `rm_eval_06_bpm_inicial` | 6 | `respondida` | 1.411,61 ms | 586 / 72 | USD 0,0003558 |
| `rm_eval_14_sesion_completa` | 3 | `respondida` | 1.387,00 ms | 887 / 165 | USD 0,0006786 |
| `rm_eval_14_sesion_completa` | 6 | `respondida` | 1.475,71 ms | 1.440 / 181 | USD 0,0008845 |

El costo estimado de generación suma **USD 0,0033133** con las tarifas configuradas. No representa necesariamente el cargo real de la cuenta. El costo total del RAG queda sin calcular porque el uso/costo de embeddings no está disponible; los campos de costo de embeddings y costo total permanecen `null`.

## Comparación de k

En `rm_eval_06_bpm_inicial`, los tokens totales cambiaron de 653 (`k=3`) a 658 (`k=6`), y la latencia pasó de 1.367,81 a 1.411,61 ms. En `rm_eval_14_sesion_completa`, los tokens totales cambiaron de 1.052 a 1.621 (entrada: 887→1.440; salida: 165→181), y la latencia pasó de 1.387,00 a 1.475,71 ms. En esta muestra de solo dos pares, el mayor `k` elevó los tokens; no permite concluir una tendencia general sobre la latencia.

El registro conserva resultados anteriores de corridas repetidas. Los promedios y la tabla de esta sección usan solo la observación más reciente por caso y `k`, igual que el lector del proyecto.
