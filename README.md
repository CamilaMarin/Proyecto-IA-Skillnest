# RhythmMentor

**Proyecto en desarrollo como parte de la Especialización en Desarrollo con IA Generativa (Accenture).**

RhythmMentor busca ayudar a personas que practican música de forma autodidacta a organizar sus sesiones y avanzar progresivamente. En esta etapa inicial, el proyecto se enfoca en personas principiantes que practican batería electrónica. Su alcance y funcionalidades se ampliarán durante el curso.

La arquitectura puede adaptarse para consumir APIs de distintos proveedores de modelos de IA. La integración implementada actualmente utiliza Google Gemini. Para cambiar de proveedor, hay que adaptar la URL, la autenticación, el formato de la solicitud y el procesamiento de la respuesta; cambiar solamente la API key no es suficiente.

## Ruta recomendada

1. Sigue [Cómo empezar](#cómo-empezar) para instalar el entorno.
2. Ejecuta [las pruebas](#pruebas); no requieren API key ni consumen cuota.
3. Para entender el producto, empieza por [consultar el RAG](#usar-rhythmmentor).
4. Revisa [Gate 2](#gate-2-preparar-y-verificar-el-rag) para indexación, evaluación y evidencia.

## Requisitos

- Python **3.12 o superior**.
- Git.
- Una API key válida de Google Gemini para ejecutar la integración actual.
- Conexión a internet para instalar dependencias y enviar solicitudes al proveedor.
- Terminal en macOS/Linux o PowerShell en Windows.

Las solicitudes a la API pueden estar sujetas a límites o costos según la cuenta y las condiciones del proveedor.

## Cómo empezar

Ejecuta los comandos desde la raíz del repositorio.

### 1. Clona el repositorio

```bash
git clone https://github.com/CamilaMarin/Proyecto-IA-Skillnest.git
cd Proyecto-IA-Skillnest
```

### 2. Crea un entorno virtual

**macOS/Linux**

```bash
python3 -m venv venv
```

**Windows (PowerShell)**

```powershell
py -m venv venv
```

### 3. Activa el entorno virtual

**macOS/Linux**

```bash
source venv/bin/activate
```

**Windows (PowerShell)**

```powershell
.\venv\Scripts\Activate
```

### 4. Instala las dependencias

Con el entorno virtual activado:

```bash
python -m pip install -r requirements.txt
```

En macOS/Linux, si el comando `python` no está disponible, usa `python3`:

```bash
python3 -m pip install -r requirements.txt
```

Usa también `python3` en lugar de `python` en los comandos de ejecución de este README si lo necesitas en macOS/Linux.

## Pruebas

Desde la raíz del repositorio, ejecuta:

```bash
python -m pytest -v
```

En macOS/Linux, si python no está disponible:

```bash
python3 -m pytest -v
```

Las pruebas usan pytest, unittest.mock y RunnableLambda para simular respuestas y fallos. No envían solicitudes reales a Gemini ni necesitan una API key.

La suite de test para la API está en `api/test/`; ejecuta los casos de API con `TestClient` y generación simulada. La ejecución contra una API real usa los casos compartidos de `api/casos.py` mediante `api/cliente_externo.py` o `api/registrar_pruebas.py`, y requiere el servicio levantado y Gemini/Chroma configurados. Consulta [api/README.md](api/README.md) para los comandos.

La suite cubre:

- enviar_peticion: respuestas exitosas, credenciales inválidas (401 y 403), límite de uso (429), errores del servidor, errores de conexión y otros errores HTTP.
- con_reintento: agotamiento de intentos, propagación de excepciones que no deben reintentarse y recuperación tras fallos temporales de tipo TimeoutError.
- registrar_costo: cálculo y acumulación del costo y los tokens de varias operaciones.
- consultar_modelo: conversión de un timeout agotado, propagación de ValueError y flujo exitoso.
- calcular_costos y parsear_respuesta_json: validación de los metadatos de tokens y rechazo de JSON que no sea un objeto.
- Procesamiento y métricas de texto: normalización, casos con referencia vacía, cálculo de métricas y resumen vacío.
- Cadena LangChain: verifica que se ejecuten los tres pasos y que la revisión reciba los requisitos y el plan, usando un modelo simulado.
- Enrutamiento: normalización de intenciones, rutas de RhythmMentor, fallback de creación de sesión y registro del error original.
- Memoria del agente: reutilización del historial con el mismo `session_id` y aislamiento entre IDs distintos.
- Repositorio SQLite: persistencia, lectura, edición, eliminación y validación con una base temporal.
- Guardado HITL: aprobación, rechazo, timeout y rechazo de planes con duraciones inconsistentes, usando mocks y sin llamar a Gemini.
- Gate 2 integrado: persistencia e idempotencia de Chroma, recuperación y citas, filtro, abstención, correlación de logs, minimización de trazas, supervisión de prompts y guardado con aprobación/rechazo.

El conjunto inicial para evaluar prompt injection y distinguirlo de objetivos
musicales legítimos está en
[`docs/evaluations/security/`](docs/evaluations/security/README.md). La decisión
de política cuando falta respaldo RAG y la selección de un clasificador siguen
pendientes en [`docs/TODO.md`](docs/TODO.md).

## Configurar Gemini para llamadas reales


Crea `.env` copiando `.env.example`.

**macOS/Linux**

```bash
cp .env.example .env
```

**Windows (PowerShell)**

```powershell
Copy-Item .env.example .env
```

Abre `.env` y reemplaza el valor de ejemplo por una API key válida de Google Gemini:

```dotenv
GEMINI_API_KEY=tu_api_key_de_gemini_aqui
```

La integración actual busca la variable `GEMINI_API_KEY`. El archivo `.env` contiene credenciales, está excluido por `.gitignore` y no debe subirse ni compartirse. `.env.example` solo debe contener nombres de variables y valores ficticios, nunca una llave real.

## Ejecutar API y frontend con Docker Compose

Desde la raíz del repositorio, crea `.env` a partir de `.env.example` y agrega una clave válida de Gemini. Antes del primer arranque, indexa el corpus en el volumen persistente de Chroma:

```bash
docker compose run --build --rm api python -m src.rhythmmentor.rag.indexar_corpus --aplicar
```

Luego inicia API y frontend:

```bash
docker compose up --build -d
```

- Frontend: <http://localhost:8080>
- Documentación de la API a través del frontend: <http://localhost:8080/api/docs>
- Para cambiar el puerto del frontend, define `FRONTEND_PORT` en `.env`.

Compose ejecuta la API y sirve desde Nginx la aplicación React de práctica, revisión, secuenciador, guardado, historial y progreso. SQLite persiste en el volumen `sesiones`; Chroma se monta desde `./vectorstore_rhythmmentor` para esta demo de una sola instancia. La clave se inyecta al contenedor de API como variable de entorno y no se copia a la imagen. El recorrido end-to-end está documentado en [la evidencia del demo](docs/operations/evidencia_e2e_demo.md). La revisión de accesibilidad, responsive, contraste y recorrido del frontend está completada; el [checklist](docs/gates/gate3/checklist-hitos-entregables.md) registra el cierre de la entrega y [docs/TODO.md](docs/TODO.md) conserva el seguimiento posterior, incluida la ampliación futura de CA-14.

## Demo del flujo actual

Gate 3 se presentó en vivo y se probó el flujo completo. Las corridas del 9 y del 15 de diciembre se conservan en [evidencia E2E](docs/operations/evidencia_e2e_demo.md). El [resumen de cierre S2](docs/gates/gate3/cierre_s2_no_compensables_2026-12-15.md) reúne los no compensables y materiales de defensa. El [informe CA-01 a CA-23](docs/gates/gate3/resultados_ca_2026-12-15.md) recoge los resultados: la entrega se cierra con CA-14 como línea base del corpus indexado (P@3 0,294; R@3 0,659; F1 0,377), bajo el objetivo de 0,70; CA-15 cumplió 20/20 dentro de 30 s. Se ampliará la evaluación cuando se carguen los 500 ejercicios pendientes. Esta vista resume el recorrido de la aplicación; no es una grabación de pantalla:

```mermaid
flowchart LR
    A[Docker Compose] --> B[Frontend React servido por Nginx]
    B --> C[API FastAPI]
    C --> D[Generación con Gemini y recuperación Chroma]
    D --> E[Propuesta con fuentes]
    E --> F[Revisión y confirmación de guardado]
    F --> G[Feedback de práctica]
    G --> H[Historial y progreso]
    D --> I[Abstención si falta respaldo]
```

No se requiere entregar video y este repositorio no contiene una grabación reciente. Para mostrar interacción real en GitHub, se puede añadir un GIF breve capturado de la versión actual (generación, fuentes, práctica y progreso) en `docs/gates/gate3/evidencias/` y enlazarlo aquí con `![Demo de RhythmMentor](docs/gates/gate3/evidencias/demo-rhythmmentor.gif)`. Una captura de pantalla también sirve para una vista fija; los mockups de diseño no deben presentarse como evidencia del comportamiento implementado.

Para ejecutar el registro de pruebas contra la API servida a través del frontend:

```bash
python -m api.registrar_pruebas http://localhost:8080
```

El reporte se guarda en `api/docs/registro_pruebas.md`. Los casos de generación llaman a Gemini y pueden consumir cuota. Si configuraste otro `FRONTEND_PORT`, usa ese puerto en la URL.

## Qué puedes hacer en el frontend

- Generar una propuesta de práctica indicando nivel, objetivo, duración y tempo inicial.
- Revisar los ejercicios, las notas del mentor y las fuentes disponibles; si el corpus no respalda la respuesta, la interfaz muestra la abstención.
- Practicar patrones en la cuadrícula rítmica, reproducirlos y ajustar el tempo localmente.
- Confirmar explícitamente el guardado de una sesión.
- Consultar y repetir sesiones guardadas, y registrar después cómo fue la práctica.
- Revisar el historial de autoevaluaciones y la regla que puede adaptar el tempo de una sesión nueva.

## Desarrollo del frontend con Kiro

Kiro se utilizó como apoyo para convertir el alcance del frontend —varias pantallas, estados y flujos conectados con la API— en trabajo incremental y revisable. Las decisiones y límites del producto están en `.kiro/steering/`; los requisitos, las pantallas y el plan de tareas están en `.kiro/specs/frontend/`. Mantener estos archivos en el repositorio permitió darle a Kiro contexto persistente y acotado, en vez de depender de un único prompt extenso, y revisar el avance contra criterios concretos.

Kiro apoya la implementación, pero no reemplaza los contratos de FastAPI/OpenAPI, las pruebas ni la revisión del código. Esos artefactos del repositorio siguen siendo la referencia para confirmar el comportamiento real.

## Ejecutar los programas


Ejecuta los comandos desde la raíz del repositorio. Las pruebas y previsualizaciones no necesitan API key. Los comandos que llaman a Gemini pueden consumir cuota o generar costos.

## Usar RhythmMentor

### Consultar el servicio RAG protegido de RhythmMentor

Desde la raíz, puedes enviar una pregunta al servicio integrado:

```bash
python -m src.rhythmmentor.rag.servicio_rag "¿Cuál es el estado actual de la integración MIDI?"
```

El servicio genera embeddings con Gemini, busca en `rhythmmentor_rag`, filtra documentos sospechosos o fuera de alcance, y solo genera respuesta si la distancia de los resultados queda dentro del máximo configurado. Chroma ordena por distancia L2: un valor menor indica mayor similitud. El umbral inicial (`0.55`) se calibró con las consultas respaldadas de la evaluación y una consulta real sobre MIDI; sigue siendo provisional. Las distancias de consultas personales sin respaldo se solapan con algunas consultas respaldadas, por lo que el umbral se combina con una regla que abstiene cuando se solicitan historial o desempeño personal. Esa regla de intención también es inicial y debe ampliarse con más casos. Las solicitudes personales se abstienen porque el servicio no consulta datos de práctica de una persona.

El servicio exige citas numéricas vinculadas a fuentes recuperadas. Si no obtiene contexto suficiente, una consulta pide datos personales que no están conectados, o la respuesta omite o inventa una cita, devuelve una abstención segura. En Compose, cada solicitud HTTP se registra en `solicitudes_api.jsonl` dentro del volumen persistente `logs`; las solicitudes de generación incluyen nivel/objetivo, latencias, tokens/costo disponibles y el motivo explícito si se bloquean por prompt injection. Los eventos RAG quedan en otro JSONL del mismo volumen y comparten el `trace_id`; no guardan la pregunta, documentos ni respuesta. El costo no incluye embeddings, según el alcance indicado para esta entrega. Consulta [Observabilidad de Gate 3](docs/operations/observabilidad_gate3.md) para ver campos, acceso y exportación. Ajustes opcionales: `RHYTHMENTOR_CHAT_MODEL` y `RHYTHMENTOR_RAG_MAX_DISTANCE` en `.env`.

### Diseñar una sesión de práctica con LangChain

```bash
python -m src.rhythmmentor.agents.cadena_tres_pasos
```
La cadena procesa una solicitud de RhythmMentor en tres pasos: extrae el nivel, el objetivo, la duración y el BPM; diseña una sesión; y revisa el plan frente a los requisitos originales. La respuesta se muestra en la consola.

Cada ejecución realiza tres llamadas a Gemini y puede estar sujeta a límites o costos de la cuenta. La prueba automatizada usa un modelo simulado y no consume llamadas a la API.

### Enrutar solicitudes de RhythmMentor

```bash
python -m src.rhythmmentor.agents.enrutamiento
```
El programa clasifica la solicitud y la dirige a una ruta: crear una sesión, proponer un ejercicio, ajustar la dificultad o responder una consulta general. La ruta para crear una sesión reutiliza la cadena LangChain de tres pasos.

Cada ejecución realiza una llamada al modelo para clasificar la solicitud y otra para generar la respuesta. La ruta de creación de sesión realiza tres llamadas adicionales. Por ello, una ejecución puede realizar entre dos y cuatro llamadas a Gemini y estar sujeta a límites o costos de la cuenta.

Si falla la creación de una sesión, el programa registra el nivel, el tipo y el mensaje del error en `error.log`, y entrega una respuesta de respaldo. Si falla otra parte del flujo, `procesar_mensaje_seguro` registra el error y devuelve una respuesta segura. El archivo de log está excluido del repositorio mediante `.gitignore`.

### Agente con herramientas y memoria

El agente sin memoria se puede ejecutar desde la raíz del proyecto:

```bash
python -m src.rhythmmentor.agents.agente_con_herramientas
```
Usa `distribuir_duracion_sesion` para repartir el tiempo disponible entre ejercicios. Esta herramienta solo calcula; no guarda sesiones.

El agente con memoria y guardado controlado se ejecuta con:

```bash
python -m src.rhythmmentor.agents.agente_con_memoria
```

La memoria de conversación se mantiene en RAM y se separa por `session_id`. Se pierde al cerrar el proceso y no reemplaza el historial persistente de prácticas.

El agente solo usa `guardar_sesion_practica` si la persona pide guardar una sesión. Antes de escribir en SQLite, muestra los datos y espera aprobación en la terminal. Escribe `s` y presiona Enter antes de que transcurran 15 segundos para aprobar. El rechazo, el timeout o la falta de una terminal interactiva cancelan el guardado. Ejecutar este ejemplo genera solicitudes a Gemini y puede tener costos.

Las sesiones aprobadas se guardan en `data/sesiones.db`. La carpeta `data/` está excluida por `.gitignore`; no subas allí datos personales. El repositorio permite consultar, listar, editar y eliminar sesiones. La eliminación es permanente y todavía no está disponible como herramienta del agente.

## Gate 2: preparar y verificar el RAG

### Preparar e indexar el corpus RAG de RhythmMentor

Desde la raíz del repositorio, primero previsualiza qué documentos y artículos se cargarían:

```bash
python -m src.rhythmmentor.rag.indexar_corpus
```

La previsualización extrae texto localmente y no llama a Gemini ni escribe en Chroma. Para crear o actualizar el índice persistente `vectorstore_rhythmmentor/`, ejecuta explícitamente:

```bash
python -m src.rhythmmentor.rag.indexar_corpus --aplicar
```

Esta operación genera embeddings con Gemini y puede consumir cuota o generar costos. Necesita `GEMINI_API_KEY` o `GOOGLE_API_KEY` en el entorno. La actualización usa IDs deterministas para mantener los chunks que no cambiaron y retirar los que quedaron obsoletos.

Por defecto se incluyen las fichas de `corpus/manual_de_usuario.txt`, los borradores de `corpus/ejercicios_rhythmmentor.jsonl` y el texto extraíble de los artículos que el catálogo YAML marca como elegibles con licencia CC BY y cuya ubicación está dentro de `corpus/fuentes_abiertas/papers/`. Los metadatos guardan la cita, página, URL, licencia y límites de aplicabilidad. El contexto recuperado incluye la cita y esos límites. La extracción solo lee texto; no hace OCR ni extrae imágenes.

Los documentos de `data/books/` y las fichas bibliográficas YAML no se indexan. No se debe inferir permiso de reutilización porque un archivo sea local o descargable. Las fichas de ejercicios están marcadas como borradores no validados: la aplicación no mide la ejecución ni convierte esos ejercicios en instrucciones pedagógicas verificadas. `pypdf` extrae texto, no imágenes ni OCR; `fontTools` permite decodificar algunas fuentes PDF que pypdf no interpreta completamente por sí solo.

Para una previsualización que excluya artículos y solo prepare contenido propio:

```bash
python -m src.rhythmmentor.rag.indexar_corpus --sin-papers
```

### Evaluar la recuperación del corpus RhythmMentor

`docs/evaluations/rag/evaluacion_rag_rhythmmentor.json` contiene 10 consultas con respaldo y 3 sin respaldo, asociadas a IDs estables del índice. Para revisar el conjunto sin llamar a la API:

```bash
python -m src.rhythmmentor.rag.evaluador_rag_rhythmmentor
```

Para medir precision@k, recall@k y F1 con `k=3` y `k=5`:

```bash
python -m src.rhythmmentor.rag.evaluador_rag_rhythmmentor --aplicar --k 3 5
```

La evaluación incrusta las consultas con Gemini y guarda IDs recuperados y métricas en `docs/evaluations/rag/evaluacion_rag_rhythmmentor_resultados.json`. Las consultas sin respaldo se reportan como n/a y no entran en promedios. Si cambian corpus, chunking o IDs, revisa el conjunto antes de comparar resultados. Esta evaluación mide recuperación por IDs y es independiente de las métricas textuales de `src/rhythmmentor/evaluation/text_metrics/precision.py`.

### Evaluar formato y tono de respuestas RAG

`docs/evaluations/rag/evaluacion_respuestas_rag_rhythmmentor.json` contiene 20 preguntas fijas. Para generar respuestas del servicio integrado con `k=3` y guardarlas junto con las citas y los campos de revisión:

```bash
python -m src.rhythmmentor.rag.evaluador_respuestas_rag --aplicar --k 3
```

La ejecución consulta Gemini y puede consumir cuota o generar costos. El reporte queda en `docs/evaluations/rag/evaluacion_respuestas_rag_rhythmmentor_resultados.json`; completa en cada caso `revision_manual.formato_ok`, `tono_ok` y `observacion` tras revisar la salida. Al regenerar respuestas se reinician sus etiquetas manuales. La rúbrica cuenta una respuesta una sola vez si falla formato o tono; la corrección factual, la recuperación y la seguridad se registran aparte.

### Ensayo integrado del Gate 2

Desde la raíz del proyecto, ejecuta la prueba integrada:

```bash
python -m pytest tests/gates/test_gate2.py -q
```

Usa Chroma persistido en un directorio temporal, embeddings deterministas y un modelo simulado; no necesita `.env`, no modifica el índice del proyecto ni llama a Gemini. Verifica sincronización incremental/idempotente, recuperación con fuente, cita inválida, filtro de inyección, abstención, logs sin texto crudo, pausa/aprobación/rechazo del prompt y guardado aprobado/rechazado. Para ejecutar toda la suite:

```bash
python -m pytest tests -q
```

La corrida real de siete consultas se describe en [Medir latencia y tokens del flujo RAG](#medir-latencia-y-tokens-del-flujo-rag). Esa ejecución llama a Gemini y escribe en el JSONL versionado; las pruebas integradas anteriores son simuladas y no consumen cuota.

**Corrida real reportada (2026-11-30):** siete consultas, todas con estado `respondida`; latencia total promedio de 1.693,25 ms y costo estimado de generación de USD 0,0033133. El costo total del RAG queda sin calcular porque no se informa el uso de embeddings. En la comparación `rm_eval_14_sesion_completa`, `k=3`→`k=6` elevó los tokens de generación de 1.052 a 1.621 y la latencia de 1.387,00 a 1.475,71 ms. La muestra contiene solo dos pares de comparación y no permite inferir una tendencia general. Ver el resumen completo en [evidencia del Gate 2](docs/gates/gate2/evidencia_gate2.md).

### Medir latencia y tokens del flujo RAG

`src/rhythmmentor/observability/registro_rag.py` ofrece una vista previa sin llamadas. Para ejecutar tres casos distintos y repetir un caso con `k=3` y `k=6`:

```bash
python -m src.rhythmmentor.observability.registro_rag --aplicar
python -m src.rhythmmentor.observability.leer_registros_rag
```

Si ya hay un JSONL y solo quieres repetir casos cuyo último registro no tenga tokens, usa:

```bash
python -m src.rhythmmentor.observability.registro_rag --aplicar --solo-sin-tokens
```

El JSONL conserva IDs de caso, la pregunta fija correspondiente del banco de evaluación, estado, fuentes, modelo, latencias, tokens y estimaciones. No guarda preguntas arbitrarias, contexto ni respuestas. Es append-only; el lector resume la última fila por caso y `k`, y presenta por separado el total histórico de filas. La suma de las etapas medidas se registra como `tiempo_total_ms`. `costo_generacion_estimado_usd` aplica las tarifas estándar pagadas del modelo a los tokens de entrada y salida informados por Gemini. El cliente actual no expone el conteo de tokens de embeddings; por eso `costo_embeddings_estimado_usd` y el costo completo `costo_estimado_usd` quedan en `null`. Las tarifas están fechadas en el registro y se contrastaron con la [página oficial de precios de Gemini](https://ai.google.dev/gemini-api/docs/pricing/). El estimado pagado no representa necesariamente el cobro real de una cuenta que use nivel gratuito.

## Gobernanza y decisiones

### Decidir estrategia de personalización (Bloque 30)

Para aplicar la matriz de puntajes y generar `docs/gates/gate2/decision_personalizacion.md` desde la evidencia del proyecto:

```bash
python -m src.rhythmmentor.governance.decision_personalizacion
```

El programa es interactivo, no llama a la API y solicita el número de fallos observado en la muestra de 20 respuestas RAG. La decisión actual y sus límites se documentan en [`docs/gates/gate2/decision_personalizacion.md`](docs/gates/gate2/decision_personalizacion.md).

### Versionar el prompt y aprobar cambios (Fase 6)

Las versiones del prompt real del RAG y sus huellas se conservan en `docs/prompts/versiones.json`; `docs/prompts/activo.json` apunta a la versión que usa el servicio. El texto queda en el registro versionado; los logs operativos y `docs/prompts/decisiones.jsonl` conservan solo metadatos y huellas. La bitácora registra el rechazo de v2 (v1 permaneció activa) y su aprobación posterior. Actualmente v2 está activa.

El rechazo y la aprobación se ejecutaron en procesos separados después de revisar [`el diff v1→v2`](docs/prompts/diff_v1_v2.md). En ambos, el mismo `thread_id` se reutilizó al iniciar y reanudar la decisión. El demo usa `InMemorySaver`, por lo que una pausa pendiente no sobrevive al reinicio del proceso; para aprobaciones que deban esperar entre procesos se necesita un checkpointer persistente.

## Evaluaciones adicionales

### Enviar una solicitud a Gemini

```bash
python -m src.rhythmmentor.integrations.gemini
```

El programa envía una solicitud de prueba a Gemini, mide la latencia, estima el costo con las tarifas configuradas en el código y valida que la respuesta sea JSON.

### Comparar modelos

```bash
python -m src.rhythmmentor.evaluation.comparar_modelos
```

src/rhythmmentor/evaluation/comparar_modelos.py compara latencia, costo estimado y respuestas de los modelos de la constante MODELOS, utilizando las preguntas de PROMPTS. La solicitud incluye una instrucción de sistema de RhythmMentor y usa response_schema=None, así que no fuerza una respuesta JSON estructurada.

Con la configuración actual —dos preguntas, cuatro modelos y cuatro repeticiones— puede enviar hasta 32 solicitudes. La cantidad cambia al modificar esos valores. El informe Markdown, que incluye las respuestas, se guarda en `docs/evaluations/model_comparisons/`.

Antes de interpretar los resultados:

- Verifica que los nombres de los modelos en `MODELOS` estén disponibles para tu cuenta.
- Mantén actualizadas las tarifas de entrada y salida. El cálculo usa valores en USD por token; para convertir precios publicados por millón de tokens, divide cada precio por un millón.
- Ten presente que el programa registra las respuestas, la latencia y el costo; no evalúa automáticamente la calidad musical de las respuestas.
- La ejecución puede estar sujeta a límites o costos de tu cuenta.
- Los resultados obtenidos con distintas instrucciones de sistema o esquemas de respuesta pueden no ser directamente comparables.

### Probar el pipeline de texto

```bash
python -m src.rhythmmentor.evaluation.text_metrics.pipeline_texto
```

El programa envía una pregunta de ejemplo al modelo y compara sus tokens con un texto de referencia, antes y después de normalizar el texto. Actualmente usa un ejemplo sobre Python; no es una evaluación específica de las respuestas de RhythmMentor.

### Calcular métricas de precisión, cobertura y F1

```bash
python -m src.rhythmmentor.evaluation.text_metrics.precision
```

El programa evalúa 20 casos relacionados con RhythmMentor. Para cada consulta, guarda la referencia, la respuesta generada y sus métricas de precisión, cobertura y F1 en `docs/evaluations/text_metrics/resultados_metricas.json`.

Los resultados se guardan después de cada respuesta. Si la ejecución se interrumpe, al volver a ejecutar el comando se omiten los casos que ya tienen resultado y se continúa con los pendientes. Las solicitudes a Gemini pueden generar costos.

Estas métricas comparan palabras y sus frecuencias. No determinan por sí solas si una respuesta es semánticamente correcta ni si una recomendación musical es adecuada.

### Revisar resultados manualmente

```bash
python -m src.rhythmmentor.evaluation.text_metrics.revision_manual
```
El programa selecciona los cinco casos con menor F1 y los cinco con mayor F1. Para cada uno solicita una valoración de corrección factual, completitud y contradicción, además de una nota justificativa.

La revisión se guarda en `docs/evaluations/text_metrics/revision_manual.json`. Deben existir al menos 20 resultados en `docs/evaluations/text_metrics/resultados_metricas.json` antes de iniciar la revisión.

## Ejercicios históricos del curso

### Demo del curso: validar un banco de prompts

```bash
python -m examples.curso.consistencia
```

Este ejercicio histórico recorre un banco genérico de prompts y cuenta cuántas respuestas incluyen las claves esperadas. Los resultados se guardan en `examples/curso/prompts/registro_resultados.json`; cada ejecución sobrescribe ese archivo. La validación comprueba el formato JSON y las claves, no la calidad semántica. No forma parte del servicio de RhythmMentor.

## Estructura del proyecto

```text
api/servicio/              # FastAPI, esquemas, errores y servicios de aplicación
api/                       # Casos HTTP, cliente externo, registro y pruebas 
api/test/test_api.py       # Pruebas de contrato con FastAPI TestClient
src/rhythmmentor/          # Lógica existente de RAG, sesiones y agentes
docs/gates/gate3/          # Diseño, criterios, planificación y evidencia del Gate 3
```
## Mapa de carpetas

- `src/rhythmmentor/agents/`: cadenas, enrutamiento, agentes y herramientas de práctica.
- `src/rhythmmentor/rag/`: servicio RAG, indexación, filtros y evaluadores.
- `src/rhythmmentor/sessions/`: persistencia SQLite de sesiones.
- `src/rhythmmentor/integrations/`: cliente y solicitudes a Gemini.
- `src/rhythmmentor/evaluation/`: comparativas de modelos y métricas textuales.
- `src/rhythmmentor/governance/`, `prompts/` y `observability/`: decisiones, versiones de prompt y registros RAG.
- `docs/`: arquitectura, evidencia de Gates, evaluaciones y operación.
- `examples/curso/`: ejercicios históricos; `archivo_chroma/` contiene demos que dependen de índices locales no distribuidos.
- `tests/`: pruebas agrupadas por área; `api/test/` contiene la suite HTTP de la API. Pytest descubre ambas ubicaciones desde la raíz.

`data/`, `vectorstore_rhythmmentor/` y los logs operativos son locales y están excluidos de Git. El detalle de los ensayos de instalación se conserva en [docs/operations/ensayos_instalacion.md](docs/operations/ensayos_instalacion.md).
