# RhythmMentor: contexto de producto

## Propósito

RhythmMentor ayuda a personas principiantes a practicar batería con sesiones breves, instrucciones claras y patrones rítmicos que puedan escuchar y seguir.

## Usuario principal

Persona principiante que necesita una guía paso a paso para coordinar bombo, caja y hi-hat. La interfaz debe ser amable, legible y no asumir conocimientos avanzados de lectura musical.

## Experiencia y alcance

Usa `docs/design/rhythmmentor-mockup.html` como referencia visual, no como especificación completa. El producto tiene que cubrir creación de sesión, revisión del plan generado con notas y fuentes RAG, práctica, guardado explícito, autoevaluación, historial y progreso. La especificación pantalla por pantalla está en `.kiro/specs/frontend/screens.md`.

## Alcance frontend inicial

- Frontend planeado: React + TypeScript + Vite, CSS propio, `fetch` y Web Audio API. Respeta el checkout real y sus instrucciones si difieren.
- La API actual expone generación (`POST /api/v1/sessions/generate`), guardado (`POST /api/v1/sessions`), listado (`GET /api/v1/sessions?limit=20`), feedback (`POST /api/v1/sessions/{id}/feedback`), progreso (`GET /api/v1/progress?limit=3`) y salud (`GET /api/v1/health`). No hay endpoint de pregunta suelta.
- El campo `objetivo` es el único texto libre en MVP y es la consulta usada para generar sesión vía RAG. La respuesta llega en `respuesta`; las citas numeradas están en `fuentes`.
- MVP: formulario, vista previa de sesión/notas/fuentes, secuenciador, control de reproducción/tempo, guardado con confirmación explícita, registro de resultado, historial y progreso.
- Opcional posterior: panel «Pregúntale al mentor» con `POST /api/v1/ask`, independiente por pregunta y sin memoria. No implementarlo en la primera entrega ni simular que el endpoint existe.
- No hay endpoint de Material; mostrar las fuentes junto con la vista previa y eliminar «Material» de la navegación MVP.
- Mantener SQLite para el despliegue de demo de una sola instancia. Diseñar el acceso a datos con límites claros que hagan viable migrar a PostgreSQL cuando haya varias instancias, varios escritores concurrentes, usuarios reales o necesidad operativa de una base central gestionada. No incluir migración como parte del frontend.

## Principios de contenido

- Idioma de interfaz: español.
- Usar BPM, compás y nombres de instrumentos con explicaciones breves cuando ayuden.
- Favorecer objetivos concretos e instrucciones accionables. Evitar promesas sobre precisión o evaluación del desempeño que el frontend no mida.
- En el mockup, el hi-hat aparece en corcheas, el bombo en pulsos 1 y 3 y la caja en 2 y 4.

## Decisiones confirmadas y pendientes

- Navegación MVP: Mi práctica, Mis sesiones, Progreso. «Material» se quita; las citas viven con cada sesión.
- El patrón musical simplificado es opcional y se recorta antes que el flujo principal.
- La usuaria confirmó la opción 1 y la opción 2 como opcional: notas RAG dentro de la sesión y un endpoint/panel de preguntas sueltas solo después del MVP.
- La URL de la conversación compartida no estuvo accesible en esta sesión. Usa los documentos adjuntos para completar decisiones conocidas; no inventes requisitos adicionales.
