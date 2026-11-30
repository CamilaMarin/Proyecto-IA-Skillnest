# Calendario alternativo: incluye fines de semana y feriado

Este calendario distribuye las mismas tareas seleccionadas en todos los días entre el **26 de noviembre y el 17 de diciembre de 2026**, incluidos sábados, domingos y el feriado del 8 de diciembre. El **18 de diciembre** queda reservado para Gate 3, demo y defensa.

## Carga estimada

- Estimación central del sitio: **54,8 h** (rango de **24,6 a 101,4 h**).
- La suma de las horas visibles por tarea es aproximadamente **55,5 h** por redondeo.
- En 22 días calendario, el promedio es de aproximadamente **2 h 30 min diarios** según el total central; con las horas visibles, queda en **2 h 31 min diarios**.
- Si se reparten también **4 h de contingencia**, la dedicación media recomendada es de aproximadamente **2 h 42 min diarios**.

## Distribución diaria

Se fraccionan algunas tareas para repartir el trabajo de manera continua; las cifras indican horas de dedicación ese día.

| Fecha | Trabajo del día | Horas |
| --- | --- | ---: |
| **Jue. 26 nov.** | Configurar API key y primera llamada; prompt de sistema y plantillas. | **2,2 h** |
| **Vie. 27 nov.** | Salida estructurada; streaming de respuestas. | **2,7 h** |
| **Sáb. 28 nov.** | Cambiar entre proveedores o modelos. | **2,2 h** |
| **Dom. 29 nov.** | Cadena LCEL básica; inicio de carga y fragmentación de documentos. | **2,5 h** |
| **Lun. 30 nov.** | Terminar carga y fragmentación; inicio de embeddings y base vectorial. | **2,5 h** |
| **Mar. 1 dic.** | Terminar embeddings; inicio de retriever y cadena RAG. | **2,5 h** |
| **Mié. 2 dic.** | Terminar RAG; memoria conversacional; inicio de herramientas personalizadas. | **2,5 h** |
| **Jue. 3 dic.** | Terminar herramientas personalizadas; inicio de agente con herramientas. | **2,5 h** |
| **Vie. 4 dic.** | Terminar agente con herramientas; aristas condicionales/enrutamiento. | **2,5 h** |
| **Sáb. 5 dic.** | Terminar enrutamiento; inicio de grafo LangGraph básico. | **2,5 h** |
| **Dom. 6 dic.** | Terminar grafo LangGraph; inicio de persistencia/checkpointing. | **2,5 h** |
| **Lun. 7 dic.** | Terminar checkpointing; inicio de humano en el ciclo. | **2,5 h** |
| **Mar. 8 dic. (feriado)** | Terminar humano en el ciclo; inicio de multiagente con supervisor. | **2,5 h** |
| **Mié. 9 dic.** | Terminar multiagente; inicio de endpoint FastAPI. | **2,5 h** |
| **Jue. 10 dic.** | Terminar endpoint; inicio de streaming con FastAPI. | **2,5 h** |
| **Vie. 11 dic.** | Terminar streaming; endpoints asíncronos/errores HTTP; autenticación básica. | **2,5 h** |
| **Sáb. 12 dic.** | Pruebas de API; Dockerfile; inicio de Docker Compose. | **2,5 h** |
| **Dom. 13 dic.** | Terminar Docker Compose; optimizar imagen; inicio de despliegue. | **2,5 h** |
| **Lun. 14 dic.** | Terminar despliegue; manejo de errores y reintentos. | **2,5 h** |
| **Mar. 15 dic.** | Pruebas y casos de evaluación; inicio de trazas con LangSmith. | **2,5 h** |
| **Mié. 16 dic.** | Terminar trazas; interfaz simple. | **2,5 h** |
| **Jue. 17 dic.** | Terminar interfaz simple; README y documentación. | **3,0 h** |
| **Vie. 18 dic.** | Gate 3: demo y defensa técnica. | **Fuera de la estimación** |

## Comparación con el calendario de días hábiles

| Opción | Días con trabajo | Promedio central | Con 4 h de contingencia |
| --- | ---: | ---: | ---: |
| Solo días hábiles, excluyendo el feriado | 15 | 3 h 39 min/día | 3 h 55 min/día |
| Incluye fines de semana y feriado | 22 | 2 h 30 min/día | 2 h 42 min/día |

Este segundo ritmo requiere trabajar todos los días del periodo, incluidos sábados, domingos y el feriado. No descuenta tareas ya realizadas ni tareas fuera del MVP. Las horas de clase no están incluidas.
