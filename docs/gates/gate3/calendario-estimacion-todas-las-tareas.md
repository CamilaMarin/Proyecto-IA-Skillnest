# Calendario de estimación: todas las tareas marcadas

**Base:** Estimador de horas para proyectos individuales de IA, con perfil Mid y todas las tareas seleccionadas.
**Horizonte:** jueves 26 de noviembre a jueves 17 de diciembre de 2026.
**Criterio de calendario:** días hábiles del curso; no se asignan tareas el fin de semana ni el martes 8 de diciembre, que figura como feriado en el calendario. El viernes 18 se reserva para Gate 3, demo y defensa.

## Resumen de carga

- Estimación central que muestra el estimador: **54,8 h**; rango: **24,6–101,4 h**.
- Promedio del total central sobre 15 días de trabajo: **3 h 39 min por día**.
- Reserva no asignada para imprevistos, según la pauta del curso: **4 h**.
- Dedicación media para cubrir el total central y mantener esa reserva: **3 h 55 min por día**.
- Las horas visibles por tarea suman aproximadamente **55,5 h** por redondeo, 0,7 h más que el total interno. La agenda diaria usa las horas visibles de cada tarea; con ellas, la carga promedio queda en **3 h 42 min por día**, o **3 h 58 min** al repartir también las cuatro horas de reserva.

La categoría **Pruebas y entrega (8,9 h)** ya está incluida en las 54,8 h. Las cuatro horas de contingencia van aparte y no se asignan a trabajo conocido.

## Distribución diaria

| Fecha | Tareas seleccionadas | Horas estimadas |
| --- | --- | ---: |
| **Jue. 26 nov.** | Configurar API key y primera llamada (1,1); prompt de sistema y plantillas (1,1); salida estructurada (1,6). | **3,8 h** |
| **Vie. 27 nov.** | Streaming de respuestas (1,1); cambiar entre proveedores o modelos (2,2). | **3,3 h** |
| **Lun. 30 nov.** | Cadena LCEL básica (1,1); carga y fragmentación de documentos (2,2). | **3,3 h** |
| **Mar. 1 dic.** | Embeddings y base vectorial (2,2); retriever y cadena RAG (2,2). | **4,4 h** |
| **Mié. 2 dic.** | Memoria conversacional (1,7); herramientas personalizadas (2 o 3) (2,2). | **3,9 h** |
| **Jue. 3 dic.** | Agente con herramientas (2,2); aristas condicionales o enrutamiento (1,6). | **3,8 h** |
| **Vie. 4 dic.** | Grafo LangGraph básico (3,3). | **3,3 h** |
| **Lun. 7 dic.** | Persistencia/checkpointing (1,7); humano en el ciclo (2,2). | **3,9 h** |
| **Mié. 9 dic.** | Multiagente con supervisor (4,3). | **4,3 h** |
| **Jue. 10 dic.** | Endpoint FastAPI para el agente (1,6); streaming con FastAPI (1,6); endpoints asíncronos y errores HTTP (1,1). | **4,3 h** |
| **Vie. 11 dic.** | Autenticación básica de API (1,1); pruebas de API (1,1); Dockerfile (1,1); Docker Compose (1,6). | **4,9 h** |
| **Lun. 14 dic.** | Optimizar imagen (1,1); desplegar contenedor (2,2); manejo de errores y reintentos (1,1). | **4,4 h** |
| **Mar. 15 dic.** | Pruebas y casos de evaluación (2,2); trazas con LangSmith (1,1). | **3,3 h** |
| **Mié. 16 dic.** | Interfaz simple (3,5). | **3,5 h** |
| **Jue. 17 dic.** | README y documentación (1,1). | **1,1 h** |
| **Vie. 18 dic.** | Gate 3: demo y defensa técnica. | **Fuera de la estimación de construcción** |

**Nota:** la suma diaria de horas visibles es 55,5 h. La diferencia con las 54,8 h del total del estimador proviene del redondeo de los tiempos individuales; no se agregó ninguna tarea ajena a la lista seleccionada.

## Escenarios por día

Sobre los mismos 15 días hábiles, las cargas medias serían:

| Escenario | Horas del estimador | Promedio diario | Promedio diario con 4 h de reserva |
| --- | ---: | ---: | ---: |
| Optimista | 24,6 h | 1 h 38 min | 1 h 54 min |
| Medio | 54,8 h | 3 h 39 min | 3 h 55 min |
| Pesimista | 101,4 h | 6 h 46 min | 7 h 02 min |

## Cómo interpretar este calendario

- Es una estimación de **todas las tareas marcadas**, no solo de las que faltan en el repositorio. Varias tareas ya tienen código o pruebas; si este calendario se usa para calcular trabajo restante, hay que identificar y descontar solo las que estén demostrablemente terminadas.
- También incluye streaming, selección de proveedores, LangGraph, multiagente, autenticación, despliegue y LangSmith. Mantenerlas marcadas sirve para estimar ese alcance completo, aunque excedan el MVP acotado en la ficha.
- La pauta de cuatro horas para imprevistos se conserva aparte. Si un hito consume esa reserva, se debe registrar el riesgo y revisar el plan; no se debe ocultar el exceso moviendo tareas a la reserva.
- Los bloques diarios son horas de trabajo del proyecto y no incluyen las horas de clase.
