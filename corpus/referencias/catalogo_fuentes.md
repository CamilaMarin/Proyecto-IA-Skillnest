# Catálogo de fuentes para RhythmMentor

Este directorio guarda fichas bibliográficas y de licencia; **no es entrada automática al índice RAG**. El indexador usa estas fichas para decidir qué PDFs de `corpus/fuentes_abiertas/papers/` puede procesar. Actualmente carga el manual propio, el catálogo de ejercicios y extrae texto por página únicamente de los papers que constan como elegibles y CC BY.

## Fuentes con licencia abierta verificable

| Ficha | Archivo local | Aporte principal | Uso |
|---|---|---|---|
| `01-schiavio-aprendizaje-bateria-en-pares.yaml` | `corpus/fuentes_abiertas/papers/schiavio_et_al_2021_novices_drum_alone_or_peer.pdf` | Principiantes aprendiendo batería a solas o en dúo | CC BY 4.0; elegible para ingestión con atribución |
| `02-luciani-feedback-auditivo.yaml` | `corpus/fuentes_abiertas/papers/luciani_et_al_2022_auditory_feedback_music_learning.pdf` | Retroalimentación auditiva en guitarra y piano | CC BY 4.0; elegible para ingestión con atribución |
| `03-platz-practica-deliberada.yaml` | `corpus/fuentes_abiertas/papers/platz_et_al_2014_deliberate_practice_music_meta_analysis.pdf` | Metaanálisis práctica musical y rendimiento | CC BY; elegible para ingestión con atribución |

## Referencias de consulta, no ingestión íntegra

Las seis fichas `04`–`09` describen las tesis, revisiones, libros/métodos y manual con derechos no abiertos o no confirmados. Sus archivos originales permanecen en `data/books/`. Se pueden citar y resumir con atribución; no se debe inferir permiso de reutilización por el solo hecho de que sean descargables.

## Material propio ya preparado

`corpus/manual_de_usuario.txt` contiene fichas factuales sobre alcance, sesiones, progreso y límites de RhythmMentor; se elaboró a partir del código y documentación del proyecto. Sus declaraciones de comportamiento describen el prototipo actual y deben actualizarse cuando cambie la implementación. `corpus/ejercicios_rhythmmentor.jsonl` contiene propuestas propias, todavía no validadas por bateristas ni principiantes.
