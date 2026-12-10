# Brief incremental para Kiro: repetir sesiones y explicar adaptación

## Instrucción

Implementa este alcance incremental en el proyecto existente. Lee primero los steering y la spec vigente en `.kiro/specs/frontend/` y revisa el estado actual del código. No vuelvas a construir el frontend desde cero ni sobrescribas cambios locales. Actualiza `requirements.md`, `screens.md` y `tasks.md` para que coincidan con lo implementado.

Usa como referencia visual descrita las pantallas adjuntas por la persona:

- **Pantalla 6 · Historial:** lista de sesiones, detalle de la seleccionada, ejercicios y acciones “Practicar de nuevo” y “Registrar resultado”.
- **Pantalla 4 · Resultado:** evaluación posterior a la práctica con completada sí/no, dificultad 1–5 y comentario opcional.
- **Pantalla 5 · Progreso:** registros recientes y una tarjeta que explica la regla de adaptación.

La dirección visual coincide con el mockup del proyecto: fondo oscuro `#1B2127`, tarjetas `#232B32`, texto claro y acento turquesa `#7FCDB9`.

## A. Repetir una sesión guardada

1. Amplía “Mis sesiones” para poder seleccionar una sesión y consultar su detalle, incluidos todos sus ejercicios y patrones disponibles.
2. Añade la acción **“Practicar de nuevo”**. Debe abrir una vista de práctica con los ejercicios y patrones guardados, reutilizando el reproductor, la cuadrícula y el control de tempo existentes cuando sea posible.
3. Repetir significa practicar la sesión persistida existente: no volver a llamar a `POST /api/v1/sessions/generate` ni crear otro registro con `POST /api/v1/sessions`.
4. El reproductor puede cambiar su BPM localmente; no modifiques los datos persistidos de la sesión.
5. No muestres respuesta RAG ni fuentes en el detalle histórico: esos campos no se guardan ni se devuelven en historial.
6. No inventes estado “resultado registrado” en la tarjeta, porque el endpoint de listado no informa ese estado.
7. El historial ya entrega ejercicios en `GET /api/v1/sessions?limit=20`; no asumas que existe `GET /api/v1/sessions/{id}`. Si el flujo necesita un endpoint nuevo, justifícalo antes de añadirlo y actualiza API, OpenAPI y pruebas.

## B. Resultado y comentario

1. El comentario es el comentario de la autoevaluación posterior a practicar, no una nota al guardar una sesión.
2. Reutiliza el formulario y contrato actuales: `completada`, `dificultad_percibida` (1–5) y `comentario` opcional, enviados a `POST /api/v1/sessions/{session_id}/feedback`.
3. En una sesión repetida, el feedback se asocia al ID de la sesión original; no dupliques la sesión. La API admite más de un registro de feedback asociado a una sesión.
4. La acción “Registrar resultado” del historial debe permitir abrir el feedback para la sesión seleccionada. Tras completar una repetición, ofrece el mismo flujo de resultado.
5. Presenta el feedback como una autoevaluación de la práctica. Conserva los campos y el comentario si el envío falla.
6. Evita presentar el formulario como resultado de una práctica que aún no se ha realizado. La persona debe poder terminar o abandonar la práctica y elegir registrar su resultado.

## C. Regla de adaptación en Progreso

Añade una tarjeta informativa a la pantalla “Progreso”, con estado normal y estado vacío. El texto debe reflejar la lógica actual de `ServicioGeneracion.generar`:

- Se consultan hasta las **tres autoevaluaciones más recientes**.
- Si entre ellas hay una autoevaluación del mismo objetivo, con dificultad 4 o 5 y BPM inicial registrado, la próxima propuesta conserva el objetivo y limita el BPM inicial, los tempos de ejercicios y el BPM de los patrones a no superar ese BPM.
- Si no hay un registro que cumpla esas condiciones, no se aplica ese límite de tempo. Si no hay autoevaluaciones, se genera una propuesta inicial sin ajuste por progreso.

No afirmes que se consideran solamente registros del mismo objetivo para el límite de tres: el servicio toma primero los tres registros globales más recientes y luego busca dentro de ellos el mismo objetivo. No prometas una mejora automática ni muestres métricas que la API no calcula.

## D. Preguntar al mentor queda fuera de este cambio

Mantén “Preguntar” exactamente como está descrito en la spec actual: opcional y sin implementar hasta que exista `POST /api/v1/ask`. No agregues navegación, pantalla ni endpoint para esa función en este trabajo.

## Pruebas y cierre

- Añade pruebas de UI para seleccionar una sesión, abrir práctica, reproducir ejercicios con y sin patrón y mostrar feedback asociado a la sesión original.
- Comprueba que “Practicar de nuevo” no invoca generación ni guardado y que “Registrar resultado” envía el ID correcto a feedback.
- Prueba la tarjeta de adaptación con registros y sin registros.
- Conserva y ejecuta las suites existentes pertinentes; reporta con precisión qué comandos corriste y sus resultados.
- Al terminar, resume archivos modificados, flujo implementado, límites y pruebas. No marques tareas de la spec como completadas si no están verificadas.
