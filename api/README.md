# API de RhythmMentor

Capa de casos, cliente HTTP y pruebas. La aplicación ejecutable y
sus componentes HTTP se organizan en `api/servicio/`; allí viven
las rutas, los esquemas, los errores y la orquestación de RAG, SQLite y progreso.
Se reutilizan los módulos de `src/rhythmmentor/` en vez de duplicar su lógica.

## Servicios HTTP

| Método y ruta | Propósito | Parámetros/cuerpo | Éxito |
|---|---|---|---|
| `GET /api/v1/health` | Healthcheck del servicio. | Sin parámetros ni cuerpo. | `200`, `{ "estado": "disponible" }`. |
| `POST /api/v1/sessions/generate` | Genera una vista previa con RAG y hasta tres autoevaluaciones recientes. No la guarda. | JSON `SolicitudGenerar`: `nivel` (1–80 caracteres), `objetivo` (3–500), `duracion_total_minutos` (1–240), `tempo_inicial_bpm` opcional (1–300). | `200`, `SesionGenerada` con ejercicios, respuesta, fuentes y progreso considerado. |
| `POST /api/v1/sessions` | Persiste una sesión aprobada explícitamente. | JSON `SolicitudGuardar`: campos de `SesionGenerada` y `confirmacion_usuario: true`. | `201`, `SesionGuardada` con ID y marcas de tiempo. |
| `GET /api/v1/sessions?limit=20` | Lista sesiones, de más reciente a más antigua, con sus resultados de práctica asociados. | `limit` opcional; predeterminado 20, entre 1 y 100. | `200`, `{ "sesiones": [...] }`; cada resultado incluye su fecha de registro (`creado_en`). |
| `POST /api/v1/sessions/{session_id}/feedback` | Asocia una autoevaluación con una sesión. | `session_id` en la ruta; JSON `Feedback`: `completada`, `dificultad_percibida` (1–5), `comentario` opcional (hasta 2000 caracteres). | `201`, `FeedbackRegistrado`. |
| `GET /api/v1/progress?limit=3` | Devuelve autoevaluaciones recientes con datos de sesión. | `limit` opcional; predeterminado 3, entre 1 y 3. | `200`, `{ "registros": [...] }`. |

Los esquemas completos se publican en [`/api/openapi.json`](http://localhost:8080/api/openapi.json)
y se pueden explorar y ejecutar desde [`/api/docs`](http://localhost:8080/api/docs).
Los ejemplos de solicitud aparecen en OpenAPI. Los ejemplos de respuesta se
incluyen en los esquemas OpenAPI y debajo; los UUID y marcas de tiempo de las
respuestas persistidas son ilustrativos porque se generan en cada petición.

### Ejemplos de uso

#### `GET /api/v1/health` — `200`

```json
{"estado":"disponible"}
```

#### `POST /api/v1/sessions/generate` — `200`

Solicitud:

```json
{
  "nivel": "principiante",
  "objetivo": "calentamiento",
  "duracion_total_minutos": 8,
  "tempo_inicial_bpm": 60
}
```

Respuesta de ejemplo —la generación y las fuentes pueden variar—:

```json
{
  "nivel": "principiante",
  "objetivo": "calentamiento",
  "duracion_total_minutos": 8,
  "tempo_inicial_bpm": 60,
  "ejercicios": [
    {
      "nombre": "Calentamiento de muñecas y pies",
      "instrucciones": "Realiza movimientos suaves de estiramiento y toca golpes simples sobre la tarola manteniendo el pulso a 60 bpm.",
      "duracion_minutos": 4,
      "tempo_bpm": 60,
      "patron": {
        "compas": "4/4",
        "subdivisiones_por_compas": 16,
        "bpm": 60,
        "pistas": [
          {"instrumento":"hi_hat","pasos":[0,4,8,12]},
          {"instrumento":"snare","pasos":[4,12]},
          {"instrumento":"kick","pasos":[0,8]}
        ]
      }
    },
    {
      "nombre": "Independencia básica y respiración",
      "instrucciones": "Mantén el pulso constante integrando notas fantasma suaves y prestando atención a la postura.",
      "duracion_minutos": 4,
      "tempo_bpm": 60,
      "patron": {
        "compas": "4/4",
        "subdivisiones_por_compas": 16,
        "bpm": 60,
        "pistas": [
          {"instrumento":"hi_hat","pasos":[0,2,4,6,8,10,12,14]},
          {"instrumento":"snare","pasos":[4,12]},
          {"instrumento":"kick","pasos":[0,10]}
        ]
      }
    }
  ],
  "respuesta": "La evidencia disponible en las fuentes de RhythmMentor es insuficiente para responder sobre rutinas de calentamiento [1].",
  "fuentes": {"1":"Catálogo propio de RhythmMentor: Escucha y autorrevisión de un fragmento"},
  "progreso_considerado": 2
}
```

Errores documentados: `422` para cuerpo inválido, `502` si falla el proveedor o
la generación y `503` si falta configurar la clave. Ejemplo `503`:

```json
{"codigo":"http_503","mensaje":"El servicio de generación no está configurado."}
```

La generación también responde `422` si el filtro de seguridad bloquea el
objetivo; en ese caso no devuelve errores por campo:

```json
{"codigo":"entrada_invalida","mensaje":"El objetivo contiene instrucciones que no se pueden procesar."}
```
El frontend muestra este mensaje de la API en el banner general. La cobertura de
fuentes se informa por separado: una rutina genérica puede seguir generándose
cuando el objetivo de práctica no encuentra respaldo en el corpus; la política
de ese caso está pendiente de decisión en [`docs/TODO.md`](../docs/TODO.md).

#### `POST /api/v1/sessions` — `201`

Solicitud (la sesión suele ser el resultado revisado de `sessions/generate`):

```json
{
  "nivel":"principiante",
  "objetivo":"calentamiento",
  "duracion_total_minutos":8,
  "tempo_inicial_bpm":60,
  "ejercicios":[{
    "nombre":"Pulso básico",
    "instrucciones":"Tocar negras en el hi-hat siguiendo el metrónomo.",
    "duracion_minutos":8,
    "tempo_bpm":60,
    "patron":null
  }],
  "respuesta":"Sesión revisada por la persona usuaria.",
  "fuentes":{},
  "progreso_considerado":0,
  "confirmacion_usuario":true
}
```

Respuesta de ejemplo:

```json
{
  "id":"c1a4a9b0-7d6f-4ef1-9f40-2cc6a70f2e12",
  "creado_en":"2026-12-02T12:00:00+00:00",
  "actualizado_en":"2026-12-02T12:00:00+00:00",
  "nivel":"principiante",
  "objetivo":"calentamiento",
  "duracion_total_minutos":8,
  "tempo_inicial_bpm":60,
  "ejercicios":[{
    "nombre":"Pulso básico",
    "instrucciones":"Tocar negras en el hi-hat siguiendo el metrónomo.",
    "duracion_minutos":8,
    "tempo_bpm":60,
    "patron":null
  }]
}
```

Devuelve `400` si `confirmacion_usuario` es falso; `422` si el cuerpo o las
duraciones no son válidos. La API no guarda una vista previa sin confirmación.

#### `GET /api/v1/sessions?limit=20` — `200`

```json
{"sesiones":[{
  "id":"c1a4a9b0-7d6f-4ef1-9f40-2cc6a70f2e12",
  "creado_en":"2026-12-02T12:00:00+00:00",
  "actualizado_en":"2026-12-02T12:00:00+00:00",
  "nivel":"principiante",
  "objetivo":"calentamiento",
  "duracion_total_minutos":8,
  "tempo_inicial_bpm":60,
  "resultados":[{
    "id":"baf3d247-f218-4530-905f-3d0c54a8fca5",
    "session_id":"c1a4a9b0-7d6f-4ef1-9f40-2cc6a70f2e12",
    "creado_en":"2026-12-02T12:10:00+00:00",
    "completada":true,
    "dificultad_percibida":3,
    "comentario":"Pude mantener el pulso."
  }],
  "ejercicios":[{
    "nombre":"Pulso básico",
    "instrucciones":"Tocar negras en el hi-hat siguiendo el metrónomo.",
    "duracion_minutos":8,
    "tempo_bpm":60,
    "patron":null
  }]
}]}
```

#### `POST /api/v1/sessions/{session_id}/feedback` — `201`

Solicitud:

```json
{"completada":true,"dificultad_percibida":3,"comentario":"Pude mantener el pulso."}
```

Respuesta de ejemplo:

```json
{
  "id":"baf3d247-f218-4530-905f-3d0c54a8fca5",
  "session_id":"c1a4a9b0-7d6f-4ef1-9f40-2cc6a70f2e12",
  "creado_en":"2026-12-02T12:10:00+00:00",
  "completada":true,
  "dificultad_percibida":3,
  "comentario":"Pude mantener el pulso."
}
```

Devuelve `404` si `session_id` no corresponde a una sesión guardada y `422` si
el cuerpo no cumple el esquema.

#### `GET /api/v1/progress?limit=3` — `200`

```json
{"registros":[{
  "id":"baf3d247-f218-4530-905f-3d0c54a8fca5",
  "session_id":"c1a4a9b0-7d6f-4ef1-9f40-2cc6a70f2e12",
  "creado_en":"2026-12-02T12:10:00+00:00",
  "completada":true,
  "dificultad_percibida":3,
  "comentario":"Pude mantener el pulso.",
  "nivel":"principiante",
  "objetivo":"calentamiento",
  "tempo_inicial_bpm":60,
  "duracion_total_minutos":8
}]}
```

Las rutas admiten además errores comunes `404` (recurso inexistente), `405`
(método no permitido), `422` (entrada inválida) y `500` (error interno
inesperado), con el formato uniforme `{"codigo":"...","mensaje":"..."}`.

La generación requiere `GEMINI_API_KEY` o `GOOGLE_API_KEY` y un índice Chroma
disponible. Health, guardado y consulta local no llaman al modelo. SQLite es un
archivo local de la API, no un servicio/contenedor adicional. En Compose,
`RHYTHMENTOR_DB_PATH=/app/data/sesiones.db` apunta al volumen nombrado `sesiones`
montado en `/app/data`; así la base sobrevive al reemplazo o reinicio del
contenedor. Fuera de Docker, por defecto guarda en `data/sesiones.db`.

## Patrón rítmico

El campo `patron` de cada ejercicio puede ser `null` o contener `compas`,
`subdivisiones_por_compas` (16), `bpm` y `pistas`. Cada pista contiene un
`instrumento` y posiciones de paso enteras entre 0 y 15. El cliente dibuja y
reproduce esos datos; no extrae golpes desde las instrucciones en texto.

## Ejecución local

Desde la raíz del proyecto:

```bash
uvicorn api.servicio.main:app --reload
```

Con el servidor en ejecución, abre `http://127.0.0.1:8000/api/docs` para usar
la documentación interactiva de FastAPI. Desde esa página puedes revisar y
probar las rutas de la API. El esquema OpenAPI se sirve en
`http://127.0.0.1:8000/api/openapi.json`.
`api/main.py` se conserva como punto de entrada compatible para
`uvicorn api.main:app --reload`.

Para generar sesiones localmente, configura `GEMINI_API_KEY` en `.env` y crea
el índice Chroma local si todavía no existe:

```bash
python -m src.rhythmmentor.rag.indexar_corpus --aplicar
```

Para ejecutar las pruebas internas: `pytest api/test/test_api.py`. Para probar
un servicio levantado con el cliente externo, ejecutar
`python -m api.cliente_externo`; para crear el registro de resultados de pruebas,
ejecutar `python -m api.registrar_pruebas` con la API levantada en
`http://127.0.0.1:8000`. El archivo se guarda en `api/docs/registro_pruebas.md`.

## Ejecución con Docker Compose

Compose monta el índice Chroma de `./vectorstore_rhythmmentor` directamente en
el contenedor, para el demo local de una sola instancia. Para preparar o
actualizar el índice, con `.env` configurado con una clave válida de Gemini,
ejecuta desde la raíz:

```bash
docker compose run --build --rm api python -m src.rhythmmentor.rag.indexar_corpus --aplicar
docker compose up --build -d
```

La documentación interactiva queda en `http://localhost:8080/api/docs` y el
esquema OpenAPI en `http://localhost:8080/api/openapi.json`. Comprueba también
`http://localhost:8080/api/v1/health` y luego genera el registro a través del
proxy del frontend:

```bash
python -m api.registrar_pruebas http://localhost:8080
```

La generación real usa Gemini y puede consumir cuota. El registro queda en
`api/docs/registro_pruebas.md`.

## Pruebas desde Postman

La colección versionada en el workspace de Postman está en
`postman/RhythmMentor · Core 36/`; contiene la carpeta **Casos Core 36** con
las solicitudes en archivos `.request.yaml`. Abre esa colección en Postman y
ejecuta los casos en orden. Su definición y la variable `baseUrl` están en
`postman/RhythmMentor · Core 36/.resources/definition.yaml`:
`http://localhost:8080` para Docker Compose. Para la API local, cambia el valor
a `http://127.0.0.1:8000`.

La solicitud V-03 guarda `sessionId` en la colección para que V-04, V-05 y V-06
lo reutilicen al comprobar historial y progreso. V-02 y V-07 llaman a Gemini y pueden
consumir cuota. V-03 y V-05 escriben datos sintéticos en SQLite; con Compose,
esos datos permanecen en el volumen `sesiones` incluso después de reiniciar los
contenedores. Usa una base de pruebas si no quieres conservar esos registros.
