from langchain_core.documents import Document

from src.rhythmmentor.rag.rag_indexer import sincronizar_corpus_vectorstore


class VectorStoreMemoria:
    """Doble local para verificar sincronización sin llamar a Gemini."""

    def __init__(self):
        self.documentos = {}

    def get(self, include=None):
        return {
            "ids": list(self.documentos),
            "metadatas": [doc.metadata for doc in self.documentos.values()],
        }

    def add_documents(self, documents, ids):
        self.documentos.update(zip(ids, documents))

    def delete(self, ids):
        for identificador in ids:
            self.documentos.pop(identificador, None)


def documento(source_id="manual:sesion", document_id="sesion", contenido="Sesión de práctica"):
    return Document(
        page_content=contenido,
        metadata={
            "scope": "rhythmmentor_corpus",
            "source_id": source_id,
            "document_id": document_id,
            "fuente": "Guía propia RhythmMentor",
            "tipo_fuente": "documentacion_propia",
        },
    )


def test_segunda_sincronizacion_identica_no_agrega_chunks():
    vectorstore = VectorStoreMemoria()
    documentos = [documento(), documento("manual:bpm", "bpm", "Ajuste de tempo")]

    inicial = sincronizar_corpus_vectorstore(vectorstore, documentos)
    repetida = sincronizar_corpus_vectorstore(vectorstore, documentos)

    assert inicial["chunks_agregados"] == 2
    assert repetida["chunks_agregados"] == 0
    assert repetida["chunks_sin_cambios"] == 2
    assert repetida["chunks_obsoletos_eliminados"] == 0


def test_actualizar_fuente_reemplaza_sus_chunks_y_conserva_los_demas():
    vectorstore = VectorStoreMemoria()
    documentos = [documento(), documento("manual:bpm", "bpm", "Ajuste de tempo")]
    sincronizar_corpus_vectorstore(vectorstore, documentos)

    actualizados = [documento(contenido="Sesión de práctica actualizada"), documentos[1]]
    resultado = sincronizar_corpus_vectorstore(vectorstore, actualizados)

    assert resultado["chunks_agregados"] == 1
    assert resultado["chunks_sin_cambios"] == 1
    assert resultado["chunks_obsoletos_eliminados"] == 1
    assert len(vectorstore.documentos) == 2
