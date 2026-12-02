# API de RhythmMentor

Capa de casos, cliente HTTP y pruebas. La aplicación ejecutable y
sus componentes HTTP se organizan en `api/servicio/`; allí viven
las rutas, los esquemas, los errores y la orquestación de RAG, SQLite y progreso.
Se reutilizan los módulos de `src/rhythmmentor/` en vez de duplicar su lógica.

## Servicios HTTP

- `GET /api/v1/health`: estado para el healthcheck.
- `POST /api/v1/sessions/generate`: genera una vista previa con RAG, hasta tres
  autoevaluaciones recientes y patrones rítmicos opcionales por ejercicio.
- `POST /api/v1/sessions`: guarda la vista previa solo si
  `confirmacion_usuario` es `true`; la confirmación no vence por tiempo.
- `GET /api/v1/sessions?limit=20`: historial de sesiones guardadas.
- `POST /api/v1/sessions/{session_id}/feedback`: registra completitud,
  dificultad percibida y comentario opcional.
- `GET /api/v1/progress?limit=3`: devuelve hasta tres autoevaluaciones recientes.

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

Compose monta Chroma en un volumen nombrado, separado del índice local. Para
preparar ese volumen, con `.env` configurado con una clave válida de Gemini,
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
