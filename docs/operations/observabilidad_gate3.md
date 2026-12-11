# Observabilidad de generación — Gate 3

## Qué se registra

Cada solicitud HTTP a la API, incluidas las bloqueadas o fallidas, añade una línea a `solicitudes_api.jsonl`. El registro contiene:

- fecha UTC, método, ruta FastAPI normalizada, estado HTTP, resultado, latencia total y `trace_id`;
- métricas mínimas por ruta: confirmación/cantidad de ejercicios al guardar, conteo de sesiones/progreso y estado de salud; no se guardan ejercicios ni comentarios;
- para generación: nivel/objetivo, estado, latencias por etapa, tokens/costo cuando están disponibles;
- `codigo_error` y `tipo_error` para respuestas fallidas; prompt injection lleva `codigo_error: prompt_injection_detectada` y `etapa_bloqueo` (`objetivo_entrada`, `consulta_rag` o `contexto_rag`).

El registro no incluye cuerpos completos, respuestas, prompts ni credenciales. La pregunta de generación se conserva para cumplir la evidencia de R12; por eso los JSONL locales se excluyen de Git. En una demo no se deben incluir datos personales en el objetivo. Cada respuesta incluye el header `X-Trace-ID` para correlacionar el evento API con los eventos RAG.

El costo corresponde a tokens de entrada/salida de las llamadas de chat. Según la indicación docente, **no incluye embeddings**. Si faltan tokens de una etapa de modelo, `costo_generacion_estimado_usd` queda `null` y `tokens_completos` es `false`; no se presenta un costo parcial como total.

## Archivos y acceso

| Registro | Fuera de Docker | Dentro de Docker Compose | Contenido |
|---|---|---|---|
| Solicitudes API | `logs/solicitudes_api.jsonl` | `/app/logs/solicitudes_api.jsonl` | Una línea por ruta HTTP, con métricas resumidas y datos de generación cuando aplica. |
| Eventos RAG | `rag_logs_rhythmmentor.jsonl` | `/app/logs/rag_runtime.jsonl` | Recuperación, filtros, citas y estado; comparte `trace_id` y no guarda la pregunta. |
| Benchmark fijo | `registros_latencia_costo_rhythmmentor.jsonl` | No se ejecuta por Compose | Corridas manuales del banco; no es el registro por solicitud del frontend. |

Compose monta el volumen nombrado `logs` en `/app/logs`. El volumen permanece al ejecutar `docker compose down` y al recrear los contenedores; `docker compose down -v` lo elimina.

Consultar desde el contenedor:

```bash
docker compose exec api sh -lc 'tail -n 5 /app/logs/solicitudes_api.jsonl'
docker compose exec api sh -lc 'tail -n 5 /app/logs/rag_runtime.jsonl'
```

Exportar ambos archivos al directorio local `logs/` para abrirlos o entregarlos:

```bash
mkdir -p logs
docker compose cp api:/app/logs/solicitudes_api.jsonl ./logs/solicitudes_api.jsonl
docker compose cp api:/app/logs/rag_runtime.jsonl ./logs/rag_runtime.jsonl
```

`logs/` está ignorado por Git porque el registro de generación conserva el objetivo de cada solicitud. Revisar y redactar cualquier dato antes de compartirlo.

## Alcance

El volumen Docker es persistencia local para la demo; no es un sistema centralizado de producción. Para producción se recomienda emitir registros estructurados a stdout y conectarlos al servicio de logs de la plataforma, con acceso por roles, retención, búsqueda por `trace_id`, redacción de datos y alertas. El despliegue actual no configura ese servicio.
