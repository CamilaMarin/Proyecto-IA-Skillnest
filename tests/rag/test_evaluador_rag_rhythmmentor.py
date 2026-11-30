from src.rhythmmentor.rag.evaluador_rag_rhythmmentor import (
    cargar_casos,
    f1_score,
    precision_at_k,
    recall_at_k,
)


def test_metricas_de_recuperacion_por_ids():
    relevantes = {"a", "b"}
    ids_recuperados = ["a", "c"]

    precision = precision_at_k(ids_recuperados, relevantes)
    recall = recall_at_k(ids_recuperados, relevantes)

    assert precision == 0.5
    assert recall == 0.5
    assert f1_score(precision, recall) == 0.5


def test_consulta_sin_respaldo_se_reporta_como_no_aplicable():
    assert recall_at_k(["a", "b"], set()) is None
    assert f1_score(1.0, None) is None


def test_conjunto_tiene_casos_respaldados_y_sin_respaldo():
    casos = cargar_casos()

    assert sum(caso["respaldo_en_corpus"] for caso in casos) >= 10
    assert sum(not caso["respaldo_en_corpus"] for caso in casos) >= 3
    assert len({caso["id"] for caso in casos}) == len(casos)
