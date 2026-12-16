# envault

[English](README.md) · [Українська](README.uk.md)

> Захищений менеджер змінних середовища для команд із шифруванням AES-128, історією версій, світлою/темною темою та підтримкою EN/UK інтерфейсу.

## Можливості

- **Групування за проєктами:** Розділяйте змінні середовища між проєктами.
- **Шифрування при зберіганні:** Усі секретні значення симетрично шифруються через Fernet (AES-128-CBC + HMAC).
- **Редагування та історія версій:** Оновлюйте ключі й значення змінних та переглядайте попередні ревізії.
- **Експорт у `.env`:** Завантаження конфігурації проєкту у форматі `.env` в один клік.
- **Світла й темна теми + EN/UK інтерфейс:** Збереження теми та мови в `localStorage`.

## Швидкий старт

### Через Docker Compose

```bash
docker compose up --build
```

Фронтенд доступний на `http://localhost:3000`, API — на `http://localhost:5000`.

### Локальний запуск

```bash
# Backend
cd backend
pip install -r requirements.txt
python app.py

# Frontend
cd ../frontend
npm install
npm run dev
```

Vite dev-сервер відкриється на `http://localhost:5173` (із проксі `/api` на `http://localhost:5000`).

### Запуск тестів

```bash
pip install -r backend/requirements.txt pytest
pytest -v backend/tests
```

## Ліцензія

[MIT](LICENSE)
