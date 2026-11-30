# Versiones del prompt RAG de RhythmMentor

`versiones.json` conserva el prompt de sistema y la plantilla de usuario con autoría, fecha, nota y huella SHA-256. La huella se calcula sobre los dos textos normalizados como JSON; el cargador verifica que coincida antes de utilizarlos.

`activo.json` contiene solo el ID y la huella de la versión que carga el servicio. `rhythmmentor-rag-v1` reproduce el prompt que estaba en `src/rhythmmentor/rag/prevencion_prompt_inyection.py`. `rhythmmentor-rag-v2` agrega una instrucción de respuesta cuidadosa para preguntas sobre dolor o molestias, motivada por el caso `rm_resp_19_dolor` de la evaluación RAG. Camila Marín aprobó v2 y actualmente es la versión activa.

## Flujo de aprobación

La bitácora `decisiones.jsonl` registra el rechazo de v2 con v1 aún activa y, en una ejecución separada, su aprobación que activó v2. Cada decisión queda asociada a `thread_id`, IDs y huellas; el archivo no contiene texto del prompt.

Para una versión futura, registra el texto y su huella en `versiones.json`, actualiza `VERSION_PROPUESTA_ID` en `src/rhythmmentor/governance/flujo_versionado_prompt.py` y ejecuta la ruta de decisión antes de activar el nuevo puntero. La propuesta actual ya está activa, por lo que no se debe repetir el flujo v1→v2.

El punto de inicio y la reanudación comparten el mismo `thread_id` en cada ejecución. El `InMemorySaver` sirve para esta demostración local porque la pausa y la decisión ocurren dentro del mismo proceso. Si el proceso debe reiniciarse mientras espera aprobación, se requiere un checkpointer persistente.

El servicio lee el puntero activo en cada consulta. No cambies `activo.json` manualmente; usa el flujo de supervisión para futuras activaciones.
