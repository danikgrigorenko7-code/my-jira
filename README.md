# my-jira

my-jira — упрощённый трекер задач в стиле Jira. Приложение развёртывается через Docker Compose и состоит из React-фронтенда, Express-бэкенда, сервиса полнотекстового поиска на Elasticsearch, PostgreSQL и Nginx.

Интерфейс полностью переведён на русский язык. Пользователи могут создавать проекты и задачи, назначать исполнителей из списка зарегистрированных пользователей, менять статусы и приоритеты, просматривать историю изменений и искать задачи.

## Стек

- Фронтенд: React 18.3, TypeScript 5.5, Vite 5.4, Nginx 1.27
- Бэкенд: Node.js 20, Express 4.19, JavaScript, pg 8.11, jsonwebtoken 9, bcryptjs 2.4
- Поиск: Node.js 20, Express 4.19, JavaScript, @elastic/elasticsearch 8.13
- База данных: PostgreSQL 16
- Поисковый движок: Elasticsearch 8.13
- Аутентификация: JWT в httpOnly cookie

## Сервисы

| Сервис | Порт | Назначение |
| --- | --- | --- |
| frontend | 80 на хосте | Отдаёт собранное React-приложение и проксирует запросы /api/ |
| backend | 3000 внутри сети Docker | Аутентификация, пользователи, проекты, задачи, переходы статусов и история |
| search | 3001 внутри сети Docker | Индексация задач и полнотекстовый поиск через Elasticsearch |
| postgres | 5432 внутри сети Docker | Основное хранилище данных |
| elasticsearch | 9200 внутри сети Docker | Хранение поискового индекса |

На хост публикуется только фронтенд. Бэкенд и сервис поиска доступны только другим контейнерам через Nginx по путям /api/ и /api/search.

## Интерфейс

Приложение содержит следующие страницы:

- / — список задач с фильтрами по проекту и статусу, пагинацией и модальным окном создания проекта
- /issues/new — форма создания задачи с выбором проекта, приоритета и исполнителя
- /issues/:id — карточка задачи с редактированием полей, сменой статуса и историей изменений
- /search — полнотекстовый поиск задач по названию, описанию и исполнителю
- /login и /register — вход и регистрация
- * — страница 404

В списках и карточках отображаются русские названия статусов и приоритетов, автор задачи и исполнитель. Пустой исполнитель обозначается как «Не назначен». Даты форматируются в локали ru-RU.

Приложение имеет собственный SVG-логотип в стиле Jira и Linear. Логотип реализован компонентом frontend/src/components/Logo.tsx: градиентный квадрат со скруглёнными углами, белая галочка и декоративная точка. Компонент поддерживает размер через параметр size и содержит доступную подпись «Логотип my-jira».

## Быстрый старт

Создайте файл окружения:

```bash
cp .env.example .env
```

При необходимости измените значения в .env. Переменная JWT_SECRET обязательна для подписи токенов.

| Переменная | Назначение |
| --- | --- |
| POSTGRES_USER | Имя пользователя PostgreSQL |
| POSTGRES_PASSWORD | Пароль пользователя PostgreSQL |
| POSTGRES_DB | Название базы данных |
| JWT_SECRET | Секрет для подписи JWT |

Соберите и запустите все сервисы в фоновом режиме:

```bash
docker compose up --build -d
```

Проверьте, что контейнеры запущены. PostgreSQL и Elasticsearch получают статус healthy после прохождения проверок:

```bash
docker compose ps
```

Фронтенд доступен по адресу http://localhost/.

При старте бэкенда миграции базы данных применяются автоматически.

## Проверка работоспособности

Проверка бэкенда через Nginx:

```bash
curl http://localhost/api/health
```

Ожидаемый ответ:

```json
{
  "status": "ok",
  "service": "backend"
}
```

Проверка сервиса поиска изнутри контейнера:

```bash
docker compose exec search wget -qO- http://localhost:3001/health
```

Ожидаемый ответ:

```json
{
  "status": "ok",
  "service": "search"
}
```

## Аутентификация

Аутентификация использует JSON Web Token, который хранится в httpOnly cookie с именем token. Cookie имеет SameSite=Lax и срок жизни 24 часа. Фронтенд не читает токен: браузер отправляет cookie автоматически, а Nginx проксирует запросы с учётом credentials.

Регистрация открыта. Без входа пользователю доступны только страницы /login и /register. Публичные эндпоинты API: /api/health, /api/auth/register, /api/auth/login и /api/auth/logout. Все остальные эндпоинты API и страницы приложения требуют действующий токен.

## Модель данных

### users

| Поле | Тип | Описание |
| --- | --- | --- |
| id | uuid | Первичный ключ |
| email | text | Уникальная электронная почта |
| password_hash | text | Хеш пароля |
| created_at | timestamptz | Дата регистрации |

### projects

| Поле | Тип | Описание |
| --- | --- | --- |
| id | uuid | Первичный ключ |
| key | text | Уникальный ключ проекта из 2–10 заглавных латинских букв или цифр |
| name | text | Название проекта |
| description | text | Описание проекта |
| owner_id | uuid | Ссылка на пользователя-владельца |
| created_at | timestamptz | Дата создания |

### issues

| Поле | Тип | Описание |
| --- | --- | --- |
| id | uuid | Первичный ключ |
| project_id | uuid | Ссылка на проект |
| title | text | Название задачи |
| description | text | Описание задачи |
| status | text | Статус задачи |
| priority | text | Приоритет задачи |
| assignee | text | Электронная почта исполнителя |
| author_id | uuid | Ссылка на пользователя-автора |
| result_url | text | Ссылка на решение задачи |
| result_comment | text | Комментарий к решению |
| deleted_at | timestamptz | Дата мягкого удаления, NULL для активных задач |
| created_at | timestamptz | Дата создания |
| updated_at | timestamptz | Дата последнего обновления |

Поле author_id добавлено миграцией backend/src/migrations/1700000000002_add_issue_author.sql. Существующие задачи заполняются первым найденным пользователем по created_at и email, после чего поле получает ограничение NOT NULL.

Поля result_url, result_comment и deleted_at добавлены миграцией backend/src/migrations/1700000000003_add_issue_results_and_delete.sql. Задачи не удаляются физически: при удалении заполняется deleted_at, а задача перестаёт возвращаться API и поиском.

Поле author_email не хранится в таблице issues. Оно вычисляется при чтении задачи через JOIN с таблицей users и возвращается API.

## Правила доступа к задачам

- Редактировать название, описание и приоритет может только автор задачи.
- Менять статус может автор или исполнитель. Если исполнитель не назначен, статус меняет только автор.
- Заполнять ссылку на решение и комментарий к решению может автор или исполнитель.
- Перевести задачу в статусы review или done можно только при заполненных result_url и result_comment.
- Удалять задачу может только автор. Удаление мягкое: задача остаётся в базе, но скрывается из списков, карточки и поиска.

### workflow_transitions

| Поле | Тип | Описание |
| --- | --- | --- |
| id | serial | Первичный ключ |
| from_status | text | Исходный статус |
| to_status | text | Целевой статус |

### issue_history

| Поле | Тип | Описание |
| --- | --- | --- |
| id | uuid | Первичный ключ |
| issue_id | uuid | Ссылка на задачу |
| field | text | Изменённое поле |
| old_value | text | Старое значение |
| new_value | text | Новое значение |
| changed_by | uuid | Ссылка на пользователя, внёсшего изменение |
| changed_at | timestamptz | Дата изменения |

## Статусы и приоритеты

В API и базе данных используются английские ключи. Русские подписи применяются только на фронтенде.

| Ключ статуса | Подпись в интерфейсе |
| --- | --- |
| todo | К выполнению |
| in_progress | В работе |
| review | На проверке |
| done | Готово |

| Ключ приоритета | Подпись в интерфейсе |
| --- | --- |
| low | Низкий |
| medium | Средний |
| high | Высокий |
| critical | Критический |

### Допустимые переходы статусов

| Текущий статус | Допустимые следующие статусы |
| --- | --- |
| todo | in_progress |
| in_progress | review, todo |
| review | done, in_progress |
| done | in_progress |

## Справочник API

| Метод | Путь | Описание |
| --- | --- | --- |
| GET | /api/health | Проверка работоспособности бэкенда |
| POST | /api/auth/register | Регистрация пользователя и установка cookie аутентификации |
| POST | /api/auth/login | Вход и установка cookie аутентификации |
| POST | /api/auth/logout | Очистка cookie аутентификации |
| GET | /api/auth/me | Получение текущего пользователя |
| GET | /api/users | Список зарегистрированных пользователей для выбора исполнителя |
| GET | /api/projects | Список всех проектов |
| POST | /api/projects | Создание проекта |
| POST | /api/issues | Создание задачи |
| GET | /api/issues | Список задач с фильтрами project_id, status, limit и offset |
| GET | /api/issues/:id | Получение задачи с последней историей изменений |
| PATCH | /api/issues/:id | Обновление полей задачи и применение перехода статуса |
| DELETE | /api/issues/:id | Мягкое удаление задачи автором |
| GET | /api/issues/:id/history | Пагинированная история изменений задачи |
| GET | /api/search | Полнотекстовый поиск с параметрами q, status, limit и offset |

### GET /api/users

Возвращает только идентификаторы и электронную почту пользователей. Список отсортирован по email по возрастанию и предназначен для выбора исполнителя.

```json
[
  {
    "id": "USER_ID",
    "email": "user@example.com"
  }
]
```

### Поля задачи в ответах API

POST /api/issues, GET /api/issues и GET /api/issues/:id возвращают поля author_id, author_email, result_url, result_comment и deleted_at. Поле author_id записывается из текущего пользователя при создании задачи. Поле author_email вычисляется через JOIN с users.

Поля result_url и result_comment заполняются автором или исполнителем. Они обязательны при переводе задачи в статусы review и done. Активные задачи возвращаются с deleted_at равным null.

При PATCH /api/issues/:id поле author_id изменить нельзя: оно отсутствует в списке разрешённых полей. Если в теле запроса передан только author_id, API возвращает HTTP 422 с ошибкой no fields to update.

## Примеры использования

### Регистрация автора задачи

Зарегистрируйте первого пользователя и сохраните cookie в отдельный файл. Ожидаемый результат — HTTP 201 с объектом пользователя и заголовком Set-Cookie.

```bash
curl -i -c /tmp/author-cookies.txt -X POST http://localhost/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"a@b.com","password":"secret1"}'
```

### Регистрация второго пользователя для назначения

Зарегистрируйте второго пользователя и сохраните его cookie в другой файл. Он будет использоваться как исполнитель задачи.

```bash
curl -i -c /tmp/assignee-cookies.txt -X POST http://localhost/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"colleague@example.com","password":"secret1"}'
```

### Получение списка пользователей

Запросите список пользователей с cookie автора. Ожидаемый результат — HTTP 200 с массивом объектов id и email, отсортированных по email.

```bash
curl -i -b /tmp/author-cookies.txt http://localhost/api/users
```

Пример ответа:

```json
[
  {
    "id": "AUTHOR_ID",
    "email": "a@b.com"
  },
  {
    "id": "ASSIGNEE_ID",
    "email": "colleague@example.com"
  }
]
```

### Создание проекта

Создайте проект с cookie автора. Ожидаемый результат — HTTP 201 и объект проекта. Скопируйте его id для следующих команд.

```bash
curl -i -b /tmp/author-cookies.txt -X POST http://localhost/api/projects \
  -H "Content-Type: application/json" \
  -d '{"key":"PROJ","name":"First project"}'
```

### Создание задачи на другого пользователя

Создайте задачу в проекте. В поле assignee передаётся email существующего пользователя, полученный из GET /api/users. Замените PROJECT_ID на id проекта. Ожидаемый результат — HTTP 201 и объект задачи со статусом todo.

```bash
curl -i -b /tmp/author-cookies.txt -X POST http://localhost/api/issues \
  -H "Content-Type: application/json" \
  -d '{"project_id":"PROJECT_ID","title":"First issue","priority":"high","assignee":"colleague@example.com"}'
```

### Проверка автора задачи

Получите задачу по id. Замените ISSUE_ID на id задачи. Ожидаемый результат — HTTP 200 с полями задачи, author_id, author_email и массивом history.

```bash
curl -i -b /tmp/author-cookies.txt http://localhost/api/issues/ISSUE_ID
```

Пример ответа:

```json
{
  "id": "ISSUE_ID",
  "project_id": "PROJECT_ID",
  "title": "First issue",
  "description": null,
  "status": "todo",
  "priority": "high",
  "assignee": "colleague@example.com",
  "author_id": "AUTHOR_ID",
  "author_email": "a@b.com",
  "result_url": null,
  "result_comment": null,
  "deleted_at": null,
  "created_at": "2026-01-01T00:00:00.000Z",
  "updated_at": "2026-01-01T00:00:00.000Z",
  "history": [
    {
      "id": "HISTORY_ID",
      "issue_id": "ISSUE_ID",
      "field": "created",
      "old_value": null,
      "new_value": null,
      "changed_by": "AUTHOR_ID",
      "changed_at": "2026-01-01T00:00:00.000Z"
    }
  ]
}
```

### Попытка изменить автора

Отправьте author_id в PATCH. Поле не входит в список разрешённых, поэтому при отсутствии других полей API возвращает HTTP 422 с ошибкой no fields to update. Автор задачи остаётся прежним.

```bash
curl -i -b /tmp/author-cookies.txt -X PATCH http://localhost/api/issues/ISSUE_ID \
  -H "Content-Type: application/json" \
  -d '{"author_id":"ASSIGNEE_ID"}'
```

### Список задач проекта

Получите задачи проекта. Ожидаемый результат — HTTP 200 с массивом items и значением total. Каждый элемент содержит author_id и author_email.

```bash
curl -i -b /tmp/author-cookies.txt "http://localhost/api/issues?project_id=PROJECT_ID"
```

### Смена статуса

Переведите задачу из todo в in_progress. Ожидаемый результат — HTTP 200 с обновлённым статусом и записью в истории.

```bash
curl -i -b /tmp/author-cookies.txt -X PATCH http://localhost/api/issues/ISSUE_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress"}'
```

### Заполнение решения и перевод в review

Заполните ссылку и комментарий к решению и переведите задачу из in_progress в review. Ожидаемый результат — HTTP 200 с заполненными result_url и result_comment. Если хотя бы одно поле пустое, API возвращает HTTP 422.

```bash
curl -i -b /tmp/assignee-cookies.txt -X PATCH http://localhost/api/issues/ISSUE_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"review","result_url":"https://example.com/solution","result_comment":"Что было сделано"}'
```

### Мягкое удаление задачи

Удалить задачу может только автор. Ожидаемый результат — HTTP 204. Последующий GET /api/issues/:id возвращает HTTP 404, задача пропадает из списка и поиска, но остаётся в PostgreSQL с заполненным deleted_at.

```bash
curl -i -b /tmp/author-cookies.txt -X DELETE http://localhost/api/issues/ISSUE_ID
```

### История изменений

Получите историю задачи. Ожидаемый результат — HTTP 200 с записями created и status.

```bash
curl -i -b /tmp/author-cookies.txt http://localhost/api/issues/ISSUE_ID/history
```

### Поиск задач

Найдите задачу по названию. Ожидаемый результат — HTTP 200 с задачей в массиве items.

```bash
curl -i -b /tmp/author-cookies.txt "http://localhost/api/search?q=First"
```

Поиск с фильтром по статусу. Ожидаемый результат — HTTP 200. Задача возвращается для статуса in_progress после смены статуса.

```bash
curl -i -b /tmp/author-cookies.txt "http://localhost/api/search?q=First&status=in_progress"
```

### Выход

Завершите сеанс. Ожидаемый результат — HTTP 204 и очищенная cookie. Последующий запрос к /api/auth/me возвращает HTTP 401.

```bash
curl -i -b /tmp/author-cookies.txt -c /tmp/author-cookies.txt -X POST http://localhost/api/auth/logout
```

## Локализация

Интерфейс полностью на русском языке. Перевод не затрагивает API и базу данных: на уровне API и PostgreSQL используются английские ключи todo, in_progress, review, done, low, medium, high и critical.

Перевод выполняется на стороне фронтенда через словари в frontend/src/utils/translations.ts:

- statusTranslations — русские подписи статусов
- priorityTranslations — русские подписи приоритетов
- fieldTranslations — русские подписи полей в истории изменений
- formatDate — форматирование дат в локали ru-RU
- translateApiError — перевод ошибок бэкенда для отображения

Ключи статусов и приоритетов нельзя переводить в API или базе данных. Elasticsearch индексирует исходные значения status и priority, а поиск фильтрует задачи по английским ключам. Изменение ключей сломает существующий индекс, фильтры поиска и историю изменений.

Бэкенд возвращает ошибки на английском языке. Фронтенд сопоставляет их с русскими сообщениями через translateApiError.

## Известные ограничения

- Поиск не переиндексирует существующие задачи при запуске сервиса поиска.
- Если сервис поиска недоступен, новая задача не попадает в поисковый индекс. При этом задача сохраняется в PostgreSQL.
- Переходы статусов захардкожены на клиенте и на бэкенде, а также хранятся в таблице workflow_transitions. Если менять правила перехода, нужно обновлять и базу данных, и код фронтенда.
- Nginx разрешает имя хоста search при запуске. После пересоздания контейнера search командой docker compose up --build search нужно перезапустить frontend, чтобы избежать временного ответа 502.
- Права доступа проверяются по автору и исполнителю задачи. Глобальных ролей и администраторов нет.
- Проекты нельзя удалить. Задачи удаляются мягко: запись остаётся в PostgreSQL с заполненным deleted_at.
- Задачи не поддерживают комментарии.
- Проекты не пагинируются. GET /api/projects возвращает все проекты.
- Исполнитель хранится как email-строка. Отдельные профили пользователей, имена и аватары не предусмотрены.

## Замечания по разработке

- Миграции базы данных выполняются автоматически при старте бэкенда через node src/migrate.js в Dockerfile CMD.
- При изменении зависимостей обновляйте lock-файлы командой npm install --package-lock-only в каталоге backend, frontend или search.
- Фронтенд собирается внутри Docker. Запуск Vite локально без Docker не поддерживается, поскольку Nginx проксирует /api/ на бэкенд.
- Миграция 1700000000002_add_issue_author.sql добавляет author_id, заполняет существующие задачи первым пользователем и устанавливает NOT NULL. Если в базе есть задачи, но нет ни одного пользователя, миграция завершится ошибкой.
- Elasticsearch получает полный объект задачи при создании и обновлении, включая author_email, result_url, result_comment и deleted_at. Поисковый запрос использует поля title, description и assignee, а также исключает документы с заполненным deleted_at.
- При мягком удалении задача сначала переиндексируется с deleted_at, затем документ удаляется из индекса. Если удаление из Elasticsearch не удалось, фильтр must_not не покажет задачу в поиске.
- Автоматизированные тесты в репозитории не предусмотрены.

## Структура репозитория

```text
my-jira/
  backend/
    src/
      middleware/
      migrations/
      routes/
      config.js
      db.js
      index.js
      migrate.js
      searchClient.js
  docs/
    design.md
  frontend/
    src/
      api/
      auth/
      components/
      pages/
      utils/
      App.tsx
      index.css
      main.tsx
    nginx.conf
  search/
    src/
      middleware/
      routes/
      config.js
      es.js
      index.js
  docker-compose.yml
  .env.example
  README.md
```
