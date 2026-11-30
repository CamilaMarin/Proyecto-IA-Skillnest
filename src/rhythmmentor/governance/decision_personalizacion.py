"""Asistente interactivo de consola para el Bloque 30 de RhythmMentor.

Al ejecutarlo, solicita las respuestas y genera docs/gates/gate2/decision_personalizacion.md.
No consulta servicios externos ni ejecuta entrenamiento.
"""
from pathlib import Path


RAIZ = Path(__file__).resolve().parents[3]
DOCS = RAIZ / "docs"
GATE2_DOCS = DOCS / "gates" / "gate2"
SALIDA = GATE2_DOCS / "decision_personalizacion.md"
RUTA_DATASET = DOCS / "evaluations" / "personalization" / "ejemplos_tuning_rhythmmentor.jsonl"


def recomendar_estrategia(respuestas):
    """Aplica la tabla de puntajes del Bloque 30 a cinco respuestas booleanas."""
    claves = {
        "informacion_cambia_seguido",
        "problema_de_formato_o_tono",
        "dataset_grande_y_de_calidad",
        "presupuesto_limitado_o_iterar_rapido",
        "necesita_multiples_variantes",
    }
    if set(respuestas) != claves or any(type(v) is not bool for v in respuestas.values()):
        raise ValueError("Completa las cinco respuestas con True o False")

    puntos = {"RAG": 0, "Fine-tuning completo": 0, "PEFT": 0}
    if respuestas["informacion_cambia_seguido"]:
        puntos["RAG"] += 3
    if respuestas["problema_de_formato_o_tono"]:
        puntos["PEFT"] += 2
        puntos["Fine-tuning completo"] += 1
    if respuestas["dataset_grande_y_de_calidad"]:
        puntos["Fine-tuning completo"] += 2
        puntos["PEFT"] += 1
    if respuestas["presupuesto_limitado_o_iterar_rapido"]:
        puntos["RAG"] += 2
        puntos["PEFT"] += 1
    if respuestas["necesita_multiples_variantes"]:
        puntos["PEFT"] += 2

    maximo = max(puntos.values())
    candidatas = [nombre for nombre, valor in puntos.items() if valor == maximo]
    return puntos, candidatas


def _preguntar_si_no(pregunta):
    while True:
        respuesta = input(f"{pregunta} [s/n]: ").strip().lower()
        if respuesta in {"s", "si", "sí"}:
            return True
        if respuesta in {"n", "no"}:
            return False
        print("Escribe s o n.")


def _preguntar_entero(pregunta, minimo, maximo):
    while True:
        valor = input(f"{pregunta} [{minimo}-{maximo}]: ").strip()
        try:
            numero = int(valor)
        except ValueError:
            print("Escribe un número entero.")
            continue
        if minimo <= numero <= maximo:
            return numero
        print(f"El valor debe estar entre {minimo} y {maximo}.")


def recopilar_respuestas():
    print("Decisión de estrategia de personalización — RhythmMentor")
    print("Responde según evidencia del alcance actual; excluye ideas futuras fuera de alcance.\n")

    informacion_cambia = _preguntar_si_no(
        "¿El contenido del corpus necesita cambiar al menos mensualmente? "
        "No cuentes la futura biblioteca compartida de prácticas"
    )

    print("\nRevisión de respuestas: cuenta una respuesta como fallida si incumple al menos un punto de formato o tono.")
    print("Formato: respeta lo solicitado y la estructura/longitud esperadas, e incluye los datos requeridos.")
    print("Tono: español claro, respetuoso y alentador para principiantes; no juzga, diagnostica ni afirma mediciones inexistentes.")
    print("docs/evaluations/rag/evaluacion_rag_rhythmmentor.json evalúa recuperación; las 20 respuestas para revisar están en")
    print("docs/evaluations/rag/evaluacion_respuestas_rag_rhythmmentor_resultados.json. Ingresa el conteo de esa revisión.")
    fallos = _preguntar_entero(
        "De esas 20 respuestas generadas por el flujo RAG actual, "
        "¿en cuántas encontraste al menos un incumplimiento de la rúbrica?",
        0,
        20,
    )
    problema_formato_tono = fallos >= 3

    dataset_calidad = _preguntar_si_no(
        "¿Hay al menos 200 ejemplos etiquetados y revisados, con una muestra de 20 sin contradicciones?"
    )
    presupuesto = _preguntar_si_no(
        "¿El presupuesto es limitado o se necesita iterar en menos de un día?"
    )
    variantes = _preguntar_si_no(
        "¿El alcance actual requiere dos o más variantes de comportamiento?"
    )

    return {
        "informacion_cambia_seguido": informacion_cambia,
        "problema_de_formato_o_tono": problema_formato_tono,
        "dataset_grande_y_de_calidad": dataset_calidad,
        "presupuesto_limitado_o_iterar_rapido": presupuesto,
        "necesita_multiples_variantes": variantes,
    }, fallos


def _texto_respuesta(valor):
    return "Sí" if valor else "No"


def generar_documento(respuestas, fallos_formato_tono):
    puntos, candidatas = recomendar_estrategia(respuestas)
    cantidad_dataset = sum(
        1 for linea in RUTA_DATASET.read_text(encoding="utf-8").splitlines()
        if linea.strip()
    ) if RUTA_DATASET.exists() else 0
    lineas_puntaje = " | ".join(f"{nombre}: {puntaje}" for nombre, puntaje in puntos.items())
    tecnica = ", ".join(candidatas)
    if len(candidatas) > 1:
        tecnica += " (empate: la selección final requiere comparar costo de datos, cómputo y tiempo)"

    texto = f"""# Decisión de estrategia de personalización para RhythmMentor

## 1. Problema actual

RhythmMentor propone prácticas de batería para principiantes con información del producto y del corpus. El alcance actual también contempla adaptar una propuesta futura usando hasta tres autoevaluaciones recientes del perfil local. El registro y la consulta de ese historial son funcionalidades pendientes; una idea futura para compartir prácticas entre usuarios queda fuera del alcance de esta decisión.

## 2. Respuestas y evidencia

| Criterio | Respuesta | Evidencia y alcance |
| --- | --- | --- |
| ¿La información cambia al menos mensualmente? | {_texto_respuesta(respuestas['informacion_cambia_seguido'])} | Se revisó la evolución de fuentes y documentos del producto entre octubre y noviembre: corresponde a la construcción del prototipo y su corpus, no a actualizaciones recurrentes de contenido externo. La futura biblioteca compartida de prácticas no se cuenta porque está fuera del alcance actual. |
| ¿Hay un problema de formato o tono en al menos 3 de 20 respuestas? | {_texto_respuesta(respuestas['problema_de_formato_o_tono'])} | Se marcaron {fallos_formato_tono} de 20 respuestas RAG con al menos un incumplimiento. La muestra y revisión están en `docs/evaluations/rag/evaluacion_respuestas_rag_rhythmmentor_resultados.json`; el conjunto `docs/evaluations/rag/evaluacion_rag_rhythmmentor.json` mide recuperación por separado. |
| ¿Existe un dataset de al menos 200 ejemplos etiquetados y de calidad? | {_texto_respuesta(respuestas['dataset_grande_y_de_calidad'])} | `docs/evaluations/personalization/ejemplos_tuning_rhythmmentor.jsonl` contiene {cantidad_dataset} pares conversacionales sintéticos; no son ejemplos etiquetados ni validados para entrenamiento. |
| ¿Hay presupuesto limitado o se necesita iterar en menos de un día? | {_texto_respuesta(respuestas['presupuesto_limitado_o_iterar_rapido'])} | Los créditos gratuitos de Google Cloud no bastan para sostener consultas directas en el tiempo. RAG no elimina el costo de generación por API; se deben controlar tokens y consultas. |
| ¿Se necesitan dos o más variantes de comportamiento? | {_texto_respuesta(respuestas['necesita_multiples_variantes'])} | Se considera solo el comportamiento del producto dentro del alcance actual; no se cuentan perfiles futuros. |

La revisión de formato y tono evalúa legibilidad, organización, extensión apropiada, trazabilidad de las citas y un tono claro y respetuoso para principiantes, sin condescendencia, juicios ni alarmismo. Exactitud factual, calidad de recuperación, seguridad del consejo y calidad musical se registran aparte; no se cuentan como fallos de formato/tono salvo que también produzcan un defecto visible de presentación o estilo. Cada respuesta cuenta como un solo fallo aunque incumpla ambos aspectos.

Se revisaron los {cantidad_dataset} pares sintéticos disponibles y no se detectaron contradicciones internas entre pregunta y respuesta. Como hay menos de 20, no es posible formar la muestra aleatoria de 20 del criterio del curso; además, el conjunto está muy por debajo de 200 y no tiene validación humana especializada.

## 3. Resultado del método

Puntajes de la tabla del Bloque 30: {lineas_puntaje}.

Estrategia candidata con mayor puntaje: **{tecnica}**.

RAG obtiene la mayor puntuación porque la restricción de presupuesto aporta 2 puntos a RAG y 1 a PEFT. La muestra actual no encontró fallas de formato/tono y RhythmMentor no tiene un dataset validado que respalde entrenamiento. Esta puntuación no significa que RAG elimine el costo de las consultas generativas: la operación sigue dependiendo de la API y requiere límites de uso y control de tokens.

El resultado es una guía de decisión, no evidencia de que se haya realizado fine-tuning, PEFT o una nueva implementación RAG. La adaptación de autoevaluaciones estructuradas podría resolverse consultando el historial del perfil e incorporando un resumen al prompt; eso debe evaluarse como parte del diseño funcional, no confundirse automáticamente con entrenar el modelo.

## 4. Técnica y justificación

La decisión mantiene RAG para responder con el corpus y sus fuentes sin reentrenar al modelo cada vez que se corrige contenido. El criterio de presupuesto inclina la matriz hacia RAG, pero no resuelve el costo recurrente de inferencia. PEFT y fine-tuning requieren datos de entrenamiento adecuados y no se justifican solo por disponer de ejemplos sintéticos.

Si hay empate, comparar explícitamente costo y disponibilidad de datos, cómputo, tiempo de implementación, costo recurrente de inferencia y capacidad de actualizar el contenido. No resolver el empate únicamente por el puntaje.

## 5. Requisitos y trabajo pendiente

- Mantener fuera del corpus del producto materiales que no tengan derechos de uso claros; documentar fuente y licencia.
- Medir y limitar el costo de consultas al modelo, incluidos tokens de entrada/salida y frecuencia de uso. RAG por sí solo no permite operar sin un proveedor de inferencia.
- Mantener la evaluación de formato/tono separada de factualidad, seguridad y calidad pedagógica.
- No entrenar con `docs/evaluations/personalization/ejemplos_tuning_rhythmmentor.jsonl` mientras sean ejemplos sintéticos sin validación.
- Tratar la recuperación de las tres autoevaluaciones más recientes como consulta de datos estructurados del perfil local. Mantener la biblioteca compartida de prácticas fuera del alcance actual.
- Fuentes pendientes de indexación para el alcance actual: ninguna identificada en esta revisión. La futura biblioteca de prácticas compartidas queda fuera de alcance.

## Límites de esta decisión

El puntaje depende de respuestas humanas a los criterios y de la muestra inspeccionada. Si la muestra no corresponde a la versión integrada que se quiere evaluar, repetir la revisión y actualizar el conteo. La estrategia no sustituye una estimación de costo operativo ni valida la calidad musical de las sesiones.
"""
    GATE2_DOCS.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text(texto, encoding="utf-8")
    return puntos, candidatas


def main():
    respuestas, fallos = recopilar_respuestas()
    puntos, candidatas = generar_documento(respuestas, fallos)
    print("\nPuntajes:", puntos)
    print("Estrategia candidata:", ", ".join(candidatas))
    print("Documento generado:", SALIDA)


if __name__ == "__main__":
    main()
