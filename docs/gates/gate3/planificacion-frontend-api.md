# Plan de frontend y API para RhythmMentor

**Horizonte:** construcción del 30 de noviembre al 14 de diciembre de 2026, en cinco periodos de tres días; del 15 al 17 queda contingencia y ensayo. Gate 3, demo y defensa se reservan para el 18 de diciembre.
**Meta:** entregar un flujo de extremo a extremo que genere una práctica con RAG, la muestre visualmente, permita registrar progreso y se ejecute mediante FastAPI dentro de Docker.

**Diagrama de arquitectura actual del demo local:** [diagrama_arquitectura_mvp_v2.svg](diagrama_arquitectura_mvp_v2.svg). Los flujos de interacción del frontend están en [flujo-frontend.md](flujo-frontend.md); la propuesta visual inicial se conserva como registro histórico en [diagrama_ficha_funcional.svg](diagrama_ficha_funcional.svg).

## Decisión tecnológica

| Capa | Propuesta | Uso en este proyecto |
| --- | --- | --- |
| Frontend | React + TypeScript + Vite | Pantalla de práctica interactiva; Vite compila archivos estáticos para la entrega. React ayuda a separar controles, patrón y ejercicios en componentes reutilizables. |
| Estilos | CSS propio, adaptable a móvil y escritorio | Mantener el alcance pequeño y controlar la cuadrícula rítmica sin sumar otra dependencia de UI. |
| Comunicación | `fetch` y JSON | Un módulo `api.ts` reúne las llamadas a FastAPI y el manejo de respuestas/errores. En desarrollo, Vite puede enviar `/api` al backend. |
| Audio de práctica | Web Audio API | Reproducir un pulso/click local y mover el cursor por los pasos según BPM; no se envían llamadas al servidor por cada nota. |
| Notación futura | VexFlow | Considerarlo después del Gate 3 para dibujar partitura convencional. No es requisito de la primera demo. |
| API | FastAPI + modelos Pydantic | Validar solicitudes y respuestas, exponer OpenAPI y llamar a los componentes de sesión y RAG que ya existen. |
| Datos | SQLite y Chroma locales | SQLite es un archivo usado por la API, no un contenedor de base de datos; Compose persiste `/app/data/sesiones.db` en el volumen `sesiones`. Chroma conserva el material educativo en su propio volumen. Gemini se conserva como proveedor del modelo y embeddings. |
| Entrega | Docker Compose | Ejecutar dos servicios coordinados: frontend web y API FastAPI. El frontend envía `/api` a la API; datos persistentes en volúmenes e API key inyectada por entorno. |

Vite es una herramienta de desarrollo y compilación que genera assets estáticos; React documenta su uso con herramientas de build como Vite. FastAPI permite definir modelos de request/response y genera documentación OpenAPI. Si frontend y API se ejecutan en orígenes distintos durante el desarrollo, configurar el proxy de Vite o permitir explícitamente el origen local con CORS. [Guía oficial de Vite](https://vite.dev/guide/), [React: crear una app desde cero](https://react.dev/learn/build-a-react-app-from-scratch), [modelos de respuesta de FastAPI](https://fastapi.tiangolo.com/tutorial/response-model/), [CORS en FastAPI](https://fastapi.tiangolo.com/tutorial/cors/).

### Decisión para no exceder el plazo

La primera versión visual usa una cuadrícula de 16 pasos con filas para hi-hat, caja y bombo. La API devuelve datos rítmicos estructurados; React dibuja el patrón y Web Audio genera un click local. La vista de partitura tradicional, un editor de patrones y la conexión MIDI quedan fuera del MVP del curso.

## Pantallas del frontend

1. **Crear práctica:** objetivo, nivel, duración total y BPM inicial; botón para generar.
2. **Revisar práctica:** ejercicios, minutos, instrucciones, objetivo musical, fuentes recuperadas por RAG y patrón visual de batería.
3. **Practicar:** reproducir/pausar, bajar o subir BPM y ver el paso activo. El control de tempo afecta la reproducción local.
4. **Guardar:** mostrar el plan generado y pedir confirmación explícita antes de solicitar persistencia.
5. **Registrar resultado:** al terminar, marcar si completó la sesión, puntuar dificultad de 1 a 5 y opcionalmente escribir una observación.
6. **Progreso reciente:** presentar hasta las tres autoevaluaciones más recientes que se usarán como contexto para una siguiente propuesta.

Para el MVP se asume un perfil local único, sin cuentas ni operación multiusuario.

## Contrato inicial de la API

Usar el prefijo `/api/v1`. Los modelos Pydantic definen y validan los JSON; las rutas delegan en servicios existentes y evitan contener la lógica de Gemini, RAG o SQLite directamente.

| Método y ruta | Uso | Comportamiento y respuesta |
| --- | --- | --- |
| `GET /api/v1/health` | Verificar que la API responde y configurar el chequeo del contenedor. | `200` con estado de servicio. No debe exponer secretos ni datos de usuario. |
| `POST /api/v1/sessions/generate` | Generar una vista previa sin guardar. | Recibe nivel, objetivo, duración total y BPM opcional. Usa RAG y hasta tres autoevaluaciones recientes. Devuelve ejercicios, patrón estructurado, fuentes y cuántos registros de progreso se consideraron. |
| `POST /api/v1/sessions` | Guardar el plan que la persona confirmó en el frontend. | Recibe los datos validados de la vista previa y `confirmacion_usuario: true`; guarda en SQLite y devuelve el ID. Si falta confirmación, rechaza sin escribir. La confirmación no vence por tiempo; si la persona rechaza, el frontend no envía la petición. |
| `GET /api/v1/sessions?limit=20` | Mostrar historial de planes guardados. | Devuelve sesiones recientes, ordenadas por fecha; limitar el máximo permitido. |
| `POST /api/v1/sessions/{session_id}/feedback` | Registrar el resultado posterior a la práctica. | Recibe `completada` (booleano), `dificultad_percibida` (entero de 1 a 5) y `comentario` opcional. Devuelve el registro guardado. |
| `GET /api/v1/progress?limit=3` | Mostrar el progreso reciente. | Devuelve hasta tres sesiones con autoevaluación; la generación también consulta internamente esos registros. |

### Ejemplo de solicitud para generar una sesión

```json
{
  "nivel": "principiante",
  "objetivo": "coordinar bombo y caja",
  "duracion_total_minutos": 10,
  "tempo_inicial_bpm": 60
}
```

### Forma sugerida del patrón visual en la respuesta

```json
{
  "ejercicios": [
    {
      "nombre": "Pulso y hi-hat",
      "duracion_minutos": 4,
      "patron": {
        "compas": "4/4",
        "subdivisiones_por_compas": 16,
        "bpm": 60,
        "pistas": [
          { "instrumento": "hi_hat", "pasos": [0, 2, 4, 6, 8, 10, 12, 14] },
          { "instrumento": "snare", "pasos": [4, 12] },
          { "instrumento": "kick", "pasos": [0, 8] }
        ]
      }
    }
  ]
}
```

Cada ejercicio puede incluir su propio `patron`; es opcional cuando el ejercicio no usa un patrón rítmico, y puede enviarse como `null` o omitirse. Cuando existe, los índices van de 0 a 15, `compas` indica el compás y `bpm` el tempo de reproducción. El frontend no interpreta texto libre para inferir golpes: pinta las posiciones de `pasos` y reproduce los eventos localmente.

### Validaciones y errores

- Entrada inválida (duración no positiva, BPM inválido, dificultad fuera de 1–5): `422` con detalle legible.
- Sesión inexistente al registrar feedback: `404`.
- Confirmación ausente al guardar: rechazo sin escritura.
- Fallo recuperable de Gemini o Chroma: respuesta controlada (`503` o `502`) sin traceback ni secretos.
- Error no esperado: `500` con mensaje genérico y detalle en el log del servidor.
- Registrar latencia/costo en el backend por solicitud completa; nunca confiar en valores de costo enviados por el navegador.

## Cambios de backend que habilitan el flujo

- Añadir una tabla SQLite para feedback asociada a `session_id`, con fecha, completada, dificultad y comentario opcional. Mantener los planes existentes y probar lecturas antiguas.
- Añadir consulta ordenada de las tres autoevaluaciones más recientes para alimentar el prompt de generación.
- Reutilizar el indexador/recuperador Chroma existente desde un servicio de aplicación y devolver fuente/cita al frontend.
- Añadir una representación estructurada del patrón en la salida de sesión; validar que los índices estén entre 0 y 15.
- Crear los modelos Pydantic de petición/respuesta y las rutas en `api/`, reutilizando la lógica de `src/rhythmmentor/`.
- Mover la aprobación del guardado desde la confirmación interactiva de terminal al flujo de usuario: vista previa, confirmación en pantalla y petición de guardado. La confirmación no vence por tiempo. No llamar desde HTTP a una función que bloquea esperando teclado en terminal.
- Ejecutar frontend y API como servicios separados en Docker Compose. Configurar el servidor del frontend para enviar `/api` a FastAPI y mantener un origen único en la demo; documentar el proxy y sus puertos.

## Calendario propuesto y carta Gantt

El plan de trabajo está dividido en cinco bloques de tres días, desde el 30 de noviembre hasta el 14 de diciembre. Incluye fines de semana y el feriado del 8 de diciembre; el reparto de tareas, horas y la carta Gantt con líneas paralelas están en el [calendario vigente de Gate 3](calendario-estimacion-incluye-fines-de-semana.md). El 15–17 de diciembre queda para contingencias y ensayo, sin añadir funcionalidades.

La composición final usa dos servicios Docker Compose: frontend y API. La partitura tradicional, edición de patrones, MIDI, cuentas y despliegue público siguen fuera del alcance.

**Regla de recorte:** si se atrasa el calendario, mantener API, RAG, patrón estructurado, feedback básico y Docker; reducir primero navegación, historial visual extendido y variaciones de notación. No implementar VexFlow, MIDI, cuentas ni edición de partituras dentro de estas tres semanas.

## Criterios de finalización sugeridos

- Desde el navegador se genera una sesión con fuentes RAG y se muestra un patrón correcto de 16 pasos.
- Tempo y playhead actualizan la reproducción local sin solicitudes repetitivas a la API.
- Ningún plan se guarda hasta que la persona confirma; una solicitud sin confirmación no escribe en SQLite.
- El feedback queda ligado a la sesión y se utiliza en la siguiente generación junto a no más de tres registros recientes.
- Entrada inválida produce `4xx`; la API y frontend corren desde Docker con credenciales por entorno.
- Una prueba end-to-end de datos simulados queda documentada en el README.
