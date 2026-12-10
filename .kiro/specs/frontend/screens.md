# Diseño detallado de pantallas

Este documento define la navegación, contenido, jerarquía y estados para que Kiro construya pantallas concretas. El mockup existente informa el lenguaje visual y la práctica; no sustituye las pantallas de este flujo.

## Sistema visual compartido

- Dirección: **Estudio nocturno**, basada en el mockup actual: fondo carbón, superficies gris grafito, texto claro y acento verde menta.
- Instrumentos diferenciados por forma y tono: hi-hat turquesa con `×`, caja coral con círculo y bombo ámbar con cuadrado. El color nunca será el único indicador.
- Tipografía de sistema, jerarquía clara y espacios generosos. Aplicar tokens CSS para color, superficie, borde, foco, radio, espaciado y estado.
- Escritorio: barra superior con marca y navegación principal; contenido centrado con ancho máximo y paneles en dos columnas cuando ayude.
- Móvil: navegación adaptada (barra inferior o menú compacto), una columna y controles de ancho completo. La grilla se organiza en dos grupos de ocho pasos; evitar scroll horizontal de página.
- Componentes transversales: encabezado de página, botón primario/secundario, campo con ayuda/error, banners de estado, modal accesible, skeleton/spinner y tarjeta.

## Navegación

Tres destinos: **Mi práctica**, **Mis sesiones** y **Progreso**. «Mis sesiones» es la pantalla de historial. No incluir «Material»: el backend no tiene endpoint de catálogo y las fuentes RAG aparecen en la sesión.

## Pantalla 1 — Mi práctica / Crear sesión

**Objetivo:** pedir al backend una propuesta de sesión; la acción aún no guarda nada.

**Estructura**

1. Barra de navegación compartida, Mi práctica activo.
2. Título: «Planifica tu práctica»; bajada: «Cuéntale al mentor qué quieres practicar y cuánto tiempo tienes».
3. Formulario en tarjeta principal; columna secundaria opcional con sugerencias de objetivos y explicación de que el plan se puede revisar antes de guardar.
4. Campos:
   - Nivel: principiante por defecto, configurable en el código y con opciones solo si el contrato/backend las admite.
   - Objetivo: textarea amplio, label «¿Qué quieres practicar?», placeholder «Ej.: coordinar bombo y caja», ejemplos clicables que rellenan el campo.
   - Duración total: minutos con límites derivados del contrato OpenAPI.
   - Tempo inicial: BPM con valor inicial del contrato; si no existe dato, 60 BPM.
5. Acción primaria: «Generar sesión». Ayuda: «El mentor usará tu objetivo para buscar material de apoyo».

**Estados**

- Inicial: valores razonables y ayuda visible.
- Validación: error junto al campo y resumen anunciable, conservar lo escrito.
- Generando: indicador y texto «Preparando tu sesión…»; evitar doble envío; límite de espera concordante con API/proxy.
- Error: banner con texto y reintento; preservar formulario. Normalizar `entrada_invalida`, `generacion_duracion_invalida`, `generacion_fallida`, `generacion_no_configurada` y errores de red.
- Éxito: pasar a la pantalla de revisión con el objeto preview original.

## Pantalla 2 — Revisar sesión / Practicar

**Objetivo:** inspeccionar plan, comprender su respaldo y escuchar/seguir ejercicios antes de guardarlos.

**Estructura**

1. Encabezado «Tu sesión» con objetivo, duración, nivel, BPM inicial y acción «Editar objetivo» que vuelve al formulario sin perder el contexto cuando sea posible.
2. Lista de ejercicios, cada uno con nombre, minutos, instrucciones y tempo.
3. Tarjeta «Notas del mentor»: presentar `respuesta` con marcadores de cita enlazados a una lista numerada de `fuentes`. Las fuentes entregadas son fragmentos textuales; no convertirlas en enlaces externos.
4. Abstención: si no hay citas o la respuesta indica falta de respaldo, banner informativo «No encontré información de respaldo para este objetivo. La sesión generada no está respaldada por fuentes del material». No ocultar los ejercicios ni inventar bibliografía.
5. Señal discreta «Se consideraron N autoevaluaciones recientes» cuando `progreso_considerado` está disponible.
6. Para cada ejercicio con patrón: tarjeta «Patrón» con datos del contrato, selector Cuadrícula/Partitura simplificada solo si se aprueba la opción visual, leyenda, reproductor, tempo y cursor. Para patrón null: mostrar instrucciones sin secuenciador ficticio.
7. Acciones fijas al pie del contenido: «Guardar sesión» y «Crear otra propuesta».

**Interacción musical**

- Normalizar instrumento canónico `kick`, `snare`, `hi_hat`; si llega un desconocido pese al contrato, mostrar etiqueta neutral y no ocultar el ejercicio.
- Derivar BPM reproducido como `patron.bpm ?? ejercicio.tempo_bpm ?? tempo_inicial_bpm ?? 60`.
- Tempo editable solo para escucha local; conservar el preview intacto para el POST de guardado.
- Usar Web Audio solo tras clic explícito. Pausar/reiniciar debe limpiar scheduler y nodos; sin audio, mantener la vista con un aviso.
- El mockup de la grilla tiene 16 pasos; en móvil partirlos 8+8. La partitura SVG simplificada es opcional y debe derivarse del mismo `patron.pistas`, nunca de datos duplicados.

**Estados**

- Sesión sin ejercicios: error controlado, conservar datos y ofrecer regenerar.
- Sesión con fuentes / sin fuentes: representar ambos casos explícitamente.
- Patrón disponible / ausente / desconocido.
- Audio no permitido hasta interacción / reproduciendo / pausado / no disponible.

## Pantalla 3 — Confirmación de guardado

**Objetivo:** consentimiento explícito antes de persistir.

- Diálogo modal con título «¿Guardar esta sesión?» y texto breve que indique que aparecerá en Mis sesiones y que sus datos apoyarán adaptaciones futuras.
- Resumen: objetivo, duración y cantidad de ejercicios.
- Acciones «Volver a revisar» (secundaria) y «Confirmar y guardar» (primaria).
- Escape y cerrar cancelan; el foco vuelve a «Guardar sesión». No hay POST hasta confirmar.
- En envío, deshabilitar ambos botones y prevenir doble submit. En error, mostrar mensaje dentro del diálogo y permitir reintento; no descartar el preview.
- En éxito, redirigir a Mis sesiones; allí se abre automáticamente el modal «¿Cómo te fue?» (Pantalla 4) para la sesión recién guardada. El estado de navegación se limpia para que una recarga no reabra el modal.
- El body del POST es el preview exacto más `confirmacion_usuario: true`; excluir estado visual/BPM temporal, y no reinterpretar campos.

## Pantalla 4 — Registrar resultado

**Objetivo:** registrar feedback de una sesión guardada, también después de repetirla.

- Título «¿Cómo te fue?» y nombre/contexto de la sesión guardada.
- Selector claro «¿Completaste la sesión?» Sí/No.
- Escala de dificultad 1–5 con etiquetas en ambos extremos y valor seleccionado explícito.
- Comentario opcional con límite/validación según OpenAPI.
- Botón «Guardar mi resultado»; feedback solo se envía a `POST /api/v1/sessions/{id}/feedback` después de esta acción, con el ID de la sesión original; la API admite más de un feedback por sesión y no se duplica la sesión.
- Accesible como modal que se abre en Mis sesiones inmediatamente después de guardar, desde el historial («Registrar resultado») y al terminar o abandonar una repetición; la persona elige cuándo registrarlo, nunca se presenta como resultado de una práctica aún no realizada.
- En el modal, «Guardar mi resultado» y «Ahora no» comparten la misma fila de acciones del formulario: no hay barra fija inferior; tras el éxito, «Ver mi progreso» y «Listo» también comparten fila.
- Éxito: agradecimiento y enlace a Progreso. Error: conservar selección/comentario y ofrecer reintento.
- El feedback es autoevaluación; no presentarlo como medición automática ni calificación.

## Pantalla 4b — Practicar de nuevo (sesión guardada)

**Objetivo:** volver a practicar una sesión persistida tal como se guardó, sin generar ni guardar nada.

- Encabezado «Practicar de nuevo» con objetivo, nivel, duración y tempo inicial de la sesión guardada.
- Lista completa de ejercicios con instrucciones, tempo y, cuando existe, el patrón con cuadrícula, reproductor y control de tempo reutilizados de la pantalla de revisión.
- No se llama a `POST /api/v1/sessions/generate` ni a `POST /api/v1/sessions`; el BPM ajustado es solo de escucha local y no altera los datos persistidos.
- Acciones al pie: «Registrar resultado» (misma Pantalla 4, asociada al ID original) y «Terminar y volver a Mis sesiones».
- Estados: carga, sesión no encontrada en el historial reciente y error del listado con reintento.

## Pantalla 5 — Mis sesiones / Historial

**Objetivo:** retomar y consultar sesiones persistidas.

- Título «Mis sesiones», botón «Nueva sesión».
- Lista ordenada según respuesta de API. Cada tarjeta usa campos reales: fecha, nivel, objetivo, duración, resumen de ejercicios y tempo cuando esté disponible.
- «Ver sesión» expande el detalle de la sesión seleccionada dentro de la tarjeta: todos los ejercicios con nombre, duración, tempo, instrucciones e indicación de patrón disponible o ausente.
- El detalle incluye las acciones «Practicar de nuevo» (Pantalla 4b) y «Registrar resultado» (Pantalla 4 con el ID de la sesión).
- Acceso al detalle solo con datos del listado; no asumir `GET /sessions/{id}`, que no existe.
- `respuesta` y `fuentes` no se persisten en historial: no mostrarlas ni insinuar que se recuperaron.
- Patrón ausente/null: la tarjeta queda utilizable y presenta resumen textual.
- Estados: skeleton, primera visita vacía con CTA para planificar, error con reintento y lista con datos.
- No afirmar estado de feedback registrado si la API no devuelve ese dato.

## Pantalla 6 — Progreso

**Objetivo:** visualizar hasta tres autoevaluaciones recientes proporcionadas por la API y explicar la regla de adaptación.

- Título «Tu progreso» y explicación breve: «Se basa en tus autoevaluaciones recientes».
- Tarjeta informativa «Cómo se adapta tu próxima sesión»: al generar, el mentor revisa hasta las tres autoevaluaciones más recientes (globales, sin filtrar por objetivo); si entre ellas hay una del mismo objetivo con dificultad 4 o 5 y tempo inicial registrado, la próxima propuesta conserva el objetivo y limita el BPM inicial, los tempos de ejercicios y el BPM de patrones a no superar ese BPM; si ninguna cumple, no se aplica el límite. En estado vacío explica que sin autoevaluaciones la propuesta inicial se genera sin ajuste por progreso.
- Tarjetas cronológicas con fecha, sesión/objetivo, dificultad 1–5 y completada/no completada.
- Evitar gráficos vacíos o porcentajes de mejora no calculados por el backend. Puede usarse una escala visual accesible si se imprime también el número y su etiqueta.
- Estado vacío: explicar que aparece el primer registro tras guardar una sesión y enviar una autoevaluación; la tarjeta de adaptación aparece en ambos estados.
- Estados de carga, error y datos parciales.

## Panel opcional — Pregúntale al mentor (posterior al MVP)

- No ocupa la navegación principal hasta que backend tenga `POST /api/v1/ask`.
- Cuando exista: panel/formulario con textarea «¿Qué quieres preguntarle al mentor?», botón «Consultar», respuesta, citas numeradas y estado de abstención.
- Cada pregunta es independiente y no conserva conversación. Advertir que el endpoint no responde preguntas sobre historial personal.
- Ubicar como tarjeta o pantalla secundaria enlazada desde Notas del mentor; no reemplaza el campo objetivo de la pantalla de creación.
- Presupuestar como paso posterior al paso 10, junto con backend y pruebas; recortarlo antes de comprometer la entrega si falta tiempo.

## Responsive, teclado y movimientos

- Orden de tabulación sigue el orden visual. Modal atrapa foco y devuelve foco al cerrarse.
- Botones, slider y escala tienen etiquetas; textos de estado usan regiones live discretas para no anunciar cada nota musical de forma invasiva.
- Respeta contraste, foco visible, `prefers-reduced-motion` y objetivos táctiles cómodos.
- No permitir que una animación de cursor interfiera con lector de pantalla; anunciar estado de reproducción, no cada subdivisión.
