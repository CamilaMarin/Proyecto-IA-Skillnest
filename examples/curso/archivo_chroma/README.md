# Demos históricas de Chroma

Estos dos scripts se conservan como referencia de ejercicios anteriores. No forman parte del RAG de RhythmMentor ni de la evaluación de Gate 2.

- `evaluador_rag.py` calcula precision@k, recall@k y F1 con preguntas e IDs de documentos fijos sobre un índice genérico de errores técnicos. Sus resultados solo tienen sentido con la colección original `vectorstore_ejemplo/`.
- `prueba_embeddings.py` prueba embeddings de Gemini y consulta la colección `ejemplo_rag` en `chroma_db/`. Al ejecutarlo puede consumir cuota y muestra los documentos recuperados.

Ambos índices están excluidos de Git. Aunque existan localmente, no se garantiza que coincidan con los IDs, colección o datos que esperan estos scripts. No hay un comando de regeneración documentado para reconstruir los índices históricos; para trabajar con Chroma en RhythmMentor usa los comandos y evaluadores del README principal.
