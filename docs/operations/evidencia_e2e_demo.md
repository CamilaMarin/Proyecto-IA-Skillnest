# Evidencia end-to-end del demo (Docker → Nginx → Frontend → FastAPI)

Fecha: 2026-12-09 · Tarea 10 del spec de frontend (`.kiro/specs/frontend/tasks.md`).

## Decisiones de integración

- **Contexto de build**: ambos servicios construyen con contexto raíz (`.`); el API usa `Dockerfile` raíz y el frontend `frontend/Dockerfile`, cuyas rutas `COPY frontend/...` ya son coherentes con ese contexto. `.dockerignore` se amplió (`frontend/dist`, `docs/gates`, `docs/evaluations`, `examples`, `postman`, `.kiro`) para reducir el contexto transferido sin excluir `docs/prompts`, que el API copia.
- **Timeouts**: el cliente frontend aborta a los 60 s (`frontend/src/api/client.ts`); Nginx se configura con `proxy_read_timeout 75s` y `proxy_send_timeout 75s` para no cortar antes que el cliente. El healthcheck del API pasó de `timeout 5s / start_period 20s` a `timeout 10s / start_period 60s / interval 10s / retries 10` porque el arranque importa langchain/chroma en frío.
- **Único origen**: el frontend llama con rutas relativas `/api/v1/*` y Nginx proxifica a `http://api:8000`; no se abre CORS en ningún servicio.
- **Índice RAG**: el volumen nominal `vectorstore` se sustituyó por bind mount `./vectorstore_rhythmmentor:/app/vectorstore_rhythmmentor` (demo de una sola instancia), para que la generación tenga respaldo sin hornear 8 MB de índice en la imagen.
- **Umbral RAG**: con 0.55 las consultas típicas caían en abstención (distancias L2 0.54–0.59 medidas contra el índice). Se subió `RHYTHMENTOR_RAG_MAX_DISTANCE` a 0.62 en `.env`.
- **Prompt de patrón** (`api/servicio/servicios.py`, cambio mínimo en archivo trackeado y limpio): el modelo devolvía `pasos` como arreglo de 16 velocidades (p. ej. `[4,0,4,0,...]`); el prompt ahora aclara que `pasos` es la lista de posiciones sin repetir, con la referencia hi_hat `[0,2,4,6,8,10,12,14]`, snare `[4,12]`, kick `[0,8]`. Tras el cambio la generación devuelve exactamente ese patrón.

## Comandos ejecutados y resultados

| Paso | Comando | Resultado |
| --- | --- | --- |
| Build frontend | `npm run build` (local) | Éxito, 76 módulos, bundle 199.68 kB (gzip 62.92 kB) |
| Tests frontend | `npx vitest run` | 40/40 en 10 archivos |
| Validación compose | `docker compose config --quiet` | Sin errores |
| Build imágenes | `docker compose build` | `rhythmmentor-api` y `rhythmmentor-frontend` construidas |
| Nginx | `docker compose exec frontend nginx -t` | `syntax is ok / test is successful` |
| Arranque | `docker compose up -d` | API healthy, frontend healthy |
| Salud vía proxy | `GET :8080/api/v1/health` | `{"estado":"disponible"}` |
| Index y SPA | `GET :8080/`, `/mis-sesiones`, `/assets/*` | 200 |
| Generación | `POST :8080/api/v1/sessions/generate` (coordinar bombo y caja, 10 min, 60 BPM) | HTTP 200 en 8,7 s; 3 ejercicios; hi_hat corcheas, snare [4,12], kick [0,8]; 1 fuente citada |
| Guardado | `POST :8080/api/v1/sessions` con preview completo + `confirmacion_usuario: true` | HTTP 201, id `d7e6ea91-…` |
| Feedback | `POST :8080/api/v1/sessions/{id}/feedback` | HTTP 201 |
| Historial | `GET :8080/api/v1/sessions?limit=20` | HTTP 200, 1 sesión; sin `respuesta`/`fuentes` (como define el contrato) |
| Progreso | `GET :8080/api/v1/progress?limit=3` | HTTP 200, 1 registro con `completada`, `dificultad_percibida`, contexto de sesión |
| Tests API | `./venv/bin/python -m pytest api/test/test_api.py -q` | 20/20 tras el cambio de prompt |

Los contenedores se detuvieron con `docker compose down` al terminar la verificación; el volumen `sesiones` conserva la sesión guardada.

## Observaciones fuera del alcance de esta tarea

- El endpoint de preguntas sueltas (`POST /api/v1/ask`) no existe y no se simuló (paso 12 opcional).
- `patron` puede llegar `null` o ausente; el frontend ya lo tolera (requisito 3.2).
