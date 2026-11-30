# Borrador de ejemplos de tuning para RhythmMentor

El archivo [`ejemplos_tuning_rhythmmentor.jsonl`](ejemplos_tuning_rhythmmentor.jsonl) contiene 10 pares conversacionales en el formato `contents` que usa el ejemplo de tuning del proyecto.

## Alcance

- Son ejemplos sintéticos creados para ilustrar comportamientos de respuesta de RhythmMentor: pedir datos faltantes, conservar el BPM indicado, no atribuirse mediciones que no existen, respetar la aprobación antes de guardar y evitar diagnósticos.
- El primer ejemplo reutiliza dos fichas originales de ejercicios que siguen marcadas como borradores no validados. La respuesta lo declara de forma explícita.
- No son salidas reales de usuarios, ni fueron revisados por una persona con experiencia en batería.
- No deben cargarse para entrenar todavía. Diez ejemplos no alcanzan el umbral orientativo de 200 del Bloque 30; además, primero hay que decidir si PEFT o fine-tuning responde al problema medido.
- No cuentan por sí solos como evidencia de calidad ni sustituyen la evaluación con una rúbrica. Deben revisarse para detectar errores, contradicciones, estilo inconsistente y afirmaciones que dependan de información cambiante que corresponde al RAG.

La intención es conservar una muestra RhythmMentor separada de [`ejemplos_tuning.jsonl`](../../../examples/curso/ejemplos_tuning.jsonl), que corresponde a un clasificador de errores técnicos y no debe mezclarse con este proyecto.
