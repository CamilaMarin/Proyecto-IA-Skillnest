"""Contexto mutable por solicitud para correlacionar logs API y RAG."""

from contextvars import ContextVar


_CONTEXTO_API: ContextVar[dict | None] = ContextVar("rhythmmentor_contexto_api", default=None)


def iniciar_contexto_api(trace_id: str) -> tuple[dict, object]:
    contexto = {"trace_id": trace_id, "metricas": {}}
    token = _CONTEXTO_API.set(contexto)
    return contexto, token


def contexto_api_actual() -> dict | None:
    return _CONTEXTO_API.get()


def actualizar_metricas_api(**metricas) -> None:
    contexto = contexto_api_actual()
    if contexto is not None:
        contexto["metricas"].update(metricas)


def finalizar_contexto_api(token) -> None:
    _CONTEXTO_API.reset(token)
