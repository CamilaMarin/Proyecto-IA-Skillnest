# Prompt para Kiro

Implementa el frontend MVP de RhythmMentor siguiendo `.kiro/steering/product.md`, `.kiro/steering/frontend.md`, `.kiro/specs/frontend/requirements.md`, `.kiro/specs/frontend/screens.md`, `.kiro/specs/frontend/design.md` y `.kiro/specs/frontend/tasks.md`. Usa `docs/design/rhythmmentor-mockup.html` como referencia visual, junto con las decisiones y roadmap de la conversación transcrita en estos documentos.

Primero inspecciona el repositorio real y sus instrucciones. La arquitectura planeada es React + TypeScript + Vite; la API disponible es FastAPI con rutas de generación, guardado, feedback, historial y progreso descritas en el contrato. Implementa las pantallas MVP de crear sesión, revisar respuesta/citas RAG, practicar patrón, confirmar guardado, registrar resultado, historial y progreso. El objetivo es la consulta RAG actual; no existe aún endpoint de preguntas sueltas.

Usa SQLite como situación actual del backend; no migres a PostgreSQL en el trabajo frontend. Considera «Pregúntale al mentor» como paso 12 opcional, solo tras el paso 10, incluyendo primero API y pruebas; no simules una ruta inexistente. La partitura es opcional y se recorta antes que funciones MVP.

Usa el checklist. Conserva el preview de generación intacto y no hagas POST de guardado hasta la confirmación explícita. No inventes endpoints ni datos de historial. No sobrescribas archivos de backend ni descartes cambios locales preexistentes. Al terminar, resume pantallas, archivos, decisiones, limitaciones y comandos ejecutados. No afirmes verificaciones no ejecutadas.
