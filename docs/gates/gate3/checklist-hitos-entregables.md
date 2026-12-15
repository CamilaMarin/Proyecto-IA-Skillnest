# Checklist de hitos y entregables Gate 3

Este checklist relaciona cada periodo del calendario con sus tareas y entregables. Incluye los cores de la Unidad 3 relacionados con el Gate 3: **34, 36, 38 y S2** son parte del trabajo comprometido; **41, 43 y 45 quedan como opcionales** y no bloquean la entrega. Cada tarea identifica el core, el Gate 3 o un extra fuera del MVP.

## Etiquetas

- **[CORE 34]**, **[CORE 36]**, **[CORE 38]**, **[CORE S2]**: entregables comprometidos de cada actividad core indicada.
- **[OPCIONAL · CORE 41/43/45]**: ampliaciones académicas que pueden realizarse si hay tiempo; no son criterio de cierre del Gate 3.
- **[GATE 3]** Requisito funcional o evidencia comprometida en la ficha de diseño.
- **[EXTRA]** Funcionalidad fuera del alcance actual; no bloqueará el Gate 3.

Una tarea puede llevar más de una etiqueta cuando contribuye a ambos entregables.

## Punto de partida

- [x] Se crearon las carpetas `api/` y `frontend/`.
- [x] Se movieron a `api/` los primeros ejemplos de FastAPI, esquemas, errores y cliente externo.
- [x] Adaptar los ejemplos de clase a los contratos HTTP de RhythmMentor; la aplicación vive en `api/servicio/` y `api/` conserva los casos, el cliente y las pruebas de Core 36.
- [x] Añadir FastAPI a `requirements.txt` con versión fija. El proyecto ya fija versiones de Uvicorn, Pydantic, `httpx2` y pytest.

## Hitos y tareas

### H1 · 30 nov.–2 dic. · contratos y base de API · 10 h

- [x] **[CORE 36]** Definir modelos Pydantic para las solicitudes reales de RhythmMentor; validar campos requeridos, texto vacío, duración positiva, BPM y dificultad entre 1 y 5.
- [x] **[CORE 36]** Aplicar errores HTTP uniformes: `404` para recursos inexistentes, `405` para método no permitido y `422` para entradas inválidas; mantener `500` genérico para el cliente y sin secretos/datos de entrada en el registro.
- [x] **[CORE 36]** Documentar las respuestas de error de cada endpoint en OpenAPI (`/api/docs`).
- [x] **[GATE 3]** Implementar `GET /api/v1/health` y el contrato de generación previsto en la ficha y el plan de API.
- [x] **[GATE 3]** Mantener la lógica de generación en `src/rhythmmentor/` y delegar desde `api/servicio/`, sin duplicar RAG o sesiones.

**Entregables:** `api/servicio/main.py`, `api/servicio/esquemas.py`, `api/servicio/errores.py`, `requirements.txt`; OpenAPI con los contratos acordados.

### H2 · 3–5 dic. · integración y casos HTTP · 11 h

- [x] **[GATE 3]** Conectar la generación con RAG y devolver fuentes; cubrir una consulta respaldada y una consulta sin respaldo. Ver [evidencia end-to-end](../../operations/evidencia_e2e_demo.md).
- [x] **[GATE 3]** Persistir feedback y preparar la consulta de las tres autoevaluaciones más recientes.
- [x] **[CORE 36]** Crear `api/casos.py` con casos propios del servicio: al menos tres válidos y cinco inválidos; incluir los estados `404`, `405` y `422`.
- [x] **[CORE 36]** Incluir un caso válido por cada endpoint expuesto y un caso de resultado vacío/abstención. Añadir casos inválidos para campos ausentes, límites/tipos incorrectos, JSON inválido, recurso inexistente y método no permitido, según aplique a las rutas reales.
- [x] **[CORE 36]** Vincular en la descripción de cada caso el CA de la ficha que verifica y usar fragmentos `contiene` breves y estables.
- [x] **[GATE 3]** Avanzar el formulario web usando respuestas simuladas, sin esperar a que termine el backend.

**Entregables:** `api/casos.py`; integración RAG; feedback inicial; frontend con datos de prueba.

### H3 · 6–8 dic. · progreso, guardado y pruebas internas · 11 h

- [x] **[GATE 3]** Completar feedback SQLite y consultar las tres autoevaluaciones más recientes; el flujo se recorrió vía API en [la evidencia end-to-end](../../operations/evidencia_e2e_demo.md).
- [x] **[GATE 3]** Se añadieron pruebas con cero, una y cuatro autoevaluaciones; la de cuatro confirma que se consideran las tres más recientes y se excluye la más antigua. Ver `api/test/test_api.py` y `tests/test_limite_tempo_progreso.py`.
- [x] **[GATE 3]** Aplicar la regla de adaptación y exigir confirmación explícita antes de guardar; cubrir el rechazo sin confirmación. La confirmación no tiene vencimiento.
- [x] **[CORE 36]** Crear `api/test/test_api.py`, parametrizado sobre `api/casos.py` con `fastapi.testclient.TestClient`, y comprobar estado y contenido esperado para cada caso.
- [x] **[CORE 36]** Ejecutar los casos desde `pytest` y comprobar que los errores `404`, `405` y `422` mantienen el formato documentado.
- [x] **[CORE 36]** Hacer una prueba de mutación controlada: quitar temporalmente una validación, comprobar que el caso relacionado falla y restaurar la validación.
- [x] **[GATE 3]** Implementar la cuadrícula de 16 pasos y reproducción/pausa local en el frontend.

**Entregables:** `api/test/test_api.py`; feedback y confirmación de guardado cubiertos; adaptación probada con cero, una y cuatro autoevaluaciones; patrón visual y reproducción implementados.

### H4 · 9–11 dic. · integración navegador/servicio y contenedores · 12 h

- [x] **[CORE 36]** Adaptar `api/cliente_externo.py` para ejecutar la misma tabla `CASOS` contra la API levantada, usando `httpx2`; no duplicar los casos en el cliente.
- [x] **[CORE 36]** Ejecutar manualmente desde un cliente HTTP al menos una solicitud válida y una inválida; verificar también el contenido de `/api/docs`.
- [x] **[GATE 3]** Conectar el frontend real a generación, fuentes, confirmación de guardado y registro de feedback. Ver [evidencia end-to-end](../../operations/evidencia_e2e_demo.md).
- [x] **[GATE 3]** Preparar los servicios de frontend y API en Docker Compose, inyectar secretos por entorno y montar volúmenes para SQLite/Chroma.
- [x] **[CORE 38] [GATE 3]** Adjuntar la captura de los contenedores Docker Compose activos: [evidencia_docker_compose.png](evidencias/evidencia_docker_compose.png).
- [x] **[GATE 3]** Preparar la matriz de casos válidos e inválidos para los criterios CA de la ficha en `api/casos.py` y el registro de resultados.

**Entregables:** `api/cliente_externo.py`; frontend conectado; `compose.yaml`, persistencia configurada y [captura de Docker Compose](evidencias/evidencia_docker_compose.png).

### H5 · 12–14 dic. · registro, end-to-end y entrega · 11,5 h

- [x] **[CORE 36]** Crear `api/registrar_pruebas.py`: comprobar la cobertura mínima de casos, ejecutar la tabla contra el servicio en marcha y finalizar con código distinto de cero si hay errores.
- [x] **[CORE 36]** Ejecutar `python -m api.registrar_pruebas` y generar `api/docs/registro_pruebas.md` con fecha, servicio probado, resultado y una fila por caso; repetir la corrida final antes de entregar y confirmar que todos los casos pasan.
- [x] **[CORE 36]** Confirmar que las dependencias requeridas —FastAPI, Uvicorn, Pydantic, `httpx2` y pytest— están fijadas en el `requirements.txt` del proyecto.
- [x] **[GATE 3]** Ejecutar el recorrido end-to-end con Gemini/Chroma reales y datos de demo a través de Docker Compose; verificar generación, guardado, feedback, historial y progreso en [la evidencia](../../operations/evidencia_e2e_demo.md).
- [x] **[GATE 3]** Medir latencia/costo y registrar el estado de CA-01 a CA-23 en [el informe de resultados](resultados_ca_2026-12-15.md). La entrega se cierra con CA-14 como línea base con salvedad de alcance; CA-15 cumplió 20/20 dentro de 30 s.
- [x] **[GATE 3]** Evaluar y documentar CA-14: la suite actual de 20 consultas obtuvo P@3 = 0,294, R@3 = 0,659 y F1 = 0,377. P@3/R@3 quedan bajo 0,70; se conserva ese resultado sin alterar métricas ni umbral. Se deja para una etapa posterior cargar los 500 ejercicios aún no indexados y repetir la medición ampliada.
- [x] **[GATE 3]** Repetir CA-15 con pausa de 15 s entre consultas y espera configurada de 180 s antes de un reintento: se completaron 20/20 respuestas HTTP 200, todas dentro de 30 s y sin reintentos. El costo estimado total fue USD 0,0516016. La corrida parcial previa con errores 502 se conserva.
- [x] **[GATE 3]** Documentar instalación y ejecución vigentes en el README principal y en `api/README.md`.
- [x] **[GATE 3]** Se realizó la demo en vivo y se probó el flujo completo; el registro se actualizó el 15 de diciembre en [evidencia E2E](../../operations/evidencia_e2e_demo.md). No quedó anotada la fecha exacta de la presentación, su duración, los comandos ni las salidas. No se exige video.

**Entregables:** `api/registrar_pruebas.py`, `api/docs/registro_pruebas.md`, evidencia end-to-end y README actualizado.

### Tareas transversales de los cores 38 y S2; extras opcionales de 41, 43 y 45

Core 38 y S2 completan entregables comprometidos. Los ítems de Core 41, 43 y 45 se conservan como referencia opcional y no son bloqueantes.

- [x] **[CORE 38] [GATE 3]** Componer frontend y API en Docker Compose, con healthchecks y orden de arranque configurados.
- [x] **[CORE 38] [GATE 3]** Verificar el flujo desde una instalación limpia y tras reiniciar los servicios.
- [x] **[CORE 38] [GATE 3]** Mantener claves y secretos fuera de imágenes y del repositorio: configurar variables de entorno, documentar `.env.example` y excluir `.env`.
- [x] **[CORE 38] [GATE 3]** Verificar que, sin una clave configurada, la aplicación responda de forma controlada y no exponga secretos.
- [ ] **[OPCIONAL · CORE 41]** Registrar una ejecución end-to-end reproducible con fecha/commit, comandos, modo de ejecución, servicios reales o simulados, resultados, fallos corregidos y aspectos no probados.
- [x] **[OPCIONAL · CORE 41]** Evidencia end-to-end ya disponible: [evidencia](../../operations/evidencia_e2e_demo.md).
- [ ] **[OPCIONAL · CORE 43]** Mantener una matriz de riesgos específica de Gate 3 con probabilidad/impacto, mitigación, responsable y riesgo residual.
- [ ] **[OPCIONAL · CORE 43]** Verificar mitigaciones con pruebas o evidencia observable y registrar resultados junto a la matriz.
- [ ] **[OPCIONAL · CORE 45]** Registrar decisiones de arquitectura vigentes, alternativas y razones, incluidos límites conocidos y decisiones revisables.
- [x] **[CORE 36 · REQUERIDO]** Documentar cada endpoint con método, ruta, propósito, parámetros/cuerpo, respuestas y ejemplos; mantenerla coherente con OpenAPI en [`api/README.md`](../../../api/README.md).
- [ ] **[OPCIONAL · CORE 45]** Realizar una prueba de transferencia desde un entorno limpio o por una persona que no escribió la API.
- [x] **[CORE S2] [GATE 3]** Se preparó y realizó una demostración en vivo del recorrido principal end-to-end: arranque, generación, fuentes, feedback/guardado y una condición sin respaldo. La fecha exacta de la presentación no quedó anotada; el registro está en [evidencia E2E](../../operations/evidencia_e2e_demo.md).
- [x] **[CORE S2] [GATE 3]** Se preparó y presentó la defensa técnica. La comprobación de cada afirmación contra evidencia está en el [informe de resultados](resultados_ca_2026-12-15.md); no se registraron tiempos ni salidas de la presentación.
- [x] **[CORE S2]** Verificar los criterios no compensables y reunir código/contenedor, README, matrices de prueba y riesgo, evidencia de demo y defensa en el [resumen de cierre S2](cierre_s2_no_compensables_2026-12-15.md). NC-1 a NC-4 cumplen según la evidencia disponible. Gate 3 y S2 quedan cerrados para el alcance entregado, con la salvedad de CA-14 y su evaluación futura tras ampliar el corpus.

**Entregables comprometidos:** `compose.yaml`, `.env.example`, `.gitignore`, documentación de API de Core 36 y evidencia/guion de demo y defensa. **Opcionales:** registro reproducible ampliado (Core 41), matriz de riesgos verificada (Core 43), decisiones/limitaciones y prueba de transferencia (Core 45).

## Mapa de cores y entregables

| Core | Entregable principal | Ubicación prevista | Hito(s) |
| --- | --- | --- | --- |
| 34 | Criterios de aceptación y plan por hitos | `docs/gates/gate3/ficha-diseno-funcional.md`, calendario y este checklist | H1–H5 (base ya preparada; mantener trazabilidad) |
| 36 | API validada, casos, pruebas, cliente y registro de pruebas HTTP | `api/servicio/`, `api/`, `api/test/test_api.py`, `api/docs/registro_pruebas.md` | H1–H5 |
| 38 | Servicios compuestos y gestión segura de secretos | `compose.yaml`, `Dockerfile`/configuración API y frontend, `.env.example`, `.gitignore`, README | H4–H5 |
| 41 | Registro reproducible ampliado (opcional; ya existe evidencia E2E) | `docs/gates/gate3/registro_ejecucion.md` | Opcional · H5 |
| 43 | Matriz de riesgos de Gate 3 con mitigaciones verificadas | `docs/gates/gate3/matriz_riesgos.md` | Opcional · H3–H5 |
| 45 | Decisiones, limitaciones y prueba de transferencia | `docs/architecture/decision-arquitectura.md`, `docs/gates/gate3/limitaciones.md` | Opcional · H1, H4–H5 |
| S2 | Aplicación end-to-end, demo en vivo y defensa técnica | README, `docs/gates/gate3/guion_demo.md`, `docs/gates/gate3/defensa.md`, evidencia | H5 |

Las ubicaciones son la propuesta de organización del repositorio. Si ya existe un documento equivalente, se actualiza ese archivo en vez de crear duplicados. Los cores 41, 43 y 45 son opcionales y no amplían la carga comprometida de H4–H5.

## Extras fuera del plan comprometido

- [ ] **[EXTRA]** Autenticación de API y operación multiusuario.
- [ ] **[EXTRA]** Streaming, multiagente o trazas LangSmith.
- [ ] **[EXTRA]** Despliegue público, edición/eliminación avanzada de sesiones, integración MIDI o partitura tradicional con VexFlow.

Se pueden retomar después del Gate 3 si queda tiempo; no desplazan las tareas Core 36 ni los criterios obligatorios del Gate.

## Mapa de entregables del Core 36

La actividad del curso usa una carpeta `servicio/`; la aplicación FastAPI y sus módulos de ejecución se organizan en `api/servicio/`. `api/` conserva también la tabla de casos, el cliente externo, el registro de Core 36 y las pruebas solicitadas para esta actividad:

| Entregable de la actividad | Ubicación en este proyecto | Estado |
| --- | --- | --- |
| Servicio FastAPI, esquemas y errores | `api/servicio/main.py`, `api/servicio/esquemas.py`, `api/servicio/errores.py`, `api/servicio/servicios.py` | Verificado en Docker; 17/17 casos externos aprobados el 2026-12-15. Registro en `docs/gates/gate3/evidencias/registro_api_2026-12-15.md`. |
| Casos válidos e inválidos | `api/casos.py` | Ejecutados contra la API en Docker; 17/17 aprobados. |
| Pruebas internas | `api/test/test_api.py` | `./venv/bin/python -m pytest -q`: 144 aprobadas el 2026-12-15. |
| Cliente HTTP externo | `api/cliente_externo.py` | Reutiliza `api/casos.py`; la matriz se ejecutó contra la API levantada en Docker. |
| Generador del registro externo | `api/registrar_pruebas.py` | Ejecutado contra la API del contenedor el 2026-12-15; 17/17 casos. |
| Registro generado | `docs/gates/gate3/evidencias/registro_api_2026-12-15.md` | El reporte fechado se conserva junto a las demás evidencias de Gate 3. |
| Dependencias con versiones fijas | `requirements.txt` | FastAPI, Uvicorn, Pydantic, `httpx2` y pytest tienen versiones fijadas. |

## Relación con la planificación vigente

- [Ficha funcional, criterios e hitos](ficha-diseno-funcional.md)
- [Calendario y carta Gantt](calendario-estimacion-incluye-fines-de-semana.md)
- [Plan de frontend y API](planificacion-frontend-api.md)
