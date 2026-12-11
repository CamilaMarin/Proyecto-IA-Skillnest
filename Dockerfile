FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app

WORKDIR /app

RUN apt-get update \
    && apt-get install --no-install-recommends -y build-essential \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system app \
    && useradd --system --gid app --home-dir /app app

COPY requirements.txt ./requirements.txt
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

COPY api/ ./api/
COPY src/ ./src/
COPY corpus/ ./corpus/
COPY docs/prompts/ ./docs/prompts/

RUN mkdir -p /app/data /app/logs /app/vectorstore_rhythmmentor \
    && chown -R app:app /app

USER app
WORKDIR /app/api

EXPOSE 8000

CMD ["uvicorn", "servicio.main:app", "--host", "0.0.0.0", "--port", "8000"]
