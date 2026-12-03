# Checklist de hitos y entregables Gate 3

Este checklist relaciona cada periodo del calendario con sus tareas y entregables. Incluye los cores de la Unidad 3 que alimentan el Gate 3: bloques **34, 36, 38, 41, 43, 45 y S2**. Cada tarea identifica el core, el Gate 3 o un extra fuera del MVP.

## Etiquetas

- **[CORE 34]**, **[CORE 36]**, **[CORE 38]**, **[CORE 41]**, **[CORE 43]**, **[CORE 45]**, **[CORE S2]**: entregables de cada actividad core indicada.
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

- [ ] **[GATE 3]** Conectar la generación con RAG y devolver fuentes; cubrir una consulta respaldada y una consulta sin respaldo.
- [ ] **[GATE 3]** Persistir feedback y preparar la consulta de las tres autoevaluaciones más recientes.
- [x] **[CORE 36]** Crear `api/casos.py` con casos propios del servicio: al menos tres válidos y cinco inválidos; incluir los estados `404`, `405` y `422`.
- [x] **[CORE 36]** Incluir un caso válido por cada endpoint expuesto y un caso de resultado vacío/abstención. Añadir casos inválidos para campos ausentes, límites/tipos incorrectos, JSON inválido, recurso inexistente y método no permitido, según aplique a las rutas reales.
- [x] **[CORE 36]** Vincular en la descripción de cada caso el CA de la ficha que verifica y usar fragmentos `contiene` breves y estables.
- [ ] **[GATE 3]** Avanzar el formulario web usando respuestas simuladas, sin esperar a que termine el backend.

**Entregables:** `api/casos.py`; integración RAG; feedback inicial; frontend con datos de prueba.

### H3 · 6–8 dic. · progreso, guardado y pruebas internas · 11 h

- [ ] **[GATE 3]** Completar el feedback SQLite y las pruebas con cero, una y cuatro autoevaluaciones; confirmar que solo se consideran las tres más recientes.
- [ ] **[GATE 3]** Aplicar la regla de adaptación documentada y guardar solo con confirmación explícita; verificar ausencia de confirmación y rechazo sin escritura. La confirmación no tiene vencimiento.
- [x] **[CORE 36]** Crear `api/test/test_api.py`, parametrizado sobre `api/casos.py` con `fastapi.testclient.TestClient`, y comprobar estado y contenido esperado para cada caso.
- [x] **[CORE 36]** Ejecutar los casos desde `pytest` y comprobar que los errores `404`, `405` y `422` mantienen el formato documentado.
- [x] **[CORE 36]** Hacer una prueba de mutación controlada: quitar temporalmente una validación, comprobar que el caso relacionado falla y restaurar la validación.
- [ ] **[GATE 3]** Implementar la cuadrícula de 16 pasos y reproducción/pausa local en el frontend.

**Entregables:** `api/test/test_api.py`; feedback, adaptación y guardado cubiertos por pruebas; patrón visual inicial.

### H4 · 9–11 dic. · integración navegador/servicio y contenedores · 12 h

- [x] **[CORE 36]** Adaptar `api/cliente_externo.py` para ejecutar la misma tabla `CASOS` contra la API levantada, usando `httpx2`; no duplicar los casos en el cliente.
- [x] **[CORE 36]** Ejecutar manualmente desde un cliente HTTP al menos una solicitud válida y una inválida; verificar también el contenido de `/api/docs`.
- [ ] **[GATE 3]** Conectar el frontend real a generación, fuentes, confirmación de guardado y registro de feedback.
- [x] **[GATE 3]** Preparar los servicios de frontend y API en Docker Compose, inyectar secretos por entorno y montar volúmenes para SQLite/Chroma.
- [x] **[CORE 38] [GATE 3]** Adjuntar la captura de los contenedores Docker Compose activos: [evidencia_docker_compose.png](evidencias/evidencia_docker_compose.png).
- [ ] **[GATE 3]** Preparar la matriz de casos válidos e inválidos para los criterios CA de la ficha.

**Entregables:** `api/cliente_externo.py`; frontend conectado (pendiente); `compose.yaml`, persistencia configurada y [captura de Docker Compose](evidencias/evidencia_docker_compose.png).

### H5 · 12–14 dic. · registro, end-to-end y entrega · 11,5 h

- [x] **[CORE 36]** Crear `api/registrar_pruebas.py`: comprobar la cobertura mínima de casos, ejecutar la tabla contra el servicio en marcha y finalizar con código distinto de cero si hay errores.
- [x] **[CORE 36]** Ejecutar `python -m api.registrar_pruebas` y generar `api/docs/registro_pruebas.md` con fecha, servicio probado, resultado y una fila por caso; repetir la corrida final antes de entregar y confirmar que todos los casos pasan.
- [x] **[CORE 36]** Confirmar que las dependencias requeridas —FastAPI, Uvicorn, Pydantic, `httpx2` y pytest— están fijadas en el `requirements.txt` del proyecto.
- [ ] **[GATE 3]** Ejecutar el recorrido end-to-end con datos simulados en Docker Compose y comprobar persistencia al reiniciar.
- [ ] **[GATE 3]** Medir latencia/costo, cerrar resultados de CA-01 a CA-23, documentar limitaciones, instalación y ejecución en el README.
- [ ] **[GATE 3]** Preparar la evidencia y el ensayo de demo; dejar del 15 al 17 de diciembre para contingencia final.

**Entregables:** `api/registrar_pruebas.py`, `api/docs/registro_pruebas.md`, evidencia end-to-end y README actualizado.

### Tareas transversales de los cores 38, 41, 43, 45 y S2

Estas tareas completan el alcance académico que no quedaba explícito en el checklist inicial. Se distribuyen en los hitos existentes; no se deben interpretar como extras.

- [x] **[CORE 38] [GATE 3]** Componer frontend y API en Docker Compose, con healthchecks y orden de arranque configurados.
- [x] **[CORE 38] [GATE 3]** Verificar el flujo desde una instalación limpia y tras reiniciar los servicios.
- [x] **[CORE 38] [GATE 3]** Mantener claves y secretos fuera de imágenes y del repositorio: configurar variables de entorno, documentar `.env.example` y excluir `.env`.
- [x] **[CORE 38] [GATE 3]** Verificar que, sin una clave configurada, la aplicación responda de forma controlada y no exponga secretos.
- [ ] **[CORE 41] [GATE 3]** Registrar una ejecución end-to-end reproducible: fecha/commit, comandos, modo de ejecución, servicios reales o simulados/de respaldo, resultados observados, fallos corregidos y aspectos no probados.
- [ ] **[CORE 41]** Guardar evidencia verificable de la ejecución completa (salida de pruebas, capturas o registro) y conservar las limitaciones; no presentar componentes simulados como reales.
- [ ] **[CORE 43] [GATE 3]** Usar `docs/gates/gate2/matriz_riesgos.md` como punto de partida y mantener una versión vigente para Gate 3 en `docs/gates/gate3/matriz_riesgos.md`, con riesgos, probabilidad/impacto, mitigación, responsable y riesgo residual.
- [ ] **[CORE 43]** Verificar cada mitigación con una prueba o evidencia observable (por ejemplo, secreto ausente, entrada inválida, respuesta sin respaldo, reinicio/persistencia); registrar resultado y evidencia junto a la matriz.
- [ ] **[CORE 45] [GATE 3]** Registrar decisiones de arquitectura vigentes, alternativas consideradas y razones, incluyendo límites conocidos del MVP, componentes simulados y decisiones que podrían cambiar.
- [ ] **[CORE 45] [CORE 36]** Documentar cada endpoint con método, ruta, propósito, parámetros/cuerpo, respuestas y ejemplos reales de solicitud y respuesta; mantener la documentación coherente con OpenAPI.
- [ ] **[CORE 45]** Realizar una prueba de transferencia siguiendo la documentación desde un entorno limpio o por una persona que no escribió la API; anotar dónde se detuvo y corregir los documentos.
- [ ] **[CORE S2] [GATE 3]** Preparar y ejecutar una demostración en vivo del recorrido principal end-to-end, incluyendo arranque, generación, fuentes, feedback/guardado y manejo de una condición sin respaldo.
- [ ] **[CORE S2] [GATE 3]** Preparar defensa técnica con arquitectura, criterios de aceptación, resultados de pruebas, riesgos/mitigaciones y limitaciones; dejar claro qué piezas son reales, simuladas o de respaldo.
- [ ] **[CORE S2]** Verificar los criterios no compensables del Gate 3 y reunir código/contenedor, README, matrices de prueba y riesgo, evidencia de demo y defensa en una ubicación fácil de presentar.

**Entregables transversales:** `compose.yaml`, `.env.example`, `.gitignore`, registro de ejecución, matriz de riesgos actualizada con evidencia, decisiones/limitaciones, documentación de API y evidencia/guion de demo y defensa.

## Mapa de cores y entregables

| Core | Entregable principal | Ubicación prevista | Hito(s) |
| --- | --- | --- | --- |
| 34 | Criterios de aceptación y plan por hitos | `docs/gates/gate3/ficha-diseno-funcional.md`, calendario y este checklist | H1–H5 (base ya preparada; mantener trazabilidad) |
| 36 | API validada, casos, pruebas, cliente y registro de pruebas HTTP | `api/servicio/`, `api/`, `api/test/test_api.py`, `api/docs/registro_pruebas.md` | H1–H5 |
| 38 | Servicios compuestos y gestión segura de secretos | `compose.yaml`, `Dockerfile`/configuración API y frontend, `.env.example`, `.gitignore`, README | H4–H5 |
| 41 | Evidencia de una ejecución completa reproducible y honesta | `docs/gates/gate3/registro_ejecucion.md` y evidencia asociada | H5 |
| 43 | Matriz de riesgos con mitigaciones verificadas | `docs/gates/gate3/matriz_riesgos.md` (consolidar la de Gate 2 si corresponde) | H3–H5 |
| 45 | Decisiones, limitaciones, documentación de endpoints y transferencia | `docs/architecture/decision-arquitectura.md`, `docs/gates/gate3/limitaciones.md`, `docs/api.md` | H1, H4–H5 |
| S2 | Aplicación end-to-end, demo en vivo y defensa técnica | README, `docs/gates/gate3/guion_demo.md`, `docs/gates/gate3/defensa.md`, evidencia | H5 |

Las ubicaciones son la propuesta de organización del repositorio. Si ya existe un documento equivalente, se actualiza ese archivo en vez de crear duplicados. El calendario mantiene sus estimaciones actuales, pero estos cores añadidos aumentan el alcance y requieren revisar la carga de H4–H5 antes de comprometer las fechas.

## Extras fuera del plan comprometido

- [ ] **[EXTRA]** Autenticación de API y operación multiusuario.
- [ ] **[EXTRA]** Streaming, multiagente o trazas LangSmith.
- [ ] **[EXTRA]** Despliegue público, edición/eliminación avanzada de sesiones, integración MIDI o partitura tradicional con VexFlow.

Se pueden retomar después del Gate 3 si queda tiempo; no desplazan las tareas Core 36 ni los criterios obligatorios del Gate.

## Mapa de entregables del Core 36

La actividad del curso usa una carpeta `servicio/`; la aplicación FastAPI y sus módulos de ejecución se organizan en `api/servicio/`. `api/` conserva también la tabla de casos, el cliente externo, el registro de Core 36 y las pruebas solicitadas para esta actividad:

| Entregable de la actividad | Ubicación en este proyecto | Estado |
| --- | --- | --- |
| Servicio FastAPI, esquemas y errores | `api/servicio/main.py`, `api/servicio/esquemas.py`, `api/servicio/errores.py`, `api/servicio/servicios.py` | Implementado inicialmente; falta ejecutar y completar la verificación de contratos/OpenAPI. |
| Casos válidos e inválidos | `api/casos.py` | Implementados; falta ejecutarlos contra el servicio levantado. |
| Pruebas internas | `api/test/test_api.py` | Implementadas con `TestClient`; falta ejecutarlas. |
| Cliente HTTP externo | `api/cliente_externo.py` | Adaptado para reutilizar `api/casos.py`; requiere servicio levantado. |
| Generador del registro externo | `api/registrar_pruebas.py` | Revisado y apuntando al registro de Gate 3; falta ejecutarlo contra el servicio levantado. |
| Registro generado | `api/docs/registro_pruebas.md` | Pendiente de generar con una corrida real. |
| Dependencias con versiones fijas | `requirements.txt` | FastAPI, Uvicorn, Pydantic, `httpx2` y pytest tienen versiones fijadas. |

## Relación con la planificación vigente

- [Ficha funcional, criterios e hitos](ficha-diseno-funcional.md)
- [Calendario y carta Gantt](calendario-estimacion-incluye-fines-de-semana.md)
- [Plan de frontend y API](planificacion-frontend-api.md)
