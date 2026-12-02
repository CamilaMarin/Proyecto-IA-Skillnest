# Calendario vigente de Gate 3: inicio 30 de noviembre

**Horizonte:** lunes 30 de noviembre a lunes 14 de diciembre de 2026, ambos inclusive (**15 días calendario**).
**Organización:** cinco periodos consecutivos de tres días. Se cuentan fines de semana y el feriado nacional del martes 8 de diciembre.
**Gate 3:** demo y defensa el viernes 18 de diciembre. Los días 15–17 quedan para contingencia y ensayo, sin sumar funcionalidades.

## Cálculo de carga

Se conserva como base la estimación ya usada: **55,5 h** de trabajo visible (estimación central interna: **54,8 h**, rango de **24,6–101,4 h**) y **4 h de contingencia aparte**.

- Trabajo promedio por periodo: **55,5 h ÷ 5 = 11,1 h** (11 h 6 min por cada tres días); la carga concreta varía entre 10 y 12 h.
- Promedio de trabajo diario: **55,5 h ÷ 15 = 3 h 42 min**.
- Reserva proporcional: **4 h ÷ 5 = 48 min por periodo**.
- Promedio diario contando la reserva: **59,5 h ÷ 15 = 3 h 58 min**.

Estas horas proceden del estimador completo y comprenden tareas ya realizadas y extras fuera del MVP; sirven de referencia de carga, no representan el esfuerzo neto pendiente. Las horas de clase no están incluidas.

## Hitos por periodos de tres días

| Hito | Fechas | Trabajo asignado en el periodo | Entrega verificable | Horas |
| --- | --- | --- | --- | ---: |
| H1 | 30 nov.–2 dic. | API y contrato (6 h); inicio de RAG (2 h); esquema de feedback (1 h); esqueleto de frontend con datos simulados (1 h). | Contrato y modelos API; generación inicial validada; servicios y frontend pueden trabajar contra interfaces acordadas. | 10 h |
| H2 | 3–5 dic. | Terminar RAG (6 h); persistencia/consulta de feedback (3 h); formulario y vista de resultados (2 h). | Generación RAG entrega fuentes; feedback queda guardado; frontend muestra una respuesta simulada o real. | 11 h |
| H3 | 6–8 dic. | Adaptación y aprobación explícita (6 h); cuadrícula y reproducción local (3 h); base de Compose (2 h). | Progreso considera hasta tres registros; patrón se reproduce desde datos estructurados; Compose queda preparado. | 11 h |
| H4 | 9–11 dic. | Conectar frontend/API (4 h); completar Compose, entorno y persistencia (6 h); preparar matriz de pruebas (2 h). | Dos servicios conectados, persistencia verificada y casos de prueba listos. | 12 h |
| H5 | 12–14 dic. | Interfaz/integración final (2 h); pruebas end-to-end, correcciones, README, evidencia y ensayo (9,5 h). | Recorrido completo con datos simulados, documentación y evidencia de Gate 3. | 11,5 h |
| **Total** | **15 días** | **Cinco periodos de tres días** |  | **55,5 h** |

La carga de cada periodo suma **10 + 11 + 11 + 12 + 11,5 = 55,5 h**. Las cuatro horas de contingencia quedan fuera de los hitos.

## Vista tipo carta Gantt

Las barras muestran el tiempo de calendario de cada línea de trabajo; algunas se solapan. Las estimaciones de horas por línea son API: 6 h, RAG: 8 h, progreso: 10 h, frontend: 12 h, Docker: 8 h y QA/entrega: 11,5 h.

```mermaid
gantt
    title Gate 3 · líneas de trabajo paralelas
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    API y contratos (6 h): api, 2026-11-30, 3d
    Integración RAG (8 h): rag, 2026-11-30, 6d
    Progreso y guardado (10 h): progreso, 2026-12-01, 8d
    Frontend con mocks e integración (12 h): frontend, 2026-12-01, 14d
    Docker Compose y persistencia (8 h): docker, 2026-12-06, 6d
    Pruebas, documentación y entrega (11.5 h): qa, 2026-12-09, 6d
```

El calendario cuenta sábados, domingos y el feriado del 8 de diciembre como parte de los periodos; la dedicación diaria se distribuye dentro de cada bloque. El 15–17 de diciembre es reserva final y el 18 es la defensa.
