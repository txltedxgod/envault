# envault

[English](README.md) · [Українська](README.uk.md)

[![CI](https://github.com/txltedxgod/envault/actions/workflows/ci.yml/badge.svg)](https://github.com/txltedxgod/envault/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-3DA639.svg)

- **Project Grouping:** Separate environment variables by project and environment.

## Highlights

- **Focused Python codebase** — structured around `.ruff_cache/ (0.17.5, CACHEDIR.TAG)`.
- **Automated verification** — includes local checks and GitHub Actions CI.

---

## Architecture

```mermaid
flowchart LR
    CLI[Client / HTTP] --> API[FastAPI / App Entrypoint]
    API --> SVC[Core Logic & Storage]
```

## Project layout

```text
.ruff_cache/ (0.17.5, CACHEDIR.TAG)
backend/ (Dockerfile, app.py, crypto.py, models.py...)
docker-compose.yml
frontend/ (Dockerfile, index.html, package-lock.json, package.json...)
pyproject.toml
```

## Quick start

```bash
pip install -r requirements.txt
uvicorn backend.app:app --host 0.0.0.0 --port 8000
```

### Docker Compose

```bash
docker compose up --build
```

## Testing

```bash
ruff check .
```

## License

[MIT](LICENSE)
