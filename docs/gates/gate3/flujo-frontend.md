# Casos de uso y flujo actual del frontend

Este documento describe el frontend que existe en el demo local. No incluye el chat independiente, la subida gradual de tempo ni la partitura practicable: siguen siendo opciones futuras.

## Casos de uso

```mermaid
flowchart LR
    persona([Persona usuaria])
    subgraph frontend[Frontend React en el navegador]
        crear[Crear una propuesta]
        revisar[Revisar ejercicios, notas y fuentes]
        escuchar[Reproducir patrón y ajustar BPM local]
        confirmar[Confirmar guardado]
        historial[Consultar historial reciente]
        repetir[Repetir una sesión guardada]
        evaluar[Registrar resultado de práctica]
        progreso[Consultar progreso y regla de adaptación]
    end
    subgraph api[API FastAPI]
        generar[POST /api/v1/sessions/generate]
        guardar[POST /api/v1/sessions]
        listar[GET /api/v1/sessions?limit=20]
        feedback[POST /api/v1/sessions/#123;id#125;/feedback]
        consultar[GET /api/v1/progress?limit=3]
    end
    local[Web Audio local]
    datos[(SQLite)]
    persona --> crear --> generar --> revisar
    revisar --> escuchar --> local
    revisar --> confirmar --> guardar --> datos
    persona --> historial --> listar --> datos
    listar --> repetir --> escuchar
    persona --> evaluar --> feedback --> datos
    persona --> progreso --> consultar --> datos
```

**Límite del historial:** el frontend solicita 20 sesiones recientes. Para repetir una, obtiene ese listado y busca el ID en el navegador; la API no tiene una ruta `GET /sessions/{id}`. Por eso, las sesiones fuera de esas 20 no se pueden abrir desde la pantalla de repetición hasta que se implemente paginación o carga progresiva.

## Generar, revisar y guardar

```mermaid
sequenceDiagram
    actor Persona
    participant UI as Frontend React
    participant Nginx
    participant API as FastAPI
    participant SQLite
    participant RAG as Servicio RAG + Chroma
    participant Gemini

    Persona->>UI: Envía nivel, objetivo, duración y BPM
    UI->>Nginx: POST /api/v1/sessions/generate
    Nginx->>API: Proxy /api/*
    API->>API: Valida y filtra el objetivo
    API->>SQLite: Lee hasta 3 autoevaluaciones recientes globales
    API->>RAG: Consulta material para el objetivo
    RAG->>Gemini: Embeddings y respuesta con citas
    Gemini-->>RAG: Contexto recuperado o abstención
    RAG-->>API: Respuesta, fuentes y estado
    API->>Gemini: Solicita sesión estructurada
    Gemini-->>API: Ejercicios, tempos y patrones
    API->>API: Aplica límite si coincide objetivo, dificultad 4/5 y BPM registrado
    API-->>UI: Vista previa + fuentes + metadatos de adaptación
    Note over UI,SQLite: Generar no guarda la sesión
    Persona->>UI: Revisa y confirma explícitamente
    UI->>Nginx: POST /api/v1/sessions con confirmacion_usuario=true
    Nginx->>API: Proxy /api/*
    API->>SQLite: Guarda la sesión confirmada
    SQLite-->>API: Sesión guardada
    API-->>UI: 201 + sesión
```

## Historial, repetición y resultado

```mermaid
sequenceDiagram
    actor Persona
    participant UI as Frontend React
    participant Nginx
    participant API as FastAPI
    participant SQLite
    participant Audio as Web Audio local

    Persona->>UI: Abre Mis sesiones
    UI->>Nginx: GET /api/v1/sessions?limit=20
    Nginx->>API: Proxy /api/*
    API->>SQLite: Lee sesiones recientes
    SQLite-->>API: Lista ordenada de más reciente a más antigua
    API-->>UI: Hasta 20 sesiones
    Persona->>UI: Elige Practicar de nuevo
    Note over UI: La vista encuentra la sesión dentro del listado no hace GET por ID
    Persona->>Audio: Inicia reproducción
    Audio-->>Persona: Patrón y cursor reproducidos en el navegador
    Persona->>UI: Envía completitud, dificultad y comentario opcional
    UI->>Nginx: POST /api/v1/sessions/{id}/feedback
    Nginx->>API: Proxy /api/*
    API->>SQLite: Persiste autoevaluación
    SQLite-->>API: Feedback registrado
    API-->>UI: 201 + resultado
    Persona->>UI: Abre Progreso
    UI->>Nginx: GET /api/v1/progress?limit=3
    Nginx->>API: Proxy /api/*
    API->>SQLite: Lee hasta 3 registros recientes globales
    SQLite-->>API: Registros de progreso
    API-->>UI: Registros para mostrar
```

## Decisiones de lectura

- La vista previa no se persiste hasta recibir confirmación explícita.
- El control de BPM del reproductor y el audio son locales; no actualizan la sesión guardada.
- La API considera hasta tres autoevaluaciones globales. El límite de tempo solo se activa si una coincide con el objetivo y tiene dificultad 4 o 5 y tempo registrado.
- El frontend y la API comparten origen en Docker Compose porque Nginx sirve los assets y proxifica `/api`.
- No hay autenticación ni aislamiento de datos por persona en este demo.
