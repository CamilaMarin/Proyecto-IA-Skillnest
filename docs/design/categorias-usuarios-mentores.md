# Diseño futuro: categorías, usuarios y mentores

Este documento registra una propuesta para una etapa posterior al MVP local. No describe funciones ya implementadas ni las agrega al alcance comprometido del Gate 3.

## Objetivos musicales y categorías

La persona mantiene un campo de texto libre para describir qué quiere practicar. El sistema puede sugerir una categoría, pero debería pedir confirmación antes de usarla para adaptar sesiones. La categoría representa una habilidad musical y no la redacción concreta de la solicitud.

Como punto de partida, se puede evaluar una taxonomía pequeña de **5–8 categorías**, validada contra el corpus y ejemplos reales. Posibles candidatas para batería:

- Pulso y estabilidad.
- Subdivisiones y hi-hat.
- Patrones de bombo.
- Caja y backbeat.
- Coordinación entre bombo, caja y hi-hat.
- Técnica de manos y rudimentos.
- Fills y transiciones.

El número no es una decisión cerrada. Cada categoría debe tener una definición, ejemplos positivos y límites frente a categorías cercanas. Se crea una categoría solo cuando hay objetivos recurrentes que representan una habilidad distinta y una persona responsable revisa la propuesta.

```mermaid
flowchart TD
    A[La persona escribe un objetivo libre] --> B[El sistema sugiere una categoría]
    B --> C{¿La sugerencia es suficientemente clara?}
    C -- Sí --> D[La persona confirma o cambia la categoría]
    D --> E[Guardar objetivo y categoría confirmada]
    C -- No --> F[Guardar como sin clasificar]
    F --> G[No transferir adaptación desde categorías distintas]
    F --> H{¿El objetivo aparece de forma recurrente<br/>y describe otra habilidad?}
    H -- Sí --> I[Administración revisa si crea categoría<br/>y reasigna ejemplos aprobados]
    H -- No --> J[Mantenerlo sin clasificar]
```

### Regla de adaptación futura

La taxonomía no debe hacer que todas las personas que practican una categoría compartan el mismo progreso. La adaptación se calcula por usuario y luego por categoría: el objetivo es encontrar autoevaluaciones recientes de **esa persona** para **esa habilidad**. Si no hay categoría confirmada, el fallback inicial sería comparar solo objetivos equivalentes mediante normalización de texto; no usar una categoría genérica «Otros» como puente entre objetivos diferentes.

```mermaid
flowchart TD
    A[Nueva solicitud de práctica] --> B[Identificar usuario autenticado]
    B --> C{¿Hay categoría confirmada?}
    C -- Sí --> D[Leer solo el progreso de ese usuario]
    D --> E[Filtrar por la misma categoría]
    E --> J{¿Hay autoevaluación con dificultad 4 o 5<br/>y tempo inicial registrado?}
    J -- Sí --> F[Aplicar regla de tempo a coincidencias elegibles]
    J -- No --> I[No aplicar límite por progreso]
    C -- No --> G[Buscar solo objetivos textualmente equivalentes]
    G --> H{¿Hay una autoevaluación elegible?}
    H -- Sí --> F
    H -- No --> I[No aplicar límite por progreso]
```

## Usuarios, roles y aportes de mentores

La plataforma necesitaría autenticación y permisos diferenciados. El progreso de práctica pertenece a la cuenta que lo generó. Una persona mentora puede proponer ejercicios, pero su publicación y entrada al corpus requieren revisión.

| Rol futuro | Permisos propuestos |
| --- | --- |
| Persona usuaria | Crear sesiones, consultar su propio historial y registrar autoevaluaciones propias; consultar ejercicios publicados. |
| Mentor/a | Crear y editar sus borradores de ejercicios, enviarlos a revisión y consultar el estado de sus aportes. |
| Administrador/a | Gestionar categorías, revisar aportes, aprobar/publicar, solicitar cambios o retirar contenido. |

```mermaid
flowchart LR
    Mentor[Persona mentora] --> Borrador[Borrador de ejercicio<br/>autoría, licencia, nivel y categoría]
    Borrador --> Revision[Validación y revisión administrativa]
    Revision -->|Solicitar cambios| Mentor
    Revision -->|Rechazar| Archivo[No publicado]
    Revision -->|Aprobar| Publicado[Ejercicio publicado y versionado]
    Publicado --> Corpus[Corpus/RAG curado]
    Admin[Administración] --> Categorias[Gestionar taxonomía]
    Categorias --> Revision
    Usuario[Persona usuaria] --> App[Practicar y registrar feedback propio]
    App --> Progreso[(Progreso privado por cuenta)]
    Progreso --> App
```

Antes de implementar estos flujos hay que decidir el mecanismo de autenticación, recuperación de cuentas, permisos administrativos, moderación y reporte de contenido, condiciones de licencia y retención/eliminación de datos. Los aportes son contenido no confiable: no deberían entrar directamente al corpus ni a las instrucciones del modelo sin revisión y tratamiento seguro.

## Orden sugerido

1. Definir modelo de cuenta, roles y aislamiento por usuario; revisar PostgreSQL y el destino de despliegue para el escenario multiusuario.
2. Diseñar y validar categorías con el corpus y ejemplos de objetivos; mantener objetivos nuevos sin clasificar hasta que se revisen.
3. Implementar adaptación acotada al usuario y a la categoría confirmada, con fallback explícito.
4. Añadir borradores de mentores, moderación, publicación versionada y contenido aprobado para el RAG.
