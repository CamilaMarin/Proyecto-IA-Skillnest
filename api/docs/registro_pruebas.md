# Registro de pruebas de la API

- Fecha: 2026-12-01
- Servicio probado: http://localhost:8080 (cliente HTTP: httpx2)
- Resultado: 17 de 17 casos cumplidos

| Caso | Descripción | Petición | Esperado | Obtenido | Resultado |
|---|---|---|---:|---:|---|
| V-01 | CA-09: estado disponible | GET /api/v1/health | 200 | 200 | PASA |
| V-02 | CA-01: genera sesión estructurada con RAG y progreso | POST /api/v1/sessions/generate {"nivel": "principiante", "objetivo": "coordinar bombo y caja", "duracion_total_minutos... | 200 | 200 | PASA |
| V-03 | CA-10: guarda una sesión confirmada | POST /api/v1/sessions {"nivel": "principiante", "objetivo": "coordinar bombo y caja", "duracion_total_minutos... | 201 | 201 | PASA |
| V-04 | CA-09: lista sesiones recientes | GET /api/v1/sessions?limit=5 | 200 | 200 | PASA |
| V-05 | CA-07: registra feedback en una sesión existente | POST /api/v1/sessions/{session_id}/feedback {"completada": true, "dificultad_percibida": 3, "comentario": "Caso de prueba."} | 201 | 201 | PASA |
| V-06 | CA-09: devuelve la lista de progreso con el esquema esperado | GET /api/v1/progress?limit=3 | 200 | 200 | PASA |
| V-07 | CA-04: solicitud fuera del corpus devuelve abstención y fuentes vacías | POST /api/v1/sessions/generate {"nivel": "principiante", "objetivo": "cotización bursátil y precio de acciones", "dura... | 200 | 200 | PASA |
| I-01 | CA-16: faltan campos requeridos para generar | POST /api/v1/sessions/generate {} | 422 | 422 | PASA |
| I-02 | CA-16: duración total no positiva | POST /api/v1/sessions/generate {"nivel": "principiante", "objetivo": "coordinación", "duracion_total_minutos": 0} | 422 | 422 | PASA |
| I-03 | CA-16: BPM fuera de rango permitido | POST /api/v1/sessions/generate {"nivel": "principiante", "objetivo": "coordinación", "duracion_total_minutos": 8, "tem... | 422 | 422 | PASA |
| I-04 | CA-16: un paso rítmico debe estar entre 0 y 15 | POST /api/v1/sessions {"nivel": "principiante", "objetivo": "coordinar bombo y caja", "duracion_total_minutos... | 422 | 422 | PASA |
| I-05 | CA-11: rechaza el guardado sin confirmación explícita | POST /api/v1/sessions {"nivel": "principiante", "objetivo": "coordinar bombo y caja", "duracion_total_minutos... | 400 | 400 | PASA |
| I-06 | CA-16: feedback con dificultad fuera de 1 a 5 | POST /api/v1/sessions/no-existe/feedback {"completada": true, "dificultad_percibida": 6} | 422 | 422 | PASA |
| I-07 | CA-07: la sesión indicada para feedback no existe | POST /api/v1/sessions/no-existe/feedback {"completada": true, "dificultad_percibida": 3} | 404 | 404 | PASA |
| I-08 | CA-16: método no permitido para generación | GET /api/v1/sessions/generate | 405 | 405 | PASA |
| I-09 | CA-16: ruta inexistente | GET /api/v1/ruta-inexistente | 404 | 404 | PASA |
| I-10 | CA-16: cuerpo JSON mal formado | POST /api/v1/sessions/generate {"nivel": | 422 | 422 | PASA |
