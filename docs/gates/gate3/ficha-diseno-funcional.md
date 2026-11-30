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
- **RF-06:** Guardar la sesión y su autoevaluación solo cuando la persona lo solicite y apruebe explícitamente la escritura antes del timeout.

### Requerimientos no funcionales

- **RNF-01 — Integridad:** 100 % de las sesiones persistidas deben tener duraciones positivas y suma de ejercicios igual a la duración total; verificar con pruebas de datos válidos e inválidos.
- **RNF-02 — Control de escritura:** 0 sesiones se persisten sin aprobación explícita; la aprobación vence a los 15 segundos. Verificar con pruebas de aprobación, rechazo y timeout.
- **RNF-03 — Calidad de recuperación (objetivo inicial):** alcanzar precisión@3 ≥ 0,70 y exhaustividad@3 ≥ 0,70 en el conjunto de evaluación RAG de 20 consultas; medir con el evaluador del proyecto. Revisar estos umbrales con los resultados del Gate 2.
- **RNF-04 — Rendimiento:** completar el flujo RAG en ≤ 30 segundos en al menos 19 de 20 consultas de evaluación; medir latencia de extremo a extremo y registrar el costo estimado por consulta.
- **RNF-05 — Validación HTTP:** responder con error 4xx a 100 % de las entradas inválidas definidas en la matriz de pruebas y con 0 errores 5xx para esos casos; verificar mediante el cliente de pruebas de FastAPI.
- **RNF-06 — Aislamiento y empaquetado:** en la demo local, consultar progreso solo del perfil local activo; construir la imagen Docker y completar una ejecución de extremo a extremo con datos simulados y secretos inyectados por entorno, sin credenciales dentro de la imagen.

### Alcance

**Imprescindible:** RF-01, RF-02, RF-03, RF-04 y RF-05; mantener RF-06 para proteger los datos persistidos. La progresión se limita a una autoevaluación simple y a las tres sesiones más recientes de un único perfil local; no incluye medición automática del desempeño. El flujo debe correr por FastAPI y dentro de Docker para cubrir la defensa del Gate 3.

**Deseable:** edición y eliminación de sesiones desde la API, varios perfiles de usuario, métricas musicales automáticas y mejoras de interfaz. La aprobación para guardar ya existe en el prototipo; se debe conservar al conectarla con la API.

**Fuera de alcance:** conexión a una batería física o captura MIDI (requiere integración y validación con hardware); análisis automático del desempeño musical (no hay datos reales etiquetados ni tiempo para validar recomendaciones); integración con plataformas o cuentas externas (depende de servicios no disponibles en el entorno del curso); operación multiusuario en producción (requiere despliegue, seguridad y persistencia compartida que exceden el capstone).

**Restricción de planificación:** el calendario de trabajo actualizado va del 27 de noviembre al 17 de diciembre, incluyendo fines de semana y el feriado del 8 de diciembre; el 18 queda para Gate 3, demo y defensa. RAG, progreso mínimo, FastAPI, Docker, pruebas y evidencia son el alcance comprometido; se recortan funciones adicionales para proteger tiempo de integración y defensa. La estimación diaria del punto 5 corresponde a todas las tareas marcadas, incluidas tareas ya realizadas o adicionales, y sirve como referencia de carga, no como cálculo exacto de trabajo pendiente.

## 3. Arquitectura de la solución

**Diagrama alineado:** [docs/diagrama_arquitectura_mvp_v2.svg](diagrama_arquitectura_mvp_v2.svg). Esta segunda versión muestra la arquitectura objetivo final del MVP. La [primera versión](diagrama_ficha_funcional.svg) se conserva como registro de la propuesta inicial.

1. **Modelo:** Google Gemini mediante `langchain-google-genai`; `gemini-3.5-flash-lite` es la elección provisional registrada, pendiente de evaluación cualitativa.
2. **Vector store:** Chroma local con embeddings de Gemini; el indexador y la recuperación semántica existen, pero falta completar y verificar su integración con el flujo funcional de RhythmMentor.
3. **Orquestación:** agente y cadenas de LangChain; conectar RAG y el resumen de las tres autoevaluaciones más recientes a la generación, sin confundir memoria de conversación con progreso persistido.
4. **Exposición:** módulos Python y scripts hoy; incorporar FastAPI en la siguiente etapa del curso para exponer endpoints y validar entradas.
5. **Empaquetado:** SQLite y Chroma locales hoy; contenerizar la aplicación con Docker, inyectar secretos mediante variables de entorno y documentar la ejecución reproducible como requisito del Gate 3.

## 4. Criterios de aceptación

La entrega Gate 3 se acepta si cumple los criterios obligatorios siguientes y se adjunta evidencia reproducible (pruebas, ejemplos de petición/respuesta y ejecución local):

| ID | Criterio verificable | Evidencia de aceptación |
| --- | --- | --- |
| **CA-01 — Generación** | Dada una solicitud válida con nivel, objetivo y duración, la API devuelve una sesión estructurada con ejercicios e instrucciones. Todas las duraciones son positivas y su suma coincide con la duración solicitada. | Pruebas unitarias y una llamada HTTP válida; incluir al menos un caso de entrada inválida. |
| **CA-02 — RAG y fuentes** | La generación recupera contexto pertinente del corpus y devuelve la referencia de las fuentes usadas. En el conjunto de 20 consultas, precisión@3 y exhaustividad@3 alcanzan al menos **0,70** cada una; se reporta también latencia y costo estimado. | Resultados guardados del evaluador RAG y revisión de respuestas con sus fuentes. Si no se alcanza el umbral, documentar el resultado, las causas y el ajuste probado; no presentar el objetivo como cumplido. |
| **CA-03 — Progreso y adaptación** | Se puede registrar si se completó una sesión, dificultad de 1 a 5 y comentario opcional. La siguiente generación consulta como máximo los tres registros más recientes del perfil local y los usa para adaptar la propuesta. Sin registros previos, genera una sesión inicial sin asumir progreso. | Pruebas con cero, uno y tres registros; demostrar que no se consultan registros de otro perfil. |
| **CA-04 — Guardado con aprobación** | Una sesión se persiste solo tras aprobación explícita dentro de 15 segundos. Rechazo o timeout no guarda datos; la respuesta distingue ambos resultados. | Pruebas automatizadas de aprobación, rechazo y timeout, incluyendo comprobación del repositorio después de cada caso. |
| **CA-05 — API** | Los endpoints documentados permiten generar sesiones y registrar/consultar progreso. Las entradas inválidas definidas en la matriz reciben respuestas 4xx; las respuestas correctas siguen los esquemas publicados. | Pruebas con el cliente de FastAPI y documentación OpenAPI disponible localmente. |
| **CA-06 — Ejecución reproducible** | La aplicación completa un recorrido de extremo a extremo en Docker con datos simulados. Las credenciales se inyectan por entorno, no quedan en la imagen, y los datos locales requeridos sobreviven al reinicio previsto del contenedor. | Construcción y ejecución documentadas, variables de entorno de ejemplo sin secretos y prueba de persistencia. |

**Condición de aprobación:** CA-01, CA-03, CA-04, CA-05 y CA-06 son obligatorios. CA-02 también es obligatorio como evaluación de RAG: el umbral numérico es una meta que debe medirse; cualquier incumplimiento se informa con evidencia y limita la aceptación de calidad, aunque las demás funciones operen. Streaming, multiagente, cambio de proveedor, despliegue público y una interfaz completa no son criterios de aceptación del MVP salvo que se incorporen expresamente al alcance y se reestime el plan.

## 5. Plan de construcción por hitos

**Calendario de trabajo:** del viernes **27 de noviembre** al jueves **17 de diciembre de 2026**, incluyendo sábados, domingos y el feriado del martes 8 de diciembre. Se reserva el viernes **18 de diciembre** para Gate 3, demo y defensa. Como referencia de carga, distribuir las 55,5 h aproximadas visibles del estimador más 4 h de contingencia en 21 días da cerca de **2 h 50 min diarios**. Ese estimador contiene tareas ya realizadas y extras que no son obligatorios para este MVP; por eso no equivale a las horas netas pendientes. Las horas de clase no están incluidas.

| Hito y fechas | Trabajo principal | Salida / condición para avanzar |
| --- | --- | --- |
| **H1 — Contratos y API** · 27–29 nov. (vie.–dom.) | Cerrar esquemas de petición/respuesta y errores; exponer el flujo de generación con FastAPI y validar entradas. | OpenAPI actualizado; generación accesible por HTTP; pruebas iniciales de éxito e inválidos. |
| **H2 — RAG conectado** · 30 nov.–4 dic. (lun.–vie.) | Integrar Chroma y el corpus al flujo de generación; devolver fuentes; preparar y ejecutar el conjunto de evaluación RAG. | Fuentes observables en respuestas; métricas iniciales registradas; lista concreta de ajustes si no se cumplen CA-02. |
| **H3 — Progreso y guardado seguro** · 5–8 dic. (sáb.–mar., incluye feriado) | Conectar SQLite al flujo; registrar autoevaluación; consultar hasta tres sesiones previas; aplicar aprobación explícita y timeout. | Pruebas para cero/uno/tres registros, adaptación, aprobación, rechazo y timeout; datos aislados por perfil local. |
| **H4 — Integración y Docker** · 9–11 dic. (mié.–vie.) | Unir generación, RAG y progreso por API; contenerizar; configurar secretos y persistencia local. | Recorrido end-to-end dentro del contenedor y pruebas de rutas principales. |
| **H5 — Evaluación, correcciones y evidencia** · 12–15 dic. (sáb.–mar.) | Repetir pruebas funcionales y RAG; revisar errores, latencia y costo; corregir los fallos prioritarios. | Matriz de criterios con resultado y evidencia; riesgos abiertos anotados. |
| **H6 — Documentación y ensayo** · 16–17 dic. (mié.–jue.) | Completar README, instrucciones de ejecución y limitaciones; ensayar la demo con datos simulados. | Instalación reproducible y demo lista, sin depender de una llamada en vivo para mostrar los flujos críticos. |
| **Gate 3 — Demo y defensa** · 18 dic. (vie.) | Presentar el problema, arquitectura, resultados y limitaciones; ejecutar el flujo preparado. | Entrega trazable a los criterios CA-01–CA-06. |

**Regla de recorte:** si un hito se retrasa, se posponen primero las tareas opcionales del estimador —streaming, multiagente, LangSmith, interfaz adicional, optimización avanzada o despliegue público—. Se conservan RAG, progreso, guardado aprobado, FastAPI, Docker, pruebas y preparación de la defensa. Las 4 h de contingencia se mantienen para imprevistos y no se cuentan como trabajo planificado.
