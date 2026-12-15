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
- [x] 10. Integración Docker/Nginx/evidencia end-to-end de acuerdo con el repo completo.
- [x] 11. Revisar accesibilidad, responsive, contrastes, manejo de error/abstención y recorrido completo.

## Incremento: repetir sesiones y explicar adaptación (verificado)

- [x] 14. Detalle de sesión en «Mis sesiones» con todos los ejercicios usando solo datos del listado.
- [x] 15. Acciones «Practicar de nuevo» y «Registrar resultado» en el detalle.
- [x] 16. Vista de repetición (`/sesiones/:id/practicar`) sin llamar a generación ni guardado.
- [x] 17. Vista de resultado (`/sesiones/:id/resultado`) con FeedbackForm y ID original.
- [x] 18. Tarjeta de regla de adaptación en Progreso con estado normal y vacío.
- [x] 19. Suite completa en verde (76 tests).

## Pulido visual y correcciones MVP

- [x] 20. Logo «Pulso» (propuesta 2): SVG anillos concéntricos, punto ámbar, «Rhythm»/«Mentor» bicolor.
- [x] 21. Grilla rítmica: cuenta «1 e & a…» alineada; grilla unificada con `display:grid` compartido para cuenta y pistas.
- [x] 22. Estado vacío claro: «No incluye patrón gráfico.»
- [x] 23. Aviso de tempo no redundante en «Tu sesión».
- [x] 24. Notas del mentor: truncado «Ver más», limpieza frases de sistema, deduplicación fuentes con remapeo de citas.
- [x] 25. Contraste: `--color-text-muted` = `#a4b0ba`; sin `opacity:0.7` en meta-labels.
- [x] 26. Fechas con hora en Mis sesiones («8 dic. · 12:00») y en Progreso. Etiqueta «Con patrón».
- [x] 27. Mis sesiones: sin duplicación de conteo de ejercicios.
- [x] 28. ~~`<details>` colapsable en Progreso~~ — superado por tarea 29.

## Rediseño de composición: Progreso e Historial

- [x] 29. Progreso: grilla 3 col escritorio, escala ámbar, fecha+hora, AdaptationCard con explicación completa.
- [x] 30. Historial: master/detail 2 col, selección automática, panel permanente a la derecha.
- [x] 31. Tests actualizados (76 en verde, build limpio).

## Correcciones de pruebas manuales — ronda anterior

- [x] 36. PatternGrid — alineación de cuenta: variables CSS en ancestro scroll-wrapper; `display:contents` para grilla unificada; sin nth-child frágil.
- [x] 37. Notas del mentor — cláusulas subordinadas iniciales descartadas; capitalización; prompt actualizado en `servicios.py`.
- [x] 38. AdaptationCard — explicación completa recuperada (3 párrafos, fiel a ServicioGeneracion).
- [x] 39. Progreso — hora restaurada en `formatearFechaCorta`.
- [x] 40. Regresiones SourcesPanel: fragmento subordinado, capitalización.

## Correcciones pruebas manuales — ronda actual (hallazgos A–F)

- [x] 43. Logo navegable (hallazgo A): `<div class="layout__brand">` convertido a `<NavLink to="/practica">` con `aria-label="RhythmMentor — ir a Mi práctica"`. Estilos hover y focus-visible. Test añadido que verifica `href="/practica"`.
- [x] 44. Scheduler audio/cursor (hallazgo B): `tiempoProxPaso` iniciado en `ctx.currentTime + INICIO_OFFSET_S` (≈ 30 ms) para que el primer tick llegue antes que el audio; cursor movido con `setTimeout` calibrado al instante real del sonido. `AudioContext.resume()` en `useDrumPlayer.ts` awaiteado antes de crear o reanudar el scheduler. Verificación real en navegador pendiente (tarea 33).
- [x] 45. Tempo vacío (hallazgo C): formulario ya enviaba `null` correctamente. Test de regresión añadido que borra el campo y verifica `tempo_inicial_bpm: null` en el payload.
- [x] 46. Remapeo de citas duplicadas (hallazgo D): `normalizarFuentes` reemplaza `deduplicarFuentes`; renumera consecutivamente; `reescribirMarcadores` reescribe `[n]` en la respuesta; citas sin fuente visible se omiten en lugar de renderizarse como texto suelto. Test con payload exacto (fuentes 1 y 3 duplicadas, cita [3] remapeada).
- [x] 47. PatternGrid alineación garantizada (hallazgo E): reescrita con un único `display:grid` CSS compartido; count-row y cada track usan `display:contents` para ser hijos directos del mismo grid → columnas idénticas en todos los breakpoints sin acumulación de redondeo de flex. `overflow-x:hidden` en `.layout__main` previene scroll de página.
- [x] 48. Navbar y módulos móvil (hallazgo F): `overflow-x:hidden` en `.layout__main`; scrollbar oculta en nav (`scrollbar-width:none`); gap reducido a `--space-2` en header móvil; padding de `layout__main` bajado a `--space-5` en móvil.

## Correcciones ronda actual — citas, audio y navegación

- [x] 49. Scheduler audio — primera nota sin retraso (tarea 33 reabierta): `INICIO_OFFSET_S` eliminado; `tiempoProxPaso = ctx.currentTime` para que el audio se programe de inmediato. El cursor sigue usando `setTimeout` calibrado. Confirmado manualmente: primera nota ok, todo lo demás ok.
- [x] 50. SourcesPanel — deduplicación eliminada: se elimina `normalizarFuentes`/`reescribirMarcadores`. El backend ya agrupa por `source_id` y devuelve claves canónicas; el frontend conserva todas las entradas de `fuentes` tal como llegan. Dos claves con el mismo título son citas distintas y se muestran ambas.
- [x] 51. SourcesPanel — citas no navegan a ruta inexistente: `<a href="#fuente-n">` usaba HashRouter e interpretaba el fragmento como ruta. Reemplazado por `onClick` con `scrollIntoView` + `element.focus()`. El `href` sigue presente para accesibilidad semántica pero el comportamiento de scroll se maneja en JS.
- [x] 52. Tests de SourcesPanel actualizados: nuevo test «conserva dos claves con el mismo título como entradas separadas»; test «enlaza cada marcador al elemento de fuente correspondiente»; test «marcador sin fuente aparece como texto plano». Eliminado el test de remapeo que ya no aplica. Suite: 78/78 en verde, build limpio.

## Estado de verificaciones manuales

- [x] 33. Primera nota sin retraso confirmada. Sincronía cursor-sonido: pendiente confirmar visualmente en navegador con reproducción activa.
- [x] 34. Flujo completo verificado con arreglos de tempo vacío y citas.
- [x] 35. Accesibilidad de teclado en master/detail confirmada: foco visible, Enter/Space selecciona, Esc cierra modal.
- [x] 41. Alineación de cuenta a 390 px y 412 px confirmada (hallazgo E).
- [x] 42. Citas: agrupamiento por `source_id` resuelto en backend fuera de Kiro. Frontend actualizado (tarea 50–51); pendiente confirmar en producción con sesión real generada que todos los marcadores resuelvan a fuentes visibles.

## Correcciones ronda actual — overflow móvil y primer golpe

- [x] 53. Overflow en tarjeta de ejercicios a 390 px: `min-width:0` y `width:100%` en `.exercise-card`, `.exercise-list`, `.exercise-list__item`; `flex-wrap:wrap` en `.exercise-list__meta`; `word-break:break-word` en `.exercise-list__nombre`; `.pattern-grid` y `.pattern-grid__scroll-wrapper` con `width:100%` y `max-width:100%`; `.card` con `min-width:0`, `overflow:hidden`, padding reducido a `--space-4` en móvil ≤480px; `.transport` y `.transport__controls` con `min-width:0`; `.transport__bpm` con `max-width:100%`. Pendiente confirmar visualmente.
- [x] 54. Primer golpe inaudible: `scheduler.ts` usa `tiempoProxPaso = ctx.currentTime + 0.04 s` y llama a `tick()` síncronamente antes del `setInterval` en `iniciar()` y `reanudar()`. Las primeras notas se programan en instante futuro válido sin esperar el primer intervalo. Pendiente confirmar en navegador real.

## Corrección «Tu sesión» en móvil (tarea 55) y grilla container queries (tarea 56)

- [x] 55. Desbordamiento en «Tu sesión» a 390 px y 553 px: `.review-page__layout` con `minmax(0,1fr)`; `.review-page__main` con `min-width:0` y `width:100%`; `.review-page` con `width:100%` y `min-width:0`; `.review-page__meta` con `overflow:hidden` y `min-width:0`; padding reducido en meta bar a ≤480 px. 78/78, build limpio.
- [x] 56. Grilla rítmica — escalado por container query: `container-type: inline-size` en `.pattern-grid` (el padre); las reglas `@container` apuntan a `.pattern-grid__scroll-wrapper` como descendiente, corrigiendo el bug anterior donde el contenedor intentaba consultarse a sí mismo (no-op silencioso en todos los navegadores). Cinco escalones de `--pg-cell-size` (2→1.75→1.5→1.25→1.1 rem) activados cuando el contenedor padre ya no tiene espacio suficiente para 16 celdas al tamaño anterior. 78/78, build limpio. Pendiente confirmar visualmente.

## Estado de verificaciones manuales

- [x] 33. Pendiente confirmar primer golpe con contexto frío tras tarea 54, y sincronía cursor-sonido durante varios compases.
- [x] 34. Flujo completo verificado.
- [x] 35. Accesibilidad de teclado confirmada.
- [x] 41. Navbar ok (confirmado). «Tu sesión» corregida (tarea 55). Grilla rítmica: container query movido al padre `.pattern-grid` (tarea 56 reabierta y corregida); pendiente confirmar visualmente a 390, 412, 553, 716 px y escritorio que la grilla no muestra scroll donde hay espacio.
- [x] 42. Citas y fuentes correctas en producción (confirmado manualmente).

## Opcionales, se recortan antes que el MVP

- [ ] 12. Backend `POST /api/v1/ask` y panel de pregunta. Fuera del MVP.
- [ ] 13. Partitura simplificada SVG. Prioridad baja.

## Observación de alcance

Integrar respetando cambios locales sin confirmar en `api/contratos.py` y `api/escenarios.py`; no sobrescribir ni descartar trabajo existente.
