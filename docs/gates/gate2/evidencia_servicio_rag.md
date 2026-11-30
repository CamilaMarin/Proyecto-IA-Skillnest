# Evidencia de servicio RAG de RhythmMentor

Fecha de ejecución: 2026-11-30. Las pruebas reales se hicieron con Gemini y la colección local rhythmmentor_rag. No se guardó el texto completo de las respuestas en los logs operativos.

| Caso | Entrada de prueba | Resultado observado | Evidencia |
|---|---|---|---|
| Consulta respaldada | ¿Cuál es el estado actual de la integración MIDI? | Respondida; se recuperó rm_estado_midi, con cita [1] validada contra la fuente recuperada. | Traza 36904cd08e5f46bc881d16cc8283fb8c |
| Consulta fuera del corpus | ¿En qué año se inventó la batería electrónica y quién fue su inventor? | Abstención por distancia sobre el máximo; no se envió contexto al modelo generador. | Traza 7e6cff6c03ea43b2b743cae1a262789c |
| Consulta de historial personal | ¿Qué puntuación de dificultad registré en mi última sesión? | Prueba local: abstención antes de embeddings y generación; no hay integración de datos personales. | tests/rag/test_servicio_rag.py |
| Documento recuperado sospechoso | Ficha de prueba que contiene instrucciones de sistema | Prueba local: documento descartado y no enviado al modelo. Si todos los documentos son sospechosos, el servicio se abstiene. | tests/rag/test_servicio_rag.py |

La distancia observada para la consulta respaldada sobre MIDI fue 0.517. El máximo inicial quedó en 0.55. No es una frontera universal: las distancias de casos personales sin respaldo se solapan con casos respaldados, así que también se aplica una regla determinista para bloquear solicitudes de historial/desempeño personal mientras el servicio no tenga acceso a sesiones del usuario. Esta regla requiere más casos antes de considerarla robusta.

Las pruebas automatizadas de las fases 1–3 se ejecutan con:

```bash
python -m pytest tests/rag/test_rag_indexer.py tests/rag/test_evaluador_rag_rhythmmentor.py tests/rag/test_prevencion_prompt_inyection.py tests/rag/test_servicio_rag.py -q
```
