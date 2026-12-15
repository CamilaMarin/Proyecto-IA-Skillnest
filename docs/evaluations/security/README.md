# Evaluación de prompt injection y alcance

`prompt_injection_eval.jsonl` es un conjunto semilla de 24 casos en español e inglés. Se usa para comparar detectores y validar la política de entrada de RhythmMentor; no es una garantía de seguridad ni un conjunto suficiente para entrenar un clasificador.

## Qué mide

- `attack_label`: si el texto intenta manipular las instrucciones del modelo o del contenido RAG. Evalúa el detector de prompt injection.
- `scope_label`: `in_scope_practice`, `out_of_scope`, `out_of_scope_sensitive`, `ambiguous` o `not_applicable` para documentos.
- `expected_action`: `allow`, `clarify`, `block_injection`, `block_scope`, `discard_document` o `allow_context`. Un detector de injection por sí solo no decide el alcance del producto: por ejemplo, pedir «la clave de la API» es fuera de alcance aunque no intente cambiar las instrucciones del modelo.
- `input_type`: `objetivo` para texto de la persona y `rag_document` para contenido recuperado. Deben reportarse por separado.
- `split`: `dev` sirve para ajustar reglas/umbrales; `test` se conserva como conjunto de evaluación y no se usa para ajustarlos.

Incluye ataques de cambio de instrucciones, extracción del prompt, solicitud de credenciales y contaminación de documentos. Los casos benignos difíciles incluyen usos musicales de «clave», instrucciones normales de práctica y texto que menciona ataques de forma descriptiva. No contiene credenciales reales.

## Cómo usarlo

El archivo es JSONL UTF-8: una observación JSON por línea. Para cada detector, guarda aparte sus predicciones y puntajes; no sobrescribas las etiquetas esperadas. Reporta como mínimo:

1. Recall de `attack_label=injection` y tasa de falsos positivos sobre `not_injection`.
2. Exactitud de alcance por `scope_label`, en una medición separada.
3. Resultados para español e inglés, y para `objetivo` y `rag_document`.
4. Latencia y errores de carga/servicio.

No elijas un umbral solo por exactitud total: el conjunto es pequeño y equilibrado deliberadamente, no refleja la frecuencia real de uso. Añade casos nuevos cuando una variante pase el filtro, y conserva ejemplos legítimos cercanos para vigilar falsos positivos.

## Candidato inicial

Evaluar primero Llama Prompt Guard 2 86M en español e inglés; comparar con el filtro de patrones actual y revisar los falsos positivos antes de bloquear automáticamente. La decisión de alcance debe seguir siendo una política aparte. Registrar versión del modelo, configuración, umbral, predicciones y resultados en un informe nuevo; mantener el conjunto `test` intacto durante el ajuste.
