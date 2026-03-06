# Time Capsule — сервис коллективных зашифрованных посланий

Веб-приложение для создания коллективных зашифрованных «капсул времени». Участники оставляют сообщения, которые шифруются на клиенте (AES-256-GCM), а мастер-ключ расщепляется по схеме Шамира (k-of-n). Капсула открывается только когда достаточное количество участников предоставят свои секреты.

## Возможности

- **Сквозное шифрование** — сообщения шифруются в браузере (AES-256-GCM), сервер никогда не видит открытый текст
- **Пороговая криптография** — мастер-ключ разделяется по схеме Шамира (k-of-n), для открытия нужно согласие k из n участников
- **Коллективные капсулы** — каждый участник оставляет своё послание и хранит свой секрет
- **Управление временем** — можно задать дату автоматического открытия капсулы
- **Машина состояний** — капсула проходит стадии: приглашение → сбор сообщений → сбор депозитов → запечатана → открыта
- **Аудит-лог** — все действия с капсулой фиксируются
- **JWT с refresh-токенами** — access-токен 30 мин, refresh 7 дней
- **Argon2id** — хэширование паролей и деривация ключей

## Стек технологий

### Бэкенд
- **Python 3.13+** / **FastAPI** — асинхронный веб-фреймворк
- **SQLAlchemy 2.0** (async) — ORM
- **PostgreSQL 16** — база данных
- **Alembic** — миграции
- **Redis 7** — кэш и очередь задач
- **Celery** — фоновые задачи (проверка дат открытия, уведомления)
- **argon2-cffi** — хэширование паролей (Argon2id)
- **cryptography** — AES-256-GCM, Shamir SSS на сервере

### Фронтенд
- **React 18** / **TypeScript** / **Vite**
- **Material UI 6** — компоненты
- **React Query** — серверное состояние
- **React Router 6** — маршрутизация
- **Web Crypto API** — AES-256-GCM шифрование в браузере
- **Shamir SSS** — реализация на BigInt, совместимая с бэкендом

## Архитектура

### Модель доверия
Сервер хранит только шифротексты. Мастер-ключ существует только в памяти клиентов. Компрометация базы данных не раскрывает содержимое сообщений.

### Машина состояний капсулы

```
INVITATION → MESSAGE_COLLECTION → DEPOSIT_COLLECTION → SEALED → OPENED
     ↓              ↓                     ↓                ↓
  CANCELLED      CANCELLED            CANCELLED        CANCELLED
```

### Схема Шамира
- Создатель задаёт порог k (минимум 2)
- При запечатывании мастер-ключ разбивается на n долей
- Каждый участник шифрует свою долю своим паролем
- Для открытия нужно минимум k правильных секретов

## Требования

- Python 3.13+
- Node.js 20+
- PostgreSQL 16+
- Redis 7+
- Docker и Docker Compose (опционально)

## Быстрый старт

### Через Docker (рекомендуется)

```bash
# Клонируем
git clone https://github.com/yourusername/timecapsule.git
cd timecapsule

# Создаём .env файлы
make env

# Запускаем все сервисы (postgres, redis, миграции, бэкенд, фронтенд, celery)
make docker-up
```

Приложение будет доступно:
- Фронтенд: http://localhost:3000
- API: http://localhost:8000
- Документация API: http://localhost:8000/docs

### Ручная установка

#### Бэкенд

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Настроить .env (скопировать из .env.example)
cp .env.example .env

# Запустить миграции
alembic upgrade head

# Запустить сервер
uvicorn app.main:app --reload
```

#### Фронтенд

```bash
cd frontend
npm install

# Настроить окружение
cp .env.example .env.local

# Запустить dev-сервер
npm run dev
```

#### Только базы данных (для локальной разработки)

```bash
# Поднять postgres и redis в Docker
make db-up

# Остановить
make db-down
```

## Команды Makefile

```bash
make help             # Все доступные команды
make install          # Установить зависимости (бэк + фронт)
make dev-backend      # Запустить бэкенд
make dev-frontend     # Запустить фронтенд
make test             # Запустить тесты
make test-coverage    # Тесты с покрытием
make build            # Сборка для продакшена

# База данных
make migrate          # Применить миграции
make migrate-create   # Создать новую миграцию (autogenerate)
make migrate-down     # Откатить последнюю миграцию
make migrate-history  # История миграций

# Docker (разработка)
make docker-up        # Запустить все сервисы
make docker-down      # Остановить
make docker-build     # Пересобрать образы
make docker-logs      # Логи всех сервисов
make docker-restart   # Перезапустить
make db-up            # Только postgres + redis

# Docker (продакшен)
make docker-prod-up   # Запустить продакшен-стек
make docker-prod-down # Остановить

# Утилиты
make format           # Форматирование кода
make lint             # Линтинг
make clean            # Очистка кэшей
make backup-db        # Бэкап БД
make restore-db       # Восстановление БД
```

## Структура проекта

```
TimeCapsule/
├── backend/
│   ├── app/
│   │   ├── api/              # Эндпоинты (auth, users, capsules)
│   │   ├── core/             # Конфигурация, безопасность, celery
│   │   ├── crypto/           # AES-GCM, Shamir SSS, KDF (Argon2id)
│   │   ├── db/               # Подключение к БД
│   │   ├── domain/           # Бизнес-логика (машина состояний)
│   │   ├── models/           # SQLAlchemy модели
│   │   ├── schemas/          # Pydantic схемы
│   │   └── services/         # Сервисный слой (CRUD)
│   ├── alembic/              # Миграции
│   ├── alembic.ini
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/       # React-компоненты (Layout)
│   │   ├── contexts/         # AuthContext
│   │   ├── crypto/           # AES-GCM, Shamir SSS, KDF (Web Crypto)
│   │   ├── pages/            # Страницы (Home, Dashboard, Capsule, ...)
│   │   ├── services/         # API-клиенты (auth, capsules)
│   │   ├── styles/           # Тема MUI (dark + glassmorphism)
│   │   └── types/            # TypeScript типы
│   ├── nginx.conf            # Конфиг nginx для prod
│   ├── Dockerfile            # Multi-stage (dev + prod)
│   └── package.json
├── docker-compose.yml        # Dev-окружение
├── docker-compose.prod.yml   # Продакшен-стек
├── Makefile
└── README.md
```

## API-эндпоинты

### Аутентификация
| Метод | URL | Описание |
|-------|-----|----------|
| POST | `/api/v1/auth/register` | Регистрация |
| POST | `/api/v1/auth/login` | Вход (OAuth2 form) |
| POST | `/api/v1/auth/refresh` | Обновление токена |
| POST | `/api/v1/auth/logout` | Выход |

### Пользователи
| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/v1/users/me` | Текущий пользователь |
| PUT | `/api/v1/users/me` | Обновление профиля / смена пароля |

### Капсулы
| Метод | URL | Описание |
|-------|-----|----------|
| POST | `/api/v1/capsules/` | Создать капсулу |
| GET | `/api/v1/capsules/` | Мои капсулы |
| GET | `/api/v1/capsules/{id}` | Детали капсулы |
| POST | `/api/v1/capsules/{id}/transition` | Сменить состояние |
| POST | `/api/v1/capsules/{id}/participants` | Добавить участника |
| GET | `/api/v1/capsules/{id}/participants` | Список участников |
| POST | `/api/v1/capsules/{id}/invite/accept` | Принять приглашение |
| POST | `/api/v1/capsules/{id}/invite/decline` | Отклонить приглашение |
| POST | `/api/v1/capsules/{id}/message` | Отправить сообщение |
| GET | `/api/v1/capsules/{id}/message/status` | Статус сбора сообщений |
| POST | `/api/v1/capsules/{id}/deposit` | Добавить депозит пароля |
| POST | `/api/v1/capsules/{id}/unlock/submit` | Подать секрет |
| GET | `/api/v1/capsules/{id}/unlock/status` | Статус разблокировки |
| POST | `/api/v1/capsules/{id}/unlock/open` | Открыть капсулу |
| GET | `/api/v1/capsules/{id}/messages` | Сообщения (после открытия) |
| GET | `/api/v1/capsules/{id}/audit` | Аудит-лог |

## Переменные окружения

### Бэкенд (.env)
| Переменная | По умолчанию | Описание |
|-----------|-------------|----------|
| `DATABASE_URL` | `postgresql+asyncpg://...` | Строка подключения к PostgreSQL |
| `SECRET_KEY` | (случайная) | Секретный ключ для JWT |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `30` | Время жизни access-токена |
| `REFRESH_TOKEN_EXPIRE_DAYS` | `7` | Время жизни refresh-токена |
| `REDIS_URL` | `redis://localhost:6379` | Подключение к Redis |
| `BACKEND_CORS_ORIGINS` | `[...]` | Разрешённые CORS-источники |
| `SMTP_*` | — | Настройки SMTP для уведомлений |

### Фронтенд (.env.local)
| Переменная | По умолчанию | Описание |
|-----------|-------------|----------|
| `VITE_API_URL` | `http://localhost:8000` | URL бэкенда |
| `VITE_APP_NAME` | `Time Capsule` | Название приложения |

## Деплой в продакшен

1. Создать `.env` файл с продакшен-значениями:
```bash
POSTGRES_PASSWORD=secure_password_here
SECRET_KEY=your-256-bit-secret-key
BACKEND_CORS_ORIGINS='["https://your-domain.com"]'
FRONTEND_URL=https://your-domain.com
VITE_API_URL=https://your-domain.com/api/v1
```

2. Запустить продакшен-стек:
```bash
make docker-prod-up
```

Продакшен-стек включает:
- PostgreSQL с персистентным volume
- Redis
- Автоматические миграции при старте
- Backend на uvicorn с 4 воркерами
- Frontend через nginx (SPA + проксирование API)
- Celery worker + beat для фоновых задач
- `restart: unless-stopped` на всех сервисах

## Лицензия

MIT License
