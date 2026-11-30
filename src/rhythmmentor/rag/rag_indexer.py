import hashlib
import json
import re
import time
from pathlib import Path

from dotenv import load_dotenv #importa variables de entorno
from langchain_text_splitters import RecursiveCharacterTextSplitter #función para dividir (chunking)
from langchain_google_genai import GoogleGenerativeAIEmbeddings #embedding de Gemini
from langchain_chroma import Chroma #Chroma = vector store
from langchain_core.documents import Document

load_dotenv()

RAIZ_PROYECTO = Path(__file__).resolve().parents[3]
ALCANCE_RHYTHMENTOR = "rhythmmentor_corpus"
PATRON_BLOQUE_CORPUS = re.compile(r"(?m)^--- ID: ([A-Za-z0-9_-]+) ---\s*$")
"""
Auditar localmente que no haya chunks vacíos ni duplicados antes de gastar tokens en embeddings
"""
def verificar_integridad(chunks, corpus_original):
    #Recorrer todos los chunks con su indice (i), quitamos espacios/saltos de línea
    #guardo lista de posiciones de cualquier fragmento que haya quedado en blanco
    vacios = [i for i, c in enumerate(chunks) if not c.page_content.strip()]

    #Extraigo el texto plano de cada objeto, lista
    textos = [c.page_content for c in chunks]

    #lista1 = ["manzana", "pera", "manzana", "uvas"]
    #set1 = ["manzana", "pera", "uvas"]

    #Set/Conjunto es una lista de valores únicos
    #Convierto la lista de textos en un set (para eliminar repetidos automáticamente), y si la longitud es distinta a la original significa que tenemos chunks iguales
    hay_duplicados = len(textos) != len(set(textos))

    if vacios:
        raise ValueError(f"Se detectaron chunks vacíos en los índices: {vacios}")
    if hay_duplicados:
        print("Advertencia: Se detectaron chunks duplicados en el corpus.")

    #Sumar el otal de caracteres de todos los chunks generados vs. el total de caracteres del corpus original
    total_chars_chunks = sum(len(c.page_content) for c in chunks)
    total_chars_corpus = sum(len(d) for d in corpus_original)

    print(f"Integridad OK | Chunks: {len(chunks)} | Caracteres (corpus/chunks): {total_chars_corpus}/{total_chars_chunks}")

"""
Recibir un corpus/texto dividirlo, calcular el embedding, y guardar el corpus en mi vector store
"""
def indexar_corpus(corpus, persist_directory, chunk_size=200, chunk_overlap=30, es_documento=False):
    #Dividir en fragmentos más pequeños corpus/texto
    splitter = RecursiveCharacterTextSplitter( #Configuración para la división
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap
    )

    #División
    #chunks = splitter.create_documents(texts=corpus, metadatas=[{"origen": "manual.pdf", "pagina": 2}])
    if not es_documento:
        chunks = splitter.create_documents(corpus) #create_documents: me permite agregar metadatos
    else:
        chunks = splitter.split_documents(corpus)

    #Todo: generar ids y mandarlos

    #verificar_integridad(chunks, corpus)

    #Embedding
    embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001")

    #Si esta función recibe ids, actualizar los ids que ya existían y generar un nuevo chunk para aquellos que no
    #Si no envío ids, se generan de manera automática
    vector_store = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=persist_directory
        #ids=["id1", "id2"]
    )

    return vector_store

"""
Función que abre/carga la carpeta existente del disco para leerla. NO GASTO TOKENS
"""
def cargar_vectorstore(persist_directory):
    embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001")
    return Chroma(persist_directory=persist_directory, embedding_function=embeddings)

def eliminar_por_ids(vectorstore, ids_a_borrar):
    vectorstore.delete(ids=ids_a_borrar)

def agregar_documentos(vectorstore, nuevos_textos, prefijo_id, chunk_size=200, chunk_overlap=30):
    #doc_
    splitter = RecursiveCharacterTextSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap)
    nuevo_chunks = splitter.create_documents(nuevos_textos) #Lista de los fragmentos

    #Crear los ids
    ids_nuevos = [f"{prefijo_id}_{i}" for i in range(len(nuevo_chunks))] #["doc_0", "doc_1", "doc_2"]

    #ids_nuevos = []
    #for i in range(len(nuevo_chunks)):
    #   ids_nuevos.append(f"{prefijo_id}_{i}"")

    verificar_integridad(nuevo_chunks, nuevos_textos)

    try:
        vectorstore.add_documents(ids=ids_nuevos, documents=nuevo_chunks)
        #vectorstore.add_documents(nuevo_chunks, ids_nuevos)
        print(f"Agregados {len(nuevo_chunks)} chunks con el prefijo {prefijo_id}")
    except Exception as error:
        print("Error al agregrar nuevos documentos: ", error)

"""
Realiza la búsqueda semántica (por significado, NO POR PALABRA EXACTA) en el vector store.
Devuelve una lista con los resultados semejantes
"""
def buscar_similares(vectorstore, pregunta, k=3):
    #El modelo (Gemini) se encarga únicamente de hacer la traducción de la pregunta a vectores numéricos (gasta tokens)
    #Chroma se encarga de regresarme la lista con los chunks más parecidos
    #Chroma mide la distancia Euclidiana (L2). Entre más bajo sea el número, más cercano es el significado.
    resultados = vectorstore.similarity_search_with_score( #with_score regresa también la distancia euclidiana
        query=pregunta, #Gastamos tokens en traducir la pregunta a vectores numéricos
        k=k #La cantidad de chunks que quiero que regrese
    )

    #resultados = [ {"page_content": "CONTENIDO DEL CHUNK", "metadata": {"fuente": "documento.pdf"}}, {}, {} ]

    #iterar para imprimir todos los resultados
    for i, (doc, score)in enumerate(resultados, start=1):
        print(f"[Resultado {i}] Distancia (score): {score:.4f}")
        print(f"Contenido: {doc.page_content}")
        if doc.metadata:
            print(f"Metadata: {doc.metadata}")

    return resultados

def formatear_contexto(chunks_recuperados):
    lineas = []
    citas = {}

    """
    chunks_recuperados = [

        {
            "page_content": "El usuario puede iniciar 3 veces sesión",
            "metadata": {
                "fuente": "manual_de_usuario.txt",
                "fecha": "2026-11-13"
            }
        },
        {},
        {}
    
    ]
    """
   
    for i, doc in enumerate(chunks_recuperados, start=1):
        #Si el chunk no se indexó con metadata["fuente"], devolverá "desconocida"
        fuente = doc.metadata.get("fuente", "desconocida") #"manual_de_usuario.txt"
        nota_aplicabilidad = doc.metadata.get("nota_aplicabilidad")
        alcance_licencia = doc.metadata.get("alcance_licencia")
        lineas.append(f"[{i}] Fuente: {fuente}")
        if nota_aplicabilidad:
            lineas.append(f"Alcance y límites de la fuente: {nota_aplicabilidad}")
        if alcance_licencia:
            lineas.append(f"Alcance de licencia: {alcance_licencia}")
        lineas.append(doc.page_content)
        citas[i] = fuente #{1: "manual_de_usuario.txt"}

    contexto = "\n\n".join(lineas)
    return contexto, citas

#¿Cuál es el ID de cada chunk?
def inspeccionar_chunks(vectorstore):
    datos = vectorstore.get()
    #datos["ids"], datos["documents"], datos["metadatas"]
    total = len(datos["ids"])
    print(f"-- INVENTARIO DE CHUNKS EN CHROMA (Total: {total}) --")

    """
    [
        (579517b3-b962-4d38-aaae-def944b4e486, El cliente reintenta hasta 3 veces ante un TimeoutError, con espera creciente...., None),
        (233bfcaa-0650-433e-803c-e1d83235259a, El costo de cada llamada se calcula a partir de totalTokenCount...., None),
    ]

    chunk_id = 579517b3-b962-4d38-aaae-def944b4e486
    texto = El cliente reintenta hasta 3 veces ante un TimeoutError, con espera creciente....
    meta = None
    """
    for i, (chunk_id, texto, meta) in enumerate(zip(datos["ids"], datos["documents"], datos["metadatas"]), start=1):
        print(f"[{i}] ID: {chunk_id}")
        print(f"Fuente/Meta: {meta}")
        resumen = texto.replace("\n", " ") #Quita los saltos de línea y obten solo los primeros 100 caracteres
        print(f"Contenido: {resumen}...")


def _metadata_base(source_id: str, document_id: str, fuente: str, tipo: str, **extra) -> dict:
    """Crea metadatos Chroma serializables y asociados a una fuente."""
    metadata = {
        "scope": ALCANCE_RHYTHMENTOR,
        "source_id": source_id,
        "document_id": document_id,
        "fuente": fuente,
        "tipo_fuente": tipo,
    }
    metadata.update({clave: valor for clave, valor in extra.items() if valor is not None})
    return metadata


def cargar_documentos_propios(ruta_corpus: Path | None = None) -> list[Document]:
    """Carga cada ficha factual del manual propio como documento independiente."""
    ruta = (ruta_corpus or RAIZ_PROYECTO / "corpus" / "manual_de_usuario.txt").resolve()
    texto = ruta.read_text(encoding="utf-8")
    marcadores = list(PATRON_BLOQUE_CORPUS.finditer(texto))
    if not marcadores:
        raise ValueError(f"No encontré bloques '--- ID: ... ---' en {ruta}.")

    documentos = []
    for indice, marcador in enumerate(marcadores):
        inicio = marcador.end()
        fin = marcadores[indice + 1].start() if indice + 1 < len(marcadores) else len(texto)
        contenido = texto[inicio:fin].strip()
        if not contenido:
            raise ValueError(f"El bloque {marcador.group(1)} está vacío.")

        document_id = marcador.group(1)
        documentos.append(
            Document(
                page_content=contenido,
                metadata=_metadata_base(
                    source_id=f"manual:{document_id}",
                    document_id=document_id,
                    fuente=f"Guía propia de RhythmMentor ({document_id})",
                    tipo="documentacion_propia",
                    tema=document_id.removeprefix("rm_"),
                    licencia="Material propio de RhythmMentor",
                    ruta_origen=str(ruta.relative_to(RAIZ_PROYECTO)),
                ),
            )
        )
    return documentos


def _texto_ejercicio(ejercicio: dict) -> str:
    """Convierte una ficha JSONL en texto legible para búsqueda semántica."""
    campos = [
        f"Ejercicio: {ejercicio['titulo']}",
        f"Objetivo: {ejercicio['objetivo']}",
        f"Nivel: {ejercicio['nivel_declarado']}",
        f"Dificultad propuesta: {ejercicio['dificultad_propuesta']}",
        f"Equipo: {ejercicio['equipo']}",
        f"Tempo inicial: {ejercicio['tempo_inicial']}",
        f"Pasos: {' '.join(ejercicio['pasos'])}",
        f"Criterio de éxito: {ejercicio['criterio_de_exito']}",
        f"Estado de validación: {ejercicio['estado_validacion']}",
        f"Fundamento y límites: {ejercicio['fundamento_y_limites']}",
    ]
    return "\n".join(campos)


def cargar_catalogo_ejercicios(ruta_catalogo: Path | None = None) -> list[Document]:
    """Carga propuestas originales y conserva explícito su estado de borrador."""
    ruta = (ruta_catalogo or RAIZ_PROYECTO / "corpus" / "ejercicios_rhythmmentor.jsonl").resolve()
    if not ruta.exists():
        return []

    documentos = []
    ids_vistos = set()
    for numero, linea in enumerate(ruta.read_text(encoding="utf-8").splitlines(), start=1):
        if not linea.strip():
            continue
        try:
            ejercicio = json.loads(linea)
        except json.JSONDecodeError as error:
            raise ValueError(f"JSON inválido en {ruta}, línea {numero}: {error}") from error

        requeridos = {
            "id", "titulo", "objetivo", "nivel_declarado", "dificultad_propuesta",
            "equipo", "tempo_inicial", "pasos", "criterio_de_exito",
            "estado_validacion", "fundamento_y_limites",
        }
        faltantes = requeridos - ejercicio.keys()
        if faltantes:
            raise ValueError(f"Faltan campos en {ruta}, línea {numero}: {sorted(faltantes)}")
        if ejercicio["id"] in ids_vistos:
            raise ValueError(f"ID de ejercicio duplicado: {ejercicio['id']}")
        ids_vistos.add(ejercicio["id"])

        documentos.append(
            Document(
                page_content=_texto_ejercicio(ejercicio),
                metadata=_metadata_base(
                    source_id=f"ejercicio:{ejercicio['id']}",
                    document_id=ejercicio["id"],
                    fuente=f"Catálogo propio de RhythmMentor: {ejercicio['titulo']}",
                    tipo="ejercicio_propuesto_no_validado",
                    tema="ejercicios_de_practica",
                    licencia="Material propio de RhythmMentor",
                    estado_validacion=ejercicio["estado_validacion"],
                    evidencia_relacionada=", ".join(ejercicio.get("referencias", [])),
                    nota_aplicabilidad=ejercicio["fundamento_y_limites"],
                    ruta_origen=str(ruta.relative_to(RAIZ_PROYECTO)),
                ),
            )
        )
    return documentos


def _cargar_ficha_fuente(ruta_yaml: Path) -> dict:
    try:
        import yaml
    except ImportError as error:
        raise RuntimeError("Falta PyYAML. Instala las dependencias del proyecto.") from error

    datos = yaml.safe_load(ruta_yaml.read_text(encoding="utf-8"))
    if not isinstance(datos, dict):
        raise ValueError(f"La ficha de fuente no contiene un objeto YAML: {ruta_yaml}")
    return datos


def _fuente_elegible_para_ingestion(ficha: dict, ruta_pdf: Path, carpeta_papers: Path) -> bool:
    """Aplica la política del catálogo y limita la ingestión a papers CC BY aprobados."""
    if ficha.get("status") != "corpus_source_open_access":
        return False
    if "cc by" not in str(ficha.get("license", "")).lower():
        return False
    if "elegible para ingestión" not in str(ficha.get("use", "")).lower():
        return False

    raiz_permitida = carpeta_papers.resolve()
    try:
        ruta_resuelta = ruta_pdf.resolve(strict=True)
        ruta_resuelta.relative_to(raiz_permitida)
    except (FileNotFoundError, ValueError):
        return False
    return ruta_resuelta.is_file() and ruta_resuelta.suffix.lower() == ".pdf"


def cargar_papers_abiertos(
    raiz_proyecto: Path | None = None,
    incluir_papers: bool = True,
) -> list[Document]:
    """Extrae solo texto de PDFs que el catálogo marca elegibles y con CC BY."""
    if not incluir_papers:
        return []
    try:
        from pypdf import PdfReader
    except ImportError as error:
        raise RuntimeError(
            "Falta pypdf para extraer texto de papers. Instala requirements.txt."
        ) from error

    raiz = (raiz_proyecto or RAIZ_PROYECTO).resolve()
    carpeta_referencias = raiz / "corpus" / "referencias"
    carpeta_papers = raiz / "corpus" / "fuentes_abiertas" / "papers"
    if not carpeta_referencias.is_dir() or not carpeta_papers.is_dir():
        raise FileNotFoundError("No encuentro el catálogo de fuentes o la carpeta de papers abiertos.")

    documentos = []
    for ruta_yaml in sorted(carpeta_referencias.glob("*.yaml")):
        ficha = _cargar_ficha_fuente(ruta_yaml)
        ruta_declarada = raiz / str(ficha.get("local_file", ""))
        if not _fuente_elegible_para_ingestion(ficha, ruta_declarada, carpeta_papers):
            continue

        lector = PdfReader(str(ruta_declarada))
        if lector.is_encrypted:
            raise ValueError(f"El paper requiere contraseña y no se puede extraer: {ruta_declarada.name}")

        limitaciones = str(ficha.get("limitations", "")).strip()
        licencia_alcance = (
            "Se extrae texto seleccionable, no imágenes. El PDF advierte que el material de terceros "
            "identificado por una línea de crédito puede quedar fuera de la licencia del artículo."
        )
        for numero_pagina, pagina in enumerate(lector.pages, start=1):
            contenido = (pagina.extract_text() or "").strip()
            if len(contenido) < 80:
                raise ValueError(
                    f"Extracción de texto insuficiente en {ruta_declarada.name}, "
                    f"página {numero_pagina}; revisar manualmente antes de indexar."
                )

            metadata = _metadata_base(
                source_id=f"paper:{ficha['id']}",
                document_id=f"{ficha['id']}:p{numero_pagina}",
                fuente=f"{ficha['citation']} (p. {numero_pagina})",
                tipo="paper_texto_extraido",
                tema="investigacion_musical",
                licencia=str(ficha["license"]),
                url=str(ficha["source_url"]),
                doi=str(ficha.get("doi", "")),
                pagina=numero_pagina,
                limitaciones=limitaciones,
                alcance_licencia=licencia_alcance,
                ruta_origen=str(ruta_declarada.relative_to(raiz)),
                ficha_fuente=str(ruta_yaml.relative_to(raiz)),
            )
            documentos.append(
                Document(
                    page_content=contenido,
                    metadata={**metadata, "nota_aplicabilidad": limitaciones},
                )
            )
    return documentos


def cargar_corpus_rhythmmentor(
    raiz_proyecto: Path | None = None,
    incluir_papers: bool = True,
) -> list[Document]:
    """Carga fuentes propias, fichas de ejercicio y papers CC BY aprobados."""
    raiz = (raiz_proyecto or RAIZ_PROYECTO).resolve()
    documentos = cargar_documentos_propios(raiz / "corpus" / "manual_de_usuario.txt")
    documentos.extend(cargar_catalogo_ejercicios(raiz / "corpus" / "ejercicios_rhythmmentor.jsonl"))
    documentos.extend(cargar_papers_abiertos(raiz, incluir_papers=incluir_papers))
    return documentos


def _id_chunk(documento: Document, indice_chunk: int) -> str:
    metadata_id = {
        clave: valor
        for clave, valor in documento.metadata.items()
        if clave != "chunk_index"
    }
    metadata = json.dumps(metadata_id, ensure_ascii=False, sort_keys=True)
    contenido = "\0".join(
        [
            documento.metadata["source_id"],
            documento.metadata.get("document_id", ""),
            str(documento.metadata.get("pagina", "")),
            str(documento.metadata.get("start_index", indice_chunk)),
            documento.page_content,
            metadata,
        ]
    )
    return hashlib.sha256(contenido.encode("utf-8")).hexdigest()


def _es_error_cuota_temporal(error: Exception) -> bool:
    """Reconoce errores temporales de cuota o capacidad de Gemini."""
    mensaje = str(error).lower()
    codigos = ("429", "resource_exhausted", "rate limit", "quota")
    return any(codigo in mensaje for codigo in codigos)


def _segundos_reintento(error: Exception, intento: int) -> float:
    """Respeta el RetryInfo de Google cuando aparece; si no, usa espera creciente."""
    mensaje = str(error)
    patrones = (
        r"retry in ([0-9]+(?:\.[0-9]+)?)s",
        r"retry_delay[^0-9]*([0-9]+(?:\.[0-9]+)?)",
        r"retry after ([0-9]+(?:\.[0-9]+)?)",
    )
    for patron in patrones:
        coincidencia = re.search(patron, mensaje, flags=re.IGNORECASE)
        if coincidencia:
            return float(coincidencia.group(1)) + 1.0
    return min(30.0 * (2 ** intento), 300.0)


def sincronizar_corpus_vectorstore(
    vectorstore,
    documentos: list[Document],
    chunk_size: int = 900,
    chunk_overlap: int = 120,
    batch_size: int = 20,
    max_retries: int = 5,
) -> dict:
    """Sincroniza una colección dedicada por lotes y reintenta límites temporales."""
    if not documentos:
        raise ValueError("No sincronizo una lista vacía para evitar vaciar el índice por error.")
    if batch_size <= 0:
        raise ValueError("batch_size debe ser mayor que cero.")
    if max_retries < 0:
        raise ValueError("max_retries no puede ser negativo.")

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        add_start_index=True,
    )
    chunks = splitter.split_documents(documentos)
    chunks_por_id = {}
    contador_por_documento = {}
    fragmentos_vistos = set()

    for chunk in chunks:
        if not chunk.page_content.strip():
            raise ValueError("Se generó un chunk vacío; corrija la fuente antes de indexar.")
        campos_requeridos = {"scope", "source_id", "document_id", "fuente", "tipo_fuente"}
        faltantes = campos_requeridos - chunk.metadata.keys()
        if faltantes:
            raise ValueError(f"Faltan metadatos requeridos para indexar: {sorted(faltantes)}")
        if chunk.metadata["scope"] != ALCANCE_RHYTHMENTOR:
            raise ValueError("El documento no está marcado para la colección de RhythmMentor.")

        source_id = chunk.metadata["source_id"]
        clave_contenido = (
            source_id,
            chunk.metadata["document_id"],
            chunk.metadata.get("pagina"),
            chunk.page_content.strip(),
        )
        if clave_contenido in fragmentos_vistos:
            continue
        fragmentos_vistos.add(clave_contenido)

        document_id = chunk.metadata["document_id"]
        indice = contador_por_documento.get(document_id, 0)
        contador_por_documento[document_id] = indice + 1
        chunk.metadata["chunk_index"] = indice
        identificador = _id_chunk(chunk, indice)
        if identificador in chunks_por_id:
            raise ValueError(f"ID determinista duplicado al preparar el índice: {identificador}")
        chunks_por_id[identificador] = chunk

    existentes = vectorstore.get(include=["metadatas"])
    metadatos_existentes = existentes.get("metadatas", [])
    if any(
        not metadata or metadata.get("scope") != ALCANCE_RHYTHMENTOR
        for metadata in metadatos_existentes
    ):
        raise ValueError(
            "La colección contiene documentos ajenos a RhythmMentor; usa una colección nueva y dedicada."
        )
    ids_existentes = set(existentes.get("ids", []))
    ids_deseados = set(chunks_por_id)
    ids_agregar = sorted(ids_deseados - ids_existentes)
    ids_eliminar = sorted(ids_existentes - ids_deseados)

    lotes_completados = 0
    total_lotes = (len(ids_agregar) + batch_size - 1) // batch_size
    for inicio in range(0, len(ids_agregar), batch_size):
        ids_lote = ids_agregar[inicio:inicio + batch_size]
        documentos_lote = [chunks_por_id[identificador] for identificador in ids_lote]
        for intento in range(max_retries + 1):
            try:
                vectorstore.add_documents(documents=documentos_lote, ids=ids_lote)
                lotes_completados += 1
                print(f"Lote {lotes_completados}/{total_lotes} indexado ({len(ids_lote)} chunks).")
                break
            except Exception as error:
                if not _es_error_cuota_temporal(error) or intento >= max_retries:
                    raise
                espera = _segundos_reintento(error, intento)
                print(
                    f"Cuota temporal de Gemini (429). Reintento "
                    f"{intento + 1}/{max_retries} en {espera:.1f} s; "
                    f"lote {lotes_completados + 1}/{total_lotes}."
                )
                time.sleep(espera)
    # Se agregan los nuevos chunks antes de retirar los obsoletos para evitar
    # dejar la fuente sin índice si falla la llamada de embeddings.
    if ids_eliminar:
        vectorstore.delete(ids=ids_eliminar)

    return {
        "documentos_fuente": len(documentos),
        "chunks_preparados": len(chunks_por_id),
        "chunks_agregados": len(ids_agregar),
        "lotes_completados": lotes_completados,
        "chunks_sin_cambios": len(ids_deseados & ids_existentes),
        "chunks_obsoletos_eliminados": len(ids_eliminar),
    }

if __name__ == "__main__":
    raise SystemExit("Usa 'python -m src.rhythmmentor.rag.indexar_corpus' para inspeccionar o indexar el corpus de RhythmMentor.")
