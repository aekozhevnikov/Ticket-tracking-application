# Учёт заявок

Небольшое fullstack-приложение для учёта внутренних заявок.

## Стек

- **Backend:** Python, FastAPI, SQLAlchemy (async), SQLite
- **Frontend:** React, TypeScript, Vite

## Требования

- Python 3.11+
- Node.js 18+

## Запуск

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload          # http://localhost:8000
```

API будет доступно на `http://localhost:8000`.
Документация Swagger: `http://localhost:8000/docs`.

При первом запуске база создаётся автоматически и заполняется 10 демо-заявками.

### Frontend

```bash
cd frontend
npm install
npm run dev                        # http://localhost:5173
```

Откройте `http://localhost:5173` в браузере.

## Авторизация

Для входа используйте аккаунт администратора:

- **Логин:** `admin`
- **Пароль:** `admin`

Администратор нужен только для удаления заявок. Просмотр, создание, изменение статуса и фильтрация доступны всем пользователям без авторизации.

## Возможности

- Создание, просмотр, изменение статуса и удаление (админ) заявок
- Фильтрация по статусу (`new`, `in_progress`, `done`) и приоритету (`low`, `normal`, `high`)
- Поиск по заголовку и описанию (с дебаунсом)
- Сортировка по дате создания и приоритету
- Пагинация
- Состояния загрузки, пустого списка и ошибок API

## Бизнес-правила

- Заявку в статуse `done` нельзя редактировать или удалять
- Нельзя перевести заявку из `done` обратно в другой статус

