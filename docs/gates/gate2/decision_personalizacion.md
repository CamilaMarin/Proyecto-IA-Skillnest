# Decisión de estrategia de personalización para RhythmMentor

## 1. Problema actual

RhythmMentor propone prácticas de batería para principiantes con información del producto y del corpus. El alcance actual también contempla adaptar una propuesta futura usando hasta tres autoevaluaciones recientes del perfil local. El registro y la consulta de ese historial son funcionalidades pendientes; una idea futura para compartir prácticas entre usuarios queda fuera del alcance de esta decisión.

## 2. Respuestas y evidencia

| Criterio | Respuesta | Evidencia y alcance |
| --- | --- | --- |
| ¿La información cambia al menos mensualmente? | No | Se revisó la evolución de fuentes y documentos del producto entre octubre y noviembre: corresponde a la construcción del prototipo y su corpus, no a actualizaciones recurrentes de contenido externo. La futura biblioteca compartida de prácticas no se cuenta porque está fuera del alcance actual. |
| ¿Hay un problema de formato o tono en al menos 3 de 20 respuestas? | No | Se marcaron 0 de 20 respuestas RAG con al menos un incumplimiento. La muestra y revisión están en `docs/evaluations/rag/evaluacion_respuestas_rag_rhythmmentor_resultados.json`; el conjunto `docs/evaluations/rag/evaluacion_rag_rhythmmentor.json` mide recuperación por separado. |
| ¿Existe un dataset de al menos 200 ejemplos etiquetados y de calidad? | No | `docs/evaluations/personalization/ejemplos_tuning_rhythmmentor.jsonl` contiene 10 pares conversacionales sintéticos; no son ejemplos etiquetados ni validados para entrenamiento. |
| ¿Hay presupuesto limitado o se necesita iterar en menos de un día? | Sí | Los créditos gratuitos de Google Cloud no bastan para sostener consultas directas en el tiempo. RAG no elimina el costo de generación por API; se deben controlar tokens y consultas. |
| ¿Se necesitan dos o más variantes de comportamiento? | No | Se considera solo el comportamiento del producto dentro del alcance actual; no se cuentan perfiles futuros. |

La revisión de formato y tono evalúa legibilidad, organización, extensión apropiada, trazabilidad de las citas y un tono claro y respetuoso para principiantes, sin condescendencia, juicios ni alarmismo. Exactitud factual, calidad de recuperación, seguridad del consejo y calidad musical se registran aparte; no se cuentan como fallos de formato/tono salvo que también produzcan un defecto visible de presentación o estilo. Cada respuesta cuenta como un solo fallo aunque incumpla ambos aspectos.

Se revisaron los 10 pares sintéticos disponibles y no se detectaron contradicciones internas entre pregunta y respuesta. Como hay menos de 20, no es posible formar la muestra aleatoria de 20 del criterio del curso; además, el conjunto está muy por debajo de 200 y no tiene validación humana especializada.

## 3. Resultado del método

Puntajes de la tabla del Bloque 30: RAG: 2 | Fine-tuning completo: 0 | PEFT: 1.

Estrategia candidata con mayor puntaje: **RAG**.

RAG obtiene la mayor puntuación porque la restricción de presupuesto aporta 2 puntos a RAG y 1 a PEFT. La muestra actual no encontró fallas de formato/tono y RhythmMentor no tiene un dataset validado que respalde entrenamiento. Esta puntuación no significa que RAG elimine el costo de las consultas generativas: la operación sigue dependiendo de la API y requiere límites de uso y control de tokens.

El resultado es una guía de decisión, no evidencia de que se haya realizado fine-tuning, PEFT o una nueva implementación RAG. La adaptación de autoevaluaciones estructuradas podría resolverse consultando el historial del perfil e incorporando un resumen al prompt; eso debe evaluarse como parte del diseño funcional, no confundirse automáticamente con entrenar el modelo.

## 4. Técnica y justificación

La decisión mantiene RAG para responder con el corpus y sus fuentes sin reentrenar al modelo cada vez que se corrige contenido. El criterio de presupuesto inclina la matriz hacia RAG, pero no resuelve el costo recurrente de inferencia. PEFT y fine-tuning requieren datos de entrenamiento adecuados y no se justifican solo por disponer de ejemplos sintéticos.

Si hay empate, comparar explícitamente costo y disponibilidad de datos, cómputo, tiempo de implementación, costo recurrente de inferencia y capacidad de actualizar el contenido. No resolver el empate únicamente por el puntaje.

## 5. Requisitos y trabajo pendiente

- Mantener fuera del corpus del producto materiales que no tengan derechos de uso claros; documentar fuente y licencia.
- Medir y limitar el costo de consultas al modelo, incluidos tokens de entrada/salida y frecuencia de uso. RAG por sí solo no permite operar sin un proveedor de inferencia.
- Mantener la evaluación de formato/tono separada de factualidad, seguridad y calidad pedagógica.
- No entrenar con `docs/evaluations/personalization/ejemplos_tuning_rhythmmentor.jsonl` mientras sean ejemplos sintéticos sin validación.
- Tratar la recuperación de las tres autoevaluaciones más recientes como consulta de datos estructurados del perfil local. Mantener la biblioteca compartida de prácticas fuera del alcance actual.
- Fuentes pendientes de indexación para el alcance actual: ninguna identificada en esta revisión. La futura biblioteca de prácticas compartidas queda fuera de alcance.

## Límites de esta decisión

El puntaje depende de respuestas humanas a los criterios y de la muestra inspeccionada. Si la muestra no corresponde a la versión integrada que se quiere evaluar, repetir la revisión y actualizar el conteo. La estrategia no sustituye una estimación de costo operativo ni valida la calidad musical de las sesiones.
