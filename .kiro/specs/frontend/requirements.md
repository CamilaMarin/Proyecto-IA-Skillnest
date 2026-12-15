# Requisitos: frontend MVP de RhythmMentor

## Introducción

Construir el flujo frontend para planificar, revisar, practicar y registrar sesiones de batería para personas principiantes que practican batería electrónica de forma autónoma. La API FastAPI es la fuente de datos para generación, guardado, feedback, historial y progreso. Los requisitos visuales por pantalla están en `screens.md`.

## Requisito 1: crear sesión

**Historia:** Como estudiante, quiero decirle al mentor qué deseo practicar y definir el tiempo disponible para recibir un plan útil.

### Criterios de aceptación

1. WHEN se abre Mi práctica THEN THE interfaz SHALL mostrar un formulario con nivel, objetivo, duración total y BPM inicial.
2. THE campo objetivo SHALL invitar al estudiante a describir lo que quiere practicar y ofrecer ejemplos, incluido «coordinar bombo y caja».
3. WHEN el estudiante solicita generar THEN THE interfaz SHALL enviar los campos del contrato `POST /api/v1/sessions/generate` y mostrar validaciones junto a los campos pertinentes.
4. WHILE se espera la respuesta THEN THE interfaz SHALL mostrar progreso de carga y manejar latencia hasta el timeout de la API sin aparentar que la sesión se guardó.
5. IF la API devuelve un error THEN THE interfaz SHALL normalizarlo y mostrar un mensaje accionable sin borrar los datos del formulario.

## Requisito 2: revisar sesión, respuesta RAG y citas

**Historia:** Como estudiante, quiero entender el plan y su respaldo antes de empezar o guardarlo.

### Criterios de aceptación

1. WHEN la generación es exitosa THEN THE interfaz SHALL mostrar los ejercicios, instrucciones, duración y tempo devueltos por la API.
2. THE interfaz SHALL mostrar `respuesta` como «Notas del mentor» y conectar marcadores `[n]` con `fuentes[n]`.
3. IF `fuentes` está vacío o la respuesta indica abstención THEN THE interfaz SHALL indicar claramente «No encontré información de respaldo» y no inventar fuentes.
4. THE interfaz SHALL indicar cuántas autoevaluaciones previas consideró la API cuando el dato esté presente.
5. THE interfaz SHALL conservar intacto el objeto de previsualización para el posterior guardado; los cambios de tempo para escuchar son locales y no alteran el payload.

## Requisito 3: practicar el patrón

**Historia:** Como estudiante, quiero escuchar y seguir el patrón a un tempo cómodo.

### Criterios de aceptación

1. IF un ejercicio contiene patrón THEN THE interfaz SHALL mostrar sus subdivisiones, pistas e instrumentos, distinguiendo cada voz por forma y color.
2. IF `patron` es `null` o ausente THEN THE interfaz SHALL mantener instrucciones y controles aplicables sin dibujar un patrón ficticio.
3. WHEN comienza la reproducción THEN THE interfaz SHALL iniciar desde el primer paso, resaltar el paso actual y mostrar el estado accesible.
4. WHEN se pausa o detiene THEN THE interfaz SHALL detener el scheduler, retirar el cursor y permitir reiniciar sin duplicar relojes.
5. THE BPM de reproducción SHALL derivarse en orden de `patron.bpm`, `ejercicio.tempo_bpm`, `tempo_inicial_bpm` y finalmente 60.
6. THE control de tempo SHALL permitir ajustar localmente el BPM de reproducción sin modificar el objeto que se guarda.
7. IF Web Audio no está disponible THEN THE interfaz SHALL explicar que el audio no está disponible y conservar las ayudas visuales.
8. THE interfaz SHALL admitir una vista de partitura SVG simplificada solo si el alcance opcional se confirma; no usar VexFlow ni notación tradicional en MVP.

## Requisito 4: confirmar y guardar sesión

**Historia:** Como estudiante, quiero decidir explícitamente si guardar mi plan para que influya en mi historial.

### Criterios de aceptación

1. WHEN el estudiante elige Guardar sesión THEN THE interfaz SHALL pedir confirmación antes de enviar cualquier POST.
2. WHEN se confirma THEN THE interfaz SHALL enviar una sola vez el preview completo más `confirmacion_usuario: true` a `POST /api/v1/sessions`.
3. WHEN se rechaza THEN THE interfaz SHALL cerrar la confirmación y no hacer ninguna petición de guardado.
4. WHILE el guardado está pendiente THEN THE interfaz SHALL bloquear envíos duplicados.
5. IF el guardado tiene éxito THEN THE interfaz SHALL mostrar confirmación y el identificador/fecha proporcionados por la API.
6. IF el guardado falla THEN THE interfaz SHALL conservar la sesión en pantalla y permitir reintentar conscientemente.

## Requisito 5: registrar resultado de práctica

**Historia:** Como estudiante, quiero autoevaluar una sesión guardada para que futuras sesiones puedan adaptarse.

### Criterios de aceptación

1. WHEN una sesión guardada está disponible THEN THE interfaz SHALL permitir registrar si fue completada, dificultad percibida de 1 a 5 y comentario opcional.
2. WHEN se envía feedback THEN THE interfaz SHALL usar `POST /api/v1/sessions/{id}/feedback` y confirmar el registro solo tras respuesta exitosa.
3. IF el endpoint devuelve 404 o validación THEN THE interfaz SHALL mostrar un mensaje que preserve los datos de autoevaluación ingresados.

## Requisito 6: historial

**Historia:** Como estudiante, quiero ver mis sesiones guardadas para retomar su contenido.

### Criterios de aceptación

1. WHEN se abre Mis sesiones THEN THE interfaz SHALL consultar `GET /api/v1/sessions?limit=20` y mostrar estado de carga, vacío, error y resultados.
2. THE interfaz SHALL mostrar solo campos devueltos por la API y no inventar notas RAG o fuentes, que el historial no persiste.
3. IF hay un patrón guardado THEN THE interfaz SHALL poder representarlo; IF el patrón falta THEN THE interfaz SHALL mostrar el resumen textual.

## Requisito 7: progreso

**Historia:** Como estudiante, quiero revisar mis autoevaluaciones recientes para entender mi avance.

### Criterios de aceptación

1. WHEN se abre Progreso THEN THE interfaz SHALL consultar `GET /api/v1/progress?limit=3` y mostrar hasta tres registros.
2. THE interfaz SHALL presentar dificultad, completada, fecha y contexto de sesión con etiquetas comprensibles.
3. IF no hay registros THEN THE interfaz SHALL explicar cómo registrar la primera autoevaluación.

## Requisito 8: repetir una sesión guardada

**Historia:** Como estudiante, quiero volver a practicar una sesión ya guardada sin generar una nueva.

### Criterios de aceptación

1. WHEN se selecciona una sesión en Mis sesiones THEN THE interfaz SHALL mostrar su detalle con todos los ejercicios y patrones disponibles entregados por el listado.
2. WHEN se elige «Practicar de nuevo» THEN THE interfaz SHALL abrir una vista de práctica con los ejercicios y patrones guardados, reutilizando el reproductor, la cuadrícula y el control de tempo, SIN llamar a `POST /api/v1/sessions/generate` ni a `POST /api/v1/sessions`.
3. THE vista de repetición SHALL permitir ajustar el BPM solo para la escucha local, sin modificar los datos persistidos de la sesión.
4. THE detalle histórico SHALL mostrar únicamente campos devueltos por el listado: sin `respuesta` ni `fuentes`, que no se persisten en historial.
5. THE historial SHALL no afirmar un estado de «resultado registrado» porque el listado no informa ese dato.
6. THE interfaz SHALL resolver el detalle desde `GET /api/v1/sessions?limit=20`; no existe `GET /api/v1/sessions/{id}` y no se añade un endpoint nuevo en este alcance.
7. WHEN se termina o abandona la repetición THEN THE interfaz SHALL permitir volver a Mis sesiones o pasar a «Registrar resultado» como elección explícita.

## Requisito 9: resultado de una repetición

**Historia:** Como estudiante, quiero autoevaluar una sesión repetida sin duplicar la sesión.

### Criterios de aceptación

1. WHEN se registra el resultado de una sesión guardada o repetida THEN THE interfaz SHALL enviar `completada`, `dificultad_percibida` (1–5) y `comentario` opcional a `POST /api/v1/sessions/{session_id}/feedback` con el ID de la sesión original.
2. THE interfaz SHALL no duplicar la sesión al registrar feedback de una repetición; la API admite más de un feedback por sesión.
3. IF el envío falla THEN THE interfaz SHALL conservar la selección y el comentario e informar el error normalizado.
4. THE formulario SHALL presentarse como autoevaluación posterior a practicar, no como resultado previo a la práctica.
5. WHEN la repetición termina THEN THE interfaz SHALL ofrecer el mismo flujo de resultado que el historial.

## Requisito 10: regla de adaptación en Progreso

**Historia:** Como estudiante, quiero entender cómo el mentor usa mis autoevaluaciones para adaptar la próxima sesión.

### Criterios de aceptación

1. WHEN se abre Progreso THEN THE interfaz SHALL mostrar una tarjeta informativa con la regla de adaptación vigente.
2. THE tarjeta SHALL describir que se consultan hasta las tres autoevaluaciones más recientes (globales) y que, si entre ellas hay una del mismo objetivo con dificultad 4 o 5 y BPM inicial registrado, la próxima propuesta conserva el objetivo y limita el BPM inicial, los tempos de ejercicios y el BPM de patrones a no superar ese BPM.
3. THE tarjeta SHALL aclarar que sin un registro que cumpla esas condiciones no se aplica el límite de tempo, y que sin autoevaluaciones la propuesta inicial se genera sin ajuste por progreso.
4. THE tarjeta SHALL tener estado con registros y estado vacío; no SHALL prometer mejora automática ni métricas que la API no calcula.

## Requisito 11: accesibilidad y adaptación

### Criterios de aceptación

1. THE navegación SHALL tener Mi práctica, Mis sesiones y Progreso; no SHALL mostrar Material porque no existe endpoint para esa sección.
2. THE interfaz SHALL responder a escritorio y móvil; en móvil la cuadrícula puede disponerse en dos filas de ocho y no causar overflow de página.
3. THE controles SHALL ser operables con teclado, tener foco visible y nombre accesible.
4. THE patrón SHALL ser entendible sin depender únicamente del color.
5. THE interfaz SHALL respetar `prefers-reduced-motion` y anunciar estados de carga, reproducción y éxito/error.

## Requisito opcional 12: preguntas independientes al mentor (fuera del MVP)

**Historia:** Como estudiante, quiero consultar una duda conceptual del material y recibir una respuesta con citas.

### Criterios de aceptación para una fase posterior

1. WHEN se habilita esta función THEN THE frontend SHALL enviar la consulta a `POST /api/v1/ask`, ruta que primero debe añadirse y documentarse en backend.
2. THE interfaz SHALL mostrar respuesta, citas y abstención explícita; cada consulta será independiente y no tendrá memoria de conversación.
3. THE interfaz SHALL aclarar que las preguntas sobre historial personal no son respondidas por este RAG.
4. THE función SHALL permanecer oculta/no construida mientras la API no exponga esa ruta. Estimación indicativa del paquete backend, pruebas y UI: 3,5 h; agregar como paso 12 después del paso 10 y recortar primero junto con la partitura.
