# Diseño técnico: frontend de RhythmMentor

## Arquitectura

- Aplicación planeada: React + TypeScript + Vite; CSS propio; `fetch` al mismo origen `/api`; audio local Web Audio.
- Verificar primero el estado real del repositorio, incluyendo archivos que ya estén modificados. El proyecto contiene un frontend stub, API FastAPI y Nginx/Compose; no recrear ni sobrescribir archivos de backend en este trabajo.
- En demo, Vite proxifica `/api` al servicio local y Nginx proxifica `/api` a FastAPI. Evitar CORS amplio.
- La base de datos es una preocupación exclusiva del backend; ver `architecture-decisions.md` (SQLite para demo actual; PostgreSQL ante topología/concurrencia de producción que lo justifique).

## Módulos sugeridos

```text
frontend/src/
  api/        types.ts, client.ts, errors.ts
  audio/      scheduler.ts, voices.ts, useDrumPlayer.ts
  components/ Layout, TopNav, PracticeForm, ExerciseList, PatternGrid,
              Transport, SourcesPanel, SaveConfirm, FeedbackForm,
              ErrorBanner, Spinner
  pages/      PracticePage, HistoryPage, ProgressPage
  state/      usePractice.ts (crear > revisar > confirmar guardado)
  styles/     tokens.css, global.css
  mocks/      fixtures.ts, handlers.ts
```

Usar nombres existentes si la app ya define otra estructura. `HashRouter` es adecuado si Nginx no se modifica para fallback de rutas; si ya existe fallback SPA verificado, se puede usar el router del proyecto.

## Contrato y estado de API

- `GET /api/v1/health`: estado del servicio.
- `POST /api/v1/sessions/generate`: `nivel`, `objetivo`, `duracion_total_minutos`, `tempo_inicial_bpm?`; respuesta con ejercicios, `respuesta`, `fuentes`, `progreso_considerado`.
- `POST /api/v1/sessions`: reenvía preview completo más `confirmacion_usuario: true`; no añadir propiedades de UI porque `extra="forbid"`.
- `GET /api/v1/sessions?limit=20`: listado de sesiones guardadas.
- `POST /api/v1/sessions/{id}/feedback`: completar, dificultad 1–5, comentario opcional.
- `GET /api/v1/progress?limit=3`: hasta tres registros recientes.
- `POST /api/v1/ask`: no existe hoy; opcional futuro que requiere backend, contrato OpenAPI y pruebas antes de mostrar la UI.

Generar los tipos desde OpenAPI si está disponible; de lo contrario, mantener tipos manuales fieles y anotarlo. El cliente HTTP único parsea el formato de error y ofrece mensajes para validación, generación, guardado, feedback, red y timeout. El historial no incluye `respuesta` ni `fuentes`; el frontend no debe fabricarlos.

## Modelo de patrón

Consumir el esquema API existente, no sustituirlo por uno incompatible. Para el patrón de referencia 4/4, 16 semicorcheas y voces canónicas `hi_hat`, `snare`, `kick`: hi-hat `[0,2,4,6,8,10,12,14]`, snare `[4,12]`, kick `[0,8]`. La partitura simplificada (si entra en alcance) se deriva de esas mismas pistas.

## Estado de sesión

Modelar explícitamente: `editing`, `generating`, `reviewing`, `saving`, `saved`, `submittingFeedback`, `error`. Mantener el objeto preview sin mutarlo. BPM del reproductor vive separado del payload API. Prevenir solicitudes duplicadas al generar, guardar y enviar feedback.

## Reproducción

Un scheduler aislado controla paso actual, BPM, start/stop y cleanup. Se activa tras gesto del usuario, usa `AudioContext` si está disponible y libera timers/nodos al detener o desmontar. Distinguir voces con timbres simples y visualmente con forma/color; no prometer sonido real grabado. Resaltar el cursor de forma visible sin anunciar cada paso a tecnologías de asistencia.

## Visual

Aplicar la dirección «Estudio nocturno» y los tokens descritos en `screens.md`. Usar layouts fluidos y `min-width: 0`; dividir el secuenciador en dos filas de ocho en móvil; mantener slider BPM y botones dentro de su contenedor. No implementar la partitura salvo que el tiempo alcance y se respete su prioridad baja.

## Verificación técnica esperada en el proyecto real

Al implementar dentro del repo completo, seguir los comandos existentes: Vitest/Testing Library/MSW para UI y pruebas manuales de API/Compose según roadmap. Cubrir que no se guarda antes de confirmar, que cancelar no hace POST, que el doble clic no duplica, que fuentes vacías muestran abstención, que patrón `null` es tolerado y que cambiar BPM no modifica el payload.
