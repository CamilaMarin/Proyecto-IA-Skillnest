# Pendientes técnicos y decisiones de producto

Actualizado el 2026-12-15. Los requisitos implementados del Gate 3 están marcados y enlazados a evidencia; este archivo conserva mejoras y decisiones que siguen abiertas. La partitura tradicional, el chat y la integración MIDI no forman parte del MVP.

## Estado del MVP Gate 3

- [x] Integrar Chroma en la generación y devolver las fuentes disponibles.
- [x] Persistir sesiones y autoevaluaciones en SQLite; consultar hasta tres registros recientes para adaptar la propuesta.
- [x] Exponer generación, guardado con confirmación, historial, feedback y progreso mediante FastAPI.
- [x] Entregar el frontend React/TypeScript con formulario, vista previa, fuentes/abstención, cuadrícula rítmica, reproducción, confirmación, historial y progreso.
- [x] Componer API y frontend con Docker/Nginx; mantener el secreto en el entorno del API y persistir los datos.
- [x] Registrar una ejecución end-to-end real de generación, guardado, feedback, historial y progreso en [evidencia_e2e_demo.md](operations/evidencia_e2e_demo.md).
- [x] Completar la revisión final de accesibilidad, contraste, responsive y recorrido de error/abstención descrita en [tasks.md](../.kiro/specs/frontend/tasks.md), paso 11.
- [ ] **Seguimiento posterior al cierre de Gate 3:** cargar e indexar los 500 ejercicios de batería que aún no forman parte del corpus y ampliar la suite CA-14. La línea base de 20 consultas queda registrada con P@3 0,294, R@3 0,659 y F1 0,377, bajo el objetivo de 0,70; no se presenta como cumplimiento del umbral. Repetir precision@k, recall@k y F1 con etiquetas de relevancia revisadas y comparar contra esta base. CA-15 cumplió 20/20 HTTP 200 y 20/20 en 30 s. El cierre de S2 y los cuatro no compensables están reunidos en [el resumen de cierre](gates/gate3/cierre_s2_no_compensables_2026-12-15.md); los resultados detallados están en [el informe CA](gates/gate3/resultados_ca_2026-12-15.md).

### Entregables opcionales de los cores 41, 43 y 45

- [ ] **Opcional · Core 41:** ampliar la evidencia E2E con un registro reproducible (commit, comandos, configuración, alcance y aspectos no probados).
- [ ] **Opcional · Core 43:** consolidar una matriz de riesgos de Gate 3 y adjuntar evidencia de verificación de mitigaciones.
- [ ] **Opcional · Core 45:** ampliar el registro de decisiones/limitaciones y realizar una prueba de transferencia desde un entorno limpio. La documentación de endpoints de Core 36 ya está completada y sigue siendo requerida.

## Decisiones pendientes de seguridad y respaldo

- [ ] **Decidir el comportamiento cuando el RAG no encuentra fuentes.** Comparar: (a) permitir una rutina genérica para un objetivo claramente de práctica y mostrar una sola nota de falta de respaldo; (b) abstenerse y no generar rutina. La decisión debe separar falta de evidencia de petición fuera de alcance y documentar su efecto en la experiencia.
- [ ] **Evaluar un clasificador de prompt injection antes de elegir o entrenar uno.** Probar localmente Llama Prompt Guard 2 86M y comparar con el filtro actual; evaluar español, ataques directos e indirectos y falsos positivos en consultas musicales. No tratar su salida como decisión de alcance del producto.
- [ ] Mantener aparte la comprobación de alcance: rechazar o pedir aclaración para solicitudes ajenas a RhythmMentor aunque el clasificador no las etiquete como prompt injection.
- [x] Preparar el conjunto semilla de evaluación [`prompt_injection_eval.jsonl`](evaluations/security/prompt_injection_eval.jsonl), con ataques, solicitudes fuera de alcance y ejemplos musicales legítimos difíciles.
- [ ] Medir recall de ataques, falsos positivos sobre objetivos legítimos, resultados por idioma y latencia; fijar el umbral y la política de bloqueo solo después de revisar los resultados.
- [ ] Añadir regresiones a la suite al cambiar patrones, clasificador, umbral o comportamiento cuando no hay fuentes.

## Pruebas y deuda técnica

### Historial de sesiones

- [ ] Añadir paginación o carga progresiva a **Mis sesiones**: ahora el frontend solicita 20 registros y no ofrece paginador, aunque la API permite consultar hasta 100. Mantener el orden de más recientes a más antiguas y permitir llegar a sesiones anteriores.

## Mejoras pendientes del ciclo de práctica

- [ ] **Aclarar la adaptación por progreso en la revisión.** Separar el total de autoevaluaciones recientes revisadas del número que coincide con el objetivo y del número que cumple las condiciones de adaptación (dificultad 4 o 5 y BPM registrado). Explicar también cuándo no se aplicó un límite.
- [ ] **Resolver la discrepancia del BPM generado.** Cuando no se aplica la adaptación, la sesión puede mostrar el BPM solicitado en el resumen y otro BPM en los ejercicios. Definir que `tempo_inicial_bpm` debe corresponder al inicio de la práctica y hacer que el backend valide o corrija los ejercicios/patrones sin eliminar una progresión gradual intencional.
- [ ] **Subida gradual de tempo (pantalla 8).** En la práctica local, permitir configurar el incremento de BPM cada cierta cantidad de repeticiones y un tope. Definir repetición como un compás completo, y el comportamiento de pausa, reinicio y fin. Mantener el BPM temporal en el navegador, sin modificar la sesión guardada ni enviarlo a la API.
- [ ] **Partitura simplificada practicable (pantalla 9, opcional).** Dibujar SVG desde `patron.pistas`, con alternancia Grilla/Partitura, cursor sincronizado con la reproducción, bucle y modo para ocultar/revelar las notas. Mantenerla como guía visual propia, no como notación convencional ni VexFlow; definir cómo se representan las 16 posiciones del compás.
- [ ] **Biblioteca de patrones revisados.** Evaluar patrones fijos, validados por una persona docente, como alternativa local para practicar cuando la generación falle o tarde. No reutilizar fichas de corpus marcadas como borradores sin revisarlas.

### Cliente y respuestas del proveedor

- [ ] `armar_peticion`: rechazar preguntas vacías y comprobar `system_instruction`, `response_schema` y modelo.
- [ ] `enviar_peticion`: convertir una respuesta HTTP 200 con JSON inválido en `RuntimeError`.
- [ ] `extraer_texto`: manejar respuestas malformadas o sin candidatos/texto.
- [ ] `calcular_costos`: cubrir ausencia de `usageMetadata`, campos obligatorios y valores inválidos de tokens.
- [ ] `parsear_respuesta_json`: cubrir JSON malformado/válido, bloques Markdown y claves esperadas ausentes.
- [ ] `con_reintento`: definir el comportamiento para `intentos` cero/negativos y respetar o descartar `Retry-After` ante HTTP 429.

### Métricas y evaluadores

- [ ] `calcular_coincidencia`: probar coincidencia exacta, parcial, nula y tokens repetidos.
- [ ] `calcular_precision_cobertura_f1` y `resumir_metricas`: probar coincidencia completa, tokens repetidos y promedios múltiples.
- [ ] `guardar_resultados` y `cargar_resultados`: probar escritura atómica, archivo inexistente, migración, duplicados, incompatibles y JSON inválido.
- [ ] `ejecutar_evaluacion`: simular reanudación, guardado incremental y fallos.
- [ ] `revision_manual.py`, `comparar_modelos.py`, `consistencia.py` y `enrutamiento.py`: cubrir lógica y registro con respuestas simuladas, sin llamadas reales.
- [ ] Crear `docs/pruebas.md` con los comandos y la cobertura por archivo.
- [x] Documentar las rutas HTTP en OpenAPI; mantener su contrato y ejemplos alineados con `api/README.md`.

### Progreso, agentes y mantenimiento

- [x] Se añadieron pruebas de adaptación de progreso con cero, una y cuatro autoevaluaciones; se confirmó que la API solo usa las tres más recientes.
- [ ] Diferenciar en la observabilidad de la herramienta un rechazo explícito de un timeout.
- [ ] Probar manualmente el timeout en Windows; las pruebas automatizadas actuales corren en el entorno macOS.
- [ ] Revisar la migración desde `InMemoryChatMessageHistory`, que genera una advertencia de obsolescencia con la versión instalada de LangChain.
- [x] Documentar agentes, SQLite, aprobación, timeout y límites en el README y [límites de autonomía](governance/limites_autonomia_agente.md).
- [ ] Decidir si se expondrá una herramienta HITL de borrado permanente; hoy el repositorio tiene la operación, pero el agente no la ofrece.
- [ ] Añadir docstrings a las funciones públicas de `src/`, con propósito, parámetros, retorno y excepciones relevantes.

## Ampliaciones fuera del MVP

- [ ] Evaluar una herramienta de preguntas sueltas con RAG, sin memoria conversacional, solo después de cerrar el MVP.
- [ ] Evaluar racha y minutos semanales; requiere ampliar el endpoint de progreso más allá de los tres registros recientes.
- [ ] Evaluar impresión/exportación de sesiones a PDF mediante estilos de impresión.
- [ ] Explorar editor de patrones, plan semanal, PWA y otros instrumentos.
- [ ] Explorar integración MIDI con Alesis Nitro Mesh: enumerar dispositivos/eventos, definir métricas, persistencia, desconexiones y pruebas simuladas.
- [ ] **Diseñar una etapa comunitaria multiusuario antes de implementarla.** Acordar autenticación, roles y aislamiento estricto del progreso por usuario; hoy los datos y las tres autoevaluaciones recientes son globales.
- [ ] **Definir una taxonomía inicial de objetivos musicales.** Derivar las categorías del corpus y de objetivos reales; empezar con un conjunto pequeño (estimación inicial: 5–8), cada una con definición, ejemplos y límites, y permitir que la persona confirme la categoría sugerida para su objetivo libre.
- [ ] Definir el fallback para objetivos sin categoría: conservarlos como «sin clasificar», no agruparlos en una categoría «Otros» para adaptar entre objetivos distintos y, en la primera etapa, comparar solo objetivos textualmente equivalentes. Revisar nuevas categorías de forma explícita cuando aparezcan objetivos recurrentes con una habilidad diferenciada.
- [ ] Hacer que la adaptación futura consulte solo autoevaluaciones de la persona autenticada y de la misma categoría confirmada; definir un fallback seguro si no hay historial coincidente.
- [ ] **Diseñar roles y permisos:** persona estudiante/usuaria (practica y registra feedback propio), mentor (crea y administra borradores propios) y administrador (gestiona categorías, revisa y publica o retira ejercicios).
- [ ] **Diseñar el ciclo de aportes de mentores:** borrador → validación y revisión → aprobación/publicación → actualización o retiro. Registrar autoría, licencia, atribución, nivel, categoría y versión; incorporar al RAG solo material aprobado y tratar los aportes como contenido no confiable antes de revisarlos.
- [ ] Evaluar PostgreSQL y el despliegue antes de habilitar acceso multiusuario; mantener SQLite para el demo local hasta que esa arquitectura esté definida.
- [ ] Considerar streaming, observabilidad LangSmith y despliegue público en una etapa posterior.

El alcance y los flujos propuestos para categorías, cuentas y aportes comunitarios están en [diseño futuro de categorías, usuarios y mentores](design/categorias-usuarios-mentores.md). Es una propuesta para decidir antes de implementar, no un compromiso del MVP.
