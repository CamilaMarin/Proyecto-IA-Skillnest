# Evidencia end-to-end del demo (Docker → Nginx → Frontend → FastAPI)

Fecha de la corrida detallada: 2026-12-09 · Tarea 10 del spec de frontend (`.kiro/specs/frontend/tasks.md`).

## Presentación y recorrido reciente

**Registro actualizado el 15 de diciembre de 2026.** RhythmMentor ya se presentó en vivo y se probó el flujo completo de la versión actual. La fecha exacta de la presentación no quedó anotada.

Durante la presentación se recorrió la interfaz, se generó una propuesta, se revisaron sus fuentes, se confirmó el guardado, se registró feedback y se consultaron el historial y el progreso. La corrida detallada del 9 de diciembre conserva sus propios comandos, códigos HTTP y resultados; esos tiempos y resultados no se atribuyen a la presentación posterior.

La entrega no exige video y no se adjuntó una grabación. Tampoco quedaron anotados para esa presentación los comandos exactos, la duración, el commit probado ni las salidas individuales. Se deja constancia del recorrido presentado, sin atribuirle resultados técnicos que no se registraron.

La corrida extensa del 15 de diciembre está en [Resultados de aceptación CA-01 a CA-23](../gates/gate3/resultados_ca_2026-12-15.md). Se conservan por separado el [registro HTTP 17/17](../gates/gate3/evidencias/registro_api_2026-12-15.md), la [medición de 20 respuestas RAG](../evaluations/rag/evaluacion_respuestas_rag_rhythmmentor_resultados_2026-12-15.json), la [evaluación de recuperación](../evaluations/rag/evaluacion_rag_rhythmmentor_resultados_2026-12-15.json) y las [mediciones de 20 generaciones completas por API](../gates/gate3/evidencias/generacion_api_20_consultas_2026-12-15.json). La corrida detallada del 9 de diciembre permanece más abajo.

Para actualizar CA-14 se creó una [suite nueva de 20 preguntas](../evaluations/rag/evaluacion_rag_rhythmmentor_v2.json) sobre el corpus indexado; se excluyeron los 500 ejercicios que todavía no carga el indexador. Para CA-15 se conservaron la [repetición parcial anterior](../gates/gate3/evidencias/generacion_api_parcial_espaciada_2026-12-15.json) y la [corrida completa con pausas y reintento de 3 minutos](../gates/gate3/evidencias/generacion_api_20_consultas_reintento_3min_2026-12-15.json): 20/20 HTTP 200 y 20/20 bajo 30 s.

## Corrida detallada del 9 de diciembre: integración

- **Contexto de build**: ambos servicios se configuraron con el contexto raíz (`.`). El API usa el `Dockerfile` raíz y el frontend `frontend/Dockerfile`; sus rutas `COPY frontend/...` corresponden a ese contexto. Se amplió `.dockerignore` (`frontend/dist`, `docs/gates`, `docs/evaluations`, `examples`, `postman`, `.kiro`) sin excluir `docs/prompts`, que el API copia.
- **Timeouts**: el cliente frontend se configuró para abortar a los 60 s (`frontend/src/api/client.ts`) y Nginx con `proxy_read_timeout 75s` y `proxy_send_timeout 75s`. Se amplió el margen del healthcheck del API a `timeout 10s / start_period 60s / interval 10s / retries 10`, porque el arranque importa LangChain y Chroma en frío.
- **Único origen**: el frontend usa rutas relativas `/api/v1/*` y Nginx redirige a `http://api:8000`; no se habilitó CORS.
- **Índice RAG**: se montó `./vectorstore_rhythmmentor:/app/vectorstore_rhythmmentor` para que la demo de una sola instancia use el índice sin incluir sus 8 MB en la imagen.
- **Umbral RAG**: al medir distancias L2 de 0.54–0.59, se observó que varias consultas respaldadas caían en abstención con el umbral 0.55. Se subió a 0.62 en `.env`.
- **Prompt de patrón** (`api/servicio/servicios.py`): el prompt se corrigió porque el modelo devolvía `pasos` como arreglo de 16 velocidades (por ejemplo, `[4,0,4,0,...]`). Se aclaró que `pasos` debe listar posiciones sin repetir; se usaron como referencia hi-hat `[0,2,4,6,8,10,12,14]`, snare `[4,12]` y kick `[0,8]`.

## Comandos y resultados de la corrida del 9 de diciembre

| Paso | Comando | Resultado |
| --- | --- | --- |
| Build frontend | Se ejecutó `npm run build` (local) | Éxito, 76 módulos, bundle 199.68 kB (gzip 62.92 kB) |
| Tests frontend | Se ejecutó `npx vitest run` | 40/40 en 10 archivos |
| Validación compose | Se ejecutó `docker compose config --quiet` | Sin errores |
| Build imágenes | Se ejecutó `docker compose build` | Se construyeron `rhythmmentor-api` y `rhythmmentor-frontend` |
| Nginx | Se ejecutó `docker compose exec frontend nginx -t` | `syntax is ok / test is successful` |
| Arranque | Se ejecutó `docker compose up -d` | API healthy, frontend healthy |
| Salud vía proxy | `GET :8080/api/v1/health` | `{"estado":"disponible"}` |
| Index y SPA | `GET :8080/`, `/mis-sesiones`, `/assets/*` | 200 |
| Generación | `POST :8080/api/v1/sessions/generate` (coordinar bombo y caja, 10 min, 60 BPM) | HTTP 200 en 8,7 s; 3 ejercicios; hi_hat corcheas, snare [4,12], kick [0,8]; 1 fuente citada |
| Guardado | `POST :8080/api/v1/sessions` con preview completo + `confirmacion_usuario: true` | HTTP 201, id `d7e6ea91-…` |
| Feedback | `POST :8080/api/v1/sessions/{id}/feedback` | HTTP 201 |
| Historial | `GET :8080/api/v1/sessions?limit=20` | HTTP 200, 1 sesión; sin `respuesta`/`fuentes` (como define el contrato) |
| Progreso | `GET :8080/api/v1/progress?limit=3` | HTTP 200, 1 registro con `completada`, `dificultad_percibida`, contexto de sesión |
| Tests API | `./venv/bin/python -m pytest api/test/test_api.py -q` | 20/20 tras el cambio de prompt |

Al terminar la verificación se ejecutó `docker compose down`; el volumen `sesiones` conserva la sesión guardada.

## Observaciones fuera del alcance de esta tarea

- El endpoint de preguntas sueltas (`POST /api/v1/ask`) no existe y no se simuló (paso 12 opcional).
- `patron` puede llegar `null` o ausente; el frontend ya lo tolera (requisito 3.2).
