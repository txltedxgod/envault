# envault

[English](README.md) · [Українська](README.uk.md)

[![CI](https://github.com/txltedxgod/envault/actions/workflows/ci.yml/badge.svg)](https://github.com/txltedxgod/envault/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-3DA639.svg)

- **Групування за проєктами:** Розділяйте змінні середовища між проєктами.

## Ключові особливості

- **Чітка структура на Python** — основні компоненти зосереджені в `.ruff_cache/ (0.17.5, CACHEDIR.TAG)`.
- **Автоматична перевірка** — локальні тести та GitHub Actions CI.

---

## Архітектура

```mermaid
flowchart LR
    CLI[Клієнт / HTTP] --> API[FastAPI / Точка входу]
    API --> SVC[Основна логіка та сховище]
```

## Структура проєкту

```text
.ruff_cache/ (0.17.5, CACHEDIR.TAG)
backend/ (Dockerfile, app.py, crypto.py, models.py...)
docker-compose.yml
frontend/ (Dockerfile, index.html, package-lock.json, package.json...)
pyproject.toml
```

## Швидкий старт

```bash
pip install -r requirements.txt
uvicorn backend.app:app --host 0.0.0.0 --port 8000
```

### Docker Compose

```bash
docker compose up --build
```

## Тестування

```bash
ruff check .
```

## Ліцензія

[MIT](LICENSE)
