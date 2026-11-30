import pytest

from src.rhythmmentor.governance.matriz_riesgos import (
    RIESGOS,
    categoria_riesgo,
    completar_matriz,
    esta_en_el_limite,
    puntaje_riesgo,
)


@pytest.mark.parametrize(
    ("puntaje", "esperada"),
    [(1, "BAJO"), (3, "BAJO"), (4, "MEDIO"), (8, "MEDIO"),
     (9, "ALTO"), (14, "ALTO"), (15, "CRITICO"), (25, "CRITICO")],
)
def test_umbral_de_categorias_bloque_32(puntaje, esperada):
    assert categoria_riesgo(puntaje) == esperada


def test_puntaje_exige_enteros_entre_uno_y_cinco():
    assert puntaje_riesgo(3, 4) == 12
    with pytest.raises(ValueError):
        puntaje_riesgo(0, 4)
    with pytest.raises(ValueError):
        puntaje_riesgo(True, 4)


def test_matriz_tiene_riesgos_de_rhythmmentor_y_supervision_para_altos():
    filas = completar_matriz()

    assert len(filas) >= 5
    assert len({fila["id"] for fila in filas}) == len(filas)
    assert len(RIESGOS) == len(filas)
    assert all("RhythmMentor" in fila["riesgo"] or any(
        palabra in fila["riesgo"].lower()
        for palabra in ("rag", "sesión", "trazas", "prompt", "agente")
    ) for fila in filas)
    assert all(fila["supervision"].strip() for fila in filas
               if fila["categoria"] in {"ALTO", "CRITICO"})


def test_limite_se_marca_si_un_punto_cambia_de_categoria():
    assert esta_en_el_limite(3, 3)  # 9 ALTO; al bajar P a 2 queda MEDIO.
    assert not esta_en_el_limite(1, 1)  # 1 BAJO; sus vecinos siguen BAJO.
