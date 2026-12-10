# Plan de implementación frontend

## MVP: pasos en orden

- [x] 0. Inspeccionar instrucciones, frontend stub, OpenAPI, Docker/Nginx y estructura de pruebas; verificar los contratos actuales y no sobrescribir los cambios locales existentes.
- [x] 1. Andamiaje React + TypeScript + Vite dentro de `frontend/` solo si no existe ya; proxy `/api` en desarrollo y comprobación de `GET /api/v1/health`.
- [x] 2. Cliente API, tipos desde OpenAPI (o tipos fieles documentados), normalizador único de errores y fixtures/MSW.
- [x] 3. Tokens «Estudio nocturno», layout responsive y navegación Mi práctica / Mis sesiones / Progreso.
- [x] 4. Pantalla Mi práctica: nivel, objetivo libre, duración, BPM, ejemplos, validación y estados de generación.
- [x] 5. Pantalla de revisión: lista de ejercicios, Notas del mentor, fuentes numeradas, abstención y progreso considerado.
- [x] 6. Secuenciador de 16 pasos basado en `patron.pistas`, legible también en móvil; tolerar patrón null/desconocido.
- [x] 7. Audio, BPM local y cursor con limpieza correcta del scheduler; no mutar preview API.
- [x] 8. Confirmación explícita y guardado exacto una sola vez; ningún POST antes de aceptar.
- [x] 9. Feedback, historial y progreso consumiendo endpoints existentes; estados loading/empty/error y campos disponibles únicamente.
- [x] 10. Integración Docker/Nginx/evidencia end-to-end de acuerdo con el repo completo. Resolver el contexto de build y timeout como indica el roadmap adjunto.
- [x] 11. Revisar accesibilidad, responsive, contrastes, manejo de error/abstención y recorrido completo.

## Incremento: repetir sesiones y explicar adaptación (verificado)

- [x] 14. Detalle de sesión en «Mis sesiones»: expandir la tarjeta seleccionada con todos los ejercicios (nombre, duración, tempo, instrucciones, patrón disponible/ausente) usando solo datos del listado.
- [x] 15. Acciones «Practicar de nuevo» y «Registrar resultado» en el detalle; sin estado de «resultado registrado» ni campos `respuesta`/`fuentes`.
- [x] 16. Vista de repetición (`/sesiones/:id/practicar`) que reutiliza `ExerciseList`, cuadrícula, reproductor y control de tempo, sin llamar a generación ni guardado; BPM solo local.
- [x] 17. Vista de resultado (`/sesiones/:id/resultado`) que reutiliza `FeedbackForm` y envía al ID de la sesión original; conserva selección y comentario ante error.
- [x] 18. Tarjeta de regla de adaptación en Progreso con estado normal y vacío, refleja la lógica real de `ServicioGeneracion.generar`.
- [x] 19. Pruebas de UI: detalle/selección, repetición sin generación/guardado, ejercicios con y sin patrón, feedback con ID correcto, tarjeta de adaptación con y sin registros; suite completa en verde.

## Opcionales, se recortan antes que el MVP

- [ ] 12. Solo tras terminar el paso 10 y confirmar capacidad: backend `POST /api/v1/ask` como envoltorio de `servicio_rag.consultar`, pruebas/contrato OpenAPI y luego panel de pregunta independiente, sin memoria, con citas/abstención. Estimación de Claude: unas 3,5 h; queda fuera del MVP y se recorta primero junto con la partitura.
- [ ] 13. Partitura simplificada SVG desde el patrón compartido. Prioridad baja; no VexFlow ni notación tradicional.

## Observación de alcance

El frontend existente en el proyecto objetivo es un stub. Integrar respetando cambios locales sin confirmar en `api/contratos.py` y `api/escenarios.py`; no sobrescribir ni descartar trabajo existente.
