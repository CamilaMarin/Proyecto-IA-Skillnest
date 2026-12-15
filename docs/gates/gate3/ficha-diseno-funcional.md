# Ficha de Diseño Funcional

## 1. Problema de negocio

Las personas principiantes que practican batería electrónica de forma autodidacta suelen tener dificultades para planificar sesiones: elegir qué practicar, repartir el tiempo y avanzar de manera gradual. Hoy deben resolver esa planificación por su cuenta; cuando no saben cómo estructurarla, pueden perder tiempo al comenzar o practicar sin continuidad.

**Quién tiene el problema:** personas principiantes que practican batería electrónica por cuenta propia.

**Qué pasa hoy:** definir ejercicios, duración y progresión requiere planificación manual y puede variar entre sesiones.

**Costo estimado (hipótesis por validar):** si una persona practica 3 veces por semana y dedica 10 minutos a planificar cada sesión, invierte unos 30 minutos semanales (2 horas al mes) solo en planificación. Es una estimación inicial; falta validarla con entrevistas o medición de usuarios.

**Meta:** reducir ese tiempo de planificación y ayudar a que las prácticas tengan estructura y progresión acorde al nivel y al tiempo disponible.

## 2. Requerimientos y alcance (MVP)

### Requerimientos funcionales

- **RF-01:** Dada una solicitud con nivel, objetivo y duración total, generar una sesión con ejercicios, instrucciones y duración asignada a cada ejercicio.
- **RF-02:** Distribuir el tiempo de la sesión de modo que la suma de las duraciones de los ejercicios coincida con la duración total solicitada.
- **RF-03:** Recuperar fragmentos pertinentes del corpus de apoyo mediante búsqueda semántica y usarlos como contexto en la respuesta, indicando la fuente recuperada.
- **RF-04:** Permitir que la persona registre tras practicar si completó la sesión y qué dificultad percibió (escala de 1 a 5; comentario opcional); en la siguiente solicitud, consultar hasta sus tres registros más recientes y usar esa información para ajustar la propuesta. Si aún no hay registros, generar una sesión inicial sin asumir resultados previos.
- **RF-05:** Exponer la generación de sesiones y el registro/consulta del progreso mediante endpoints HTTP con FastAPI y respuestas estructuradas.
- **RF-06:** Guardar la sesión y su autoevaluación solo cuando la persona lo solicite y apruebe explícitamente la escritura en la interfaz. La aprobación no vence por tiempo.
- **RF-07:** Permitir desde una interfaz web mínima crear una solicitud de práctica, revisar la sesión y sus fuentes, visualizar el patrón rítmico, confirmar el guardado y registrar el resultado.

### Requerimientos no funcionales

- **RNF-01 — Integridad:** 100 % de las sesiones persistidas deben tener duraciones positivas y suma de ejercicios igual a la duración total; verificar con pruebas de datos válidos e inválidos.
- **RNF-02 — Control de escritura:** 0 sesiones ni autoevaluaciones se persisten sin aprobación explícita. Verificar con pruebas de aprobación y rechazo.
- **RNF-03 — Calidad de recuperación (objetivo inicial):** alcanzar precisión@3 ≥ 0,70 y exhaustividad@3 ≥ 0,70 en el conjunto de evaluación RAG de 20 consultas; medir con el evaluador del proyecto. Revisar estos umbrales con los resultados del Gate 2.
- **RNF-04 — Rendimiento:** completar el flujo RAG en ≤ 30 segundos en al menos 19 de 20 consultas de evaluación; medir latencia de extremo a extremo y registrar el costo estimado por consulta.
- **RNF-05 — Validación HTTP:** responder con error 4xx a 100 % de las entradas inválidas definidas en la matriz de pruebas y con 0 errores 5xx para esos casos; verificar mediante el cliente de pruebas de FastAPI.
- **RNF-06 — Aislamiento y empaquetado:** en la demo local, consultar progreso solo del perfil local activo; construir la imagen Docker y completar una ejecución de extremo a extremo con datos simulados y secretos inyectados por entorno, sin credenciales dentro de la imagen.

### Alcance

**Imprescindible:** RF-01 a RF-07; RF-06 protege los datos persistidos y RF-07 cubre la interfaz web mínima solicitada para usar el proyecto. La progresión se limita a una autoevaluación simple y a las tres sesiones más recientes de un único perfil local; no incluye medición automática del desempeño. El flujo debe correr por FastAPI y dentro de Docker para cubrir la defensa del Gate 3.

**Deseable:** edición y eliminación de sesiones desde la API, varios perfiles de usuario, métricas musicales automáticas y mejoras avanzadas de interfaz. La aprobación para guardar ya existe en el prototipo; se debe conservar al conectarla con la API.

**Fuera de alcance:** conexión a una batería física o captura MIDI (requiere integración y validación con hardware); análisis automático del desempeño musical (no hay datos reales etiquetados ni tiempo para validar recomendaciones); integración con plataformas o cuentas externas (depende de servicios no disponibles en el entorno del curso); operación multiusuario en producción (requiere despliegue, seguridad y persistencia compartida que exceden el capstone).

**Restricción de planificación:** el calendario de construcción va del 30 de noviembre al 14 de diciembre de 2026, dividido en cinco periodos consecutivos de tres días que incluyen fines de semana y el feriado nacional del martes 8 de diciembre. El 15–17 de diciembre queda como margen final para contingencias y ensayo; el 18 se reserva para Gate 3, demo y defensa. RAG, progreso mínimo, FastAPI, frontend web mínimo, Docker, pruebas y evidencia son el alcance comprometido; se recortan funciones adicionales para proteger la integración y la defensa. La carga horaria se distribuye por periodo de tres días y conserva como referencia el estimador completo, que incluye tareas ya realizadas y extras, por lo que no representa las horas netas pendientes.

## 3. Arquitectura de la solución

**Diagrama de arquitectura implementada:** [diagrama_arquitectura_mvp_v2.svg](diagrama_arquitectura_mvp_v2.svg). El [diagrama de flujo del frontend](flujo-frontend.md) detalla generación, confirmación, práctica, historial y feedback. La [primera propuesta](diagrama_ficha_funcional.svg) se conserva como registro histórico, no como descripción del estado actual.

1. **Modelo:** Google Gemini mediante `langchain-google-genai`; `gemini-3.5-flash-lite` es la elección provisional. Hay una revisión manual de 20 respuestas RAG de este modelo: 0 fallos de formato/tono. Esa rúbrica no evaluó factualidad, seguridad del consejo ni calidad musical. Una revisión separada de 10 respuestas calificó 6 como correctas y 4 parcialmente correctas, pero el reporte no identifica el modelo; por ello no se atribuye ese resultado a Gemini 3.5 Flash-Lite. La comparación entre candidatos sigue pendiente de una rúbrica común que evalúe calidad de sesión, cumplimiento de duración, seguridad y pertinencia musical. Evidencia: [revisión RAG de 20 respuestas](../../evaluations/rag/evaluacion_respuestas_rag_rhythmmentor_resultados.json), [revisión textual manual de 10 respuestas](../../evaluations/text_metrics/revision_manual.json) y [decisión comparativa de modelo](../../architecture/decision-arquitectura.md).
2. **Vector store:** Chroma local con embeddings de Gemini; el índice del corpus se monta desde `./vectorstore_rhythmmentor` en el contenedor API y se consulta durante la generación. No es un servicio gestionado.
3. **Orquestación:** el servicio API combina recuperación RAG, contexto de hasta tres autoevaluaciones globales recientes y generación estructurada con Gemini. No hay memoria de conversación.
4. **Exposición:** FastAPI expone generación, guardado confirmado, historial, feedback, progreso y health bajo `/api/v1`; Nginx sirve el build estático del frontend y hace proxy de `/api` hacia la API.
5. **Empaquetado y datos:** Docker Compose ejecuta los servicios de frontend/Nginx y API. SQLite persiste sesiones y feedback en el volumen nombrado `sesiones`; Chroma se monta desde el repositorio. La clave del proveedor se inyecta al entorno de la API, y los eventos JSONL actuales no tienen persistencia ni centralización configuradas.

## 4. Criterios de aceptación

Cada criterio describe una situación de prueba y un resultado que se puede observar y marcar como cumplido o no cumplido. Las comprobaciones funcionales y de API se ejecutan con datos simulados, salvo la evaluación RAG y las mediciones de rendimiento, cuyos resultados se registran como evidencia.

- CA-01 (RF-01): Al enviar a `POST /api/v1/sessions/generate` una solicitud válida con nivel, objetivo y duración total, la respuesta HTTP es 200 y el JSON contiene una sesión con ejercicios, instrucciones y duración asignada a cada ejercicio.
- CA-02 (RF-02): Para una sesión solicitada de 10 minutos, cada duración de ejercicio es mayor que cero y la suma de las duraciones es exactamente 10 minutos.
- CA-03 (RF-03): Ante la consulta respaldada «coordinar bombo y caja», la generación devuelve al menos una fuente recuperada y la respuesta identifica esa fuente.
- CA-04 (RF-03): Ante una consulta fuera del contenido del corpus, la respuesta indica que no encontró información de respaldo y devuelve una lista de fuentes vacía.
- CA-05 (RF-04): Con cero autoevaluaciones guardadas, la generación devuelve `progreso_considerado: 0` y no atribuye a la persona resultados de prácticas anteriores.
- CA-06 (RF-04): Con cuatro autoevaluaciones guardadas, la generación considera como máximo las tres más recientes, ordenadas desde la más reciente; la respuesta informa cuántas consideró y la prueba confirma que no se incluyó la cuarta, más antigua.
- CA-07 (RF-04): Con una autoevaluación guardada, el registro queda asociado a la sesión indicada y conserva `completada`, `dificultad_percibida` (1–5) y el comentario enviado, si existe.
- CA-08 (RF-04): Si la autoevaluación más reciente del mismo objetivo tiene dificultad 4 o 5 y la sesión registrada tenía un tempo de 60 BPM, la siguiente propuesta conserva el objetivo y recomienda un tempo igual o inferior a 60 BPM.
- CA-09 (RF-05): Las rutas documentadas permiten generar una sesión, guardar una sesión confirmada, registrar su resultado y consultar el progreso reciente; las respuestas exitosas cumplen los esquemas publicados en OpenAPI.
- CA-10 (RF-06): Al guardar una sesión con `confirmacion_usuario: true`, la sesión se escribe una sola vez en SQLite y la respuesta incluye su identificador.
- CA-11 (RF-06): Si la confirmación falta o es falsa, no se crea ningún registro; si la persona rechaza en la interfaz, no se envía la petición de guardado.
- CA-12 (RNF-01): En las pruebas de persistencia, el 100 % de las sesiones guardadas tiene duraciones de ejercicio positivas y una suma igual a la duración total solicitada; las entradas que incumplen esas condiciones no se guardan.
- CA-13 (RNF-02): En las pruebas de guardado, ninguna sesión queda persistida sin aprobación explícita; aprobación y ausencia/rechazo se comprueban consultando SQLite.
- CA-14 (RNF-03): En el conjunto de 20 consultas de evaluación RAG, precisión@3 y exhaustividad@3 son ambas iguales o superiores a 0,70; se conserva el reporte con los resultados observados. Si un umbral no se alcanza, se documenta el valor real y no se declara cumplido.
- CA-15 (RNF-04): En 20 consultas de evaluación de extremo a extremo, al menos 19 completan el flujo en 30 segundos o menos; se conserva la latencia y el costo estimado por consulta.
- CA-16 (RNF-05): Cada entrada inválida incluida en la matriz de pruebas recibe una respuesta HTTP 4xx y ninguna recibe 5xx; cada caso identifica la entrada enviada y el estado recibido.
- CA-17 (RNF-06): En la configuración de perfil local único, una consulta de progreso devuelve solo registros asociados a ese perfil y nunca registros de otro perfil.
- CA-18 (RNF-06): La imagen Docker no contiene credenciales; la API las recibe por variables de entorno y, tras reiniciar el contenedor según el procedimiento documentado, SQLite y el índice Chroma conservan los datos que deben persistir.
- CA-19 (RNF-06): Una ejecución end-to-end en Docker con datos simulados completa generación, consulta de fuentes, confirmación de guardado y registro de autoevaluación; la evidencia incluye comandos, resultado y configuración sin secretos.
- CA-20 (RF-07): Desde el navegador, al completar nivel, objetivo, duración y BPM y seleccionar «Generar», la interfaz muestra los ejercicios devueltos por la API y las fuentes recibidas, sin inventar fuentes en el cliente.
- CA-21 (RF-07): Dado un patrón con golpes en pasos conocidos, la cuadrícula muestra 16 pasos y ubica bombo, caja y hi-hat en los índices recibidos; reproducir, pausar y cambiar BPM actualiza la reproducción local sin enviar una petición por cada golpe.
- CA-22 (RF-07): La interfaz no envía la petición de guardado hasta que la persona confirma explícitamente; esa confirmación no vence por tiempo y, al rechazar, no solicita la escritura.
- CA-23 (RF-07): Después de practicar, la interfaz permite marcar completada sí/no, dificultad de 1 a 5 y comentario opcional, y muestra el resultado de la respuesta de la API.

**Condición de aceptación:** se revisan CA-01 a CA-23 con la evidencia indicada. Los umbrales de CA-14 y CA-15 son objetivos verificables: cualquier incumplimiento se informa con el resultado medido y limita la aceptación de calidad. Streaming, multiagente, cambio de proveedor, despliegue público y notación musical tradicional quedan fuera del MVP descrito aquí.

## 5. Plan de construcción por hitos

**Calendario de trabajo:** del lunes **30 de noviembre** al lunes **14 de diciembre de 2026**: 15 días calendario, organizados en cinco periodos de tres días. Se cuentan fines de semana y el feriado nacional del martes 8 de diciembre. Se conservan **55,5 h** de trabajo estimado (estimación central interna: **54,8 h**); el promedio es **11,1 h por periodo** (11 h 6 min), o **3 h 42 min diarios**. La carga de cada periodo varía según las tareas y los solapamientos. Se mantienen **4 h de contingencia aparte**, equivalentes a 48 min por periodo si se reservan proporcionalmente; el promedio de trabajo más reserva es **11 h 54 min por periodo** o **3 h 58 min diarios**. El estimador incluye trabajo ya realizado y extras; la distribución sirve como presupuesto de referencia, no como esfuerzo neto restante. Las horas de clase no están incluidas. El 15–17 de diciembre queda para contingencias y ensayo, sin ampliar funcionalidades; el 18 se reserva para Gate 3, demo y defensa.

Horas disponibles: 59,5 h (presupuesto de referencia del estimador; no representa disponibilidad personal confirmada)
Margen de imprevistos: 4 h

- H1 (10 h): Cerrar contratos y modelos de FastAPI; iniciar la integración RAG y la definición del registro de feedback; crear el esqueleto del frontend con datos simulados. Cubre: RF-01, RF-02, RF-03, RF-04, RF-05, RF-07, RNF-05. Se comprueba con: CA-01, CA-02, CA-03, CA-05, CA-09, CA-16, CA-20. Periodo: 30 nov.–2 dic.
- H2 (11 h): Completar RAG y fuentes; persistir feedback y consultar hasta tres registros recientes; avanzar el formulario y la vista de resultados. Cubre: RF-03, RF-04, RF-07, RNF-03. Se comprueba con: CA-03, CA-04, CA-05, CA-06, CA-07, CA-14, CA-20. Periodo: 3–5 dic. (incluye fin de semana).
- H3 (11 h): Completar adaptación y confirmación; implementar patrón de 16 pasos y reproducción local; preparar Docker Compose. Cubre: RF-04, RF-06, RF-07, RNF-01, RNF-02. Se comprueba con: CA-05, CA-06, CA-07, CA-08, CA-10, CA-11, CA-12, CA-13, CA-21, CA-22, CA-23. Periodo: 6–8 dic. (incluye fin de semana y feriado del 8 dic.).
- H4 (12 h): Conectar frontend y API; completar contenedores, variables de entorno y persistencia; preparar la matriz de pruebas. Cubre: RF-05, RF-07, RNF-05, RNF-06. Se comprueba con: CA-09, CA-16, CA-17, CA-18, CA-19, CA-20, CA-21, CA-22, CA-23. Periodo: 9–11 dic.
- H5 (11,5 h): Ejecutar la matriz y el end-to-end con datos simulados; medir latencia/costo; corregir fallos críticos, documentar instalación y resultados, y preparar la demo. Cubre: RF-01, RF-02, RF-03, RF-04, RF-05, RF-06, RF-07, RNF-01, RNF-02, RNF-03, RNF-04, RNF-05, RNF-06. Se comprueba con: CA-01, CA-02, CA-03, CA-04, CA-05, CA-06, CA-07, CA-08, CA-09, CA-10, CA-11, CA-12, CA-13, CA-14, CA-15, CA-16, CA-17, CA-18, CA-19, CA-20, CA-21, CA-22, CA-23. Periodo: 12–14 dic. (incluye fin de semana).

**Distribución:** 10 + 11 + 11 + 12 + 11,5 = **55,5 h**, por debajo de 55,5 h disponibles para construcción (59,5 h menos 4 h de margen). Los cinco periodos tienen exactamente tres días calendario. El trabajo de RAG, progreso y frontend se solapa después de cerrar los contratos de API; Docker comienza como preparación y se valida cuando los servicios están conectados.

**Regla de recorte:** si un hito se retrasa, se posponen primero las tareas opcionales del estimador —streaming, multiagente, LangSmith, interfaz adicional, optimización avanzada o despliegue público—. Se conservan RAG, progreso, guardado aprobado, FastAPI, Docker, pruebas y preparación de la defensa. Las 4 h de contingencia se mantienen para imprevistos y no se cuentan como trabajo planificado.
