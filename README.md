# my-jira

my-jira — упрощённый трекер задач в стиле Jira. Приложение развёртывается через Docker Compose и состоит из React-фронтенда, Express-бэкенда, сервиса полнотекстового поиска на Elasticsearch, PostgreSQL и Nginx.

Интерфейс полностью переведён на русский язык. Пользователи могут создавать проекты и задачи, назначать исполнителей, работать с историей изменений и искать задачи. Для каждой задачи определены две роли: автор и исполнитель. Автор редактирует детали задачи и удаляет её, исполнитель меняет статус и заполняет решение. Удаление задач мягкое: запись остаётся в PostgreSQL, но скрывается из API и поиска.

## Возможности

- Регистрация и вход с аутентификацией через JWT в httpOnly cookie.
- Создание проектов и задач, выбор проекта, приоритета и исполнителя.
- Разграничение прав автора и исполнителя на редактирование, смену статуса, заполнение решения и удаление.
- Обязательные `result_url` и `result_comment` при переводе задачи в `review` или `done`.
- Мягкое удаление задач через `deleted_at` без физического удаления из PostgreSQL.
- История изменений задачи с автором и временем каждого изменения.
- Полнотекстовый поиск по названию, описанию и исполнителю через Elasticsearch.
- Синхронная индексация и удаление документов в Elasticsearch из бэкенда.
- Русские подписи статусов, приоритетов, полей и ошибок API.
- Документация дизайн-системы и UML-диаграммы в формате Mermaid.

## Стек

- Фронтенд: React 18.3, TypeScript 5.5, Vite 5.4, Nginx 1.27
- Бэкенд: Node.js 20, Express 4.19, JavaScript, pg 8.11, jsonwebtoken 9, bcryptjs 2.4
- Поиск: Node.js 20, Express 4.19, JavaScript, @elastic/elasticsearch 8.13
- База данных: PostgreSQL 16
- Поисковый движок: Elasticsearch 8.13
- Аутентификация: JWT в httpOnly cookie

## Архитектура и сервисы

| Сервис | Порт | Назначение |
| --- | --- | --- |
| frontend | 80 на хосте | Отдаёт собранное React-приложение и проксирует запросы `/api/` |
| backend | 3000 внутри сети Docker | Аутентификация, пользователи, проекты, задачи, проверка прав, результаты, мягкое удаление и история |
| search | 3001 внутри сети Docker | Индексация, полнотекстовый поиск и удаление документов через Elasticsearch |
| postgres | 5432 внутри сети Docker | Основное хранилище данных |
| elasticsearch | 9200 внутри сети Docker | Хранение поискового индекса |

На хост публикуется только фронтенд. Nginx отдаёт статику React, проксирует `/api/` в Backend API, а `/api/search` — напрямую в Search Service. Бэкенд и сервис поиска недоступны с хоста напрямую.

Подробная схема компонентов находится в `docs/uml/component.md`.

## Интерфейс

Приложение содержит следующие страницы:

- `/` — список задач с фильтрами по проекту и статусу, пагинацией и модальным окном создания проекта
- `/issues/new` — форма создания задачи с выбором проекта, приоритета и исполнителя
- `/issues/:id` — карточка задачи с редактированием полей, сменой статуса, блоком решения, историей изменений и удалением
- `/search` — полнотекстовый поиск задач по названию, описанию и исполнителю
- `/login` и `/register` — вход и регистрация
- `*` — страница 404

В списках и карточках отображаются русские названия статусов и приоритетов, автор задачи и исполнитель. Пустой исполнитель обозначается как «Не назначен». Для выполненных задач в списке показывается отметка «Есть решение». Даты форматируются в локали `ru-RU`.

В карточке задачи:

- Поля названия, описания и приоритета доступны только автору.
- Селект статуса доступен автору и исполнителю; перевод в «Готово» доступен только автору.
- Поля решения доступны автору и исполнителю.
- Автор видит бейдж «Вы автор» и кнопку «Удалить задачу».
- Исполнитель видит бейдж «Вы исполнитель».
- При выборе статуса `review` или `done` клиент проверяет, что ссылка и комментарий к решению заполнены.

Приложение имеет собственный SVG-логотип в стиле Jira и Linear. Логотип реализован компонентом `frontend/src/components/Logo.tsx`: градиентный квадрат со скруглёнными углами, белая галочка и декоративная точка. Компонент поддерживает размер через параметр `size` и содержит доступную подпись «Логотип my-jira».

## Быстрый старт

Создайте файл окружения:

```bash
cp .env.example .env
```

При необходимости измените значения в `.env`. Переменная `JWT_SECRET` обязательна для подписи токенов.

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

Проверьте, что контейнеры запущены. PostgreSQL и Elasticsearch получают статус `healthy` после прохождения проверок:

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

Аутентификация использует JSON Web Token, который хранится в httpOnly cookie с именем `token`. Cookie имеет `SameSite=Lax` и срок жизни 24 часа. Фронтенд не читает токен: браузер отправляет cookie автоматически, а Nginx проксирует запросы с учётом credentials.

Регистрация открыта. Без входа пользователю доступны только страницы `/login` и `/register`. Публичные эндпоинты API: `/api/health`, `/api/auth/register`, `/api/auth/login` и `/api/auth/logout`. Все остальные эндпоинты API и страницы приложения требуют действующий токен.

После входа бэкенд возвращает объект пользователя с `id` и `email`. Права на конкретную задачу определяются сравнением текущего пользователя с `author_id` и `assignee` задачи.

## Роли и права

Роли не хранятся отдельно и не назначаются глобально. Для каждой задачи роль определяется автоматически:

- автор — пользователь, чей `id` совпадает с `author_id` задачи;
- исполнитель — пользователь, чей `email` совпадает с `assignee` задачи;
- остальные аутентифицированные пользователи не имеют прав на изменение задачи.

| Действие | Автор | Исполнитель | Другой пользователь |
| --- | --- | --- | --- |
| Просмотр задач, истории и поиск | да | да | да |
| Создание проекта и задачи | да | да | да |
| Изменение `title`, `description`, `priority` | да | нет, 403 | нет, 403 |
| Смена `status` | да | да, если назначен, кроме перевода в `done` | нет, 403 |
| Заполнение `result_url` и `result_comment` | да | да, если назначен | нет, 403 |
| Удаление задачи | да | нет, 403 | нет, 403 |
| Изменение `assignee` | да | да | да, отдельной проверки нет |

Если исполнитель не назначен, статус может менять только автор. Автор может менять статус и заполнять решение при любом исполнителе. Перевести задачу в `done` может только автор: исполнитель завершает работу переводом в `review`, после чего автор подтверждает готовность.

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
| deleted_at | timestamptz | Дата мягкого удаления, `NULL` для активных задач |
| created_at | timestamptz | Дата создания |
| updated_at | timestamptz | Дата последнего обновления |

Поле `author_id` добавлено миграцией `backend/src/migrations/1700000000002_add_issue_author.sql`. Существующие задачи заполняются первым найденным пользователем по `created_at` и email, после чего поле получает ограничение `NOT NULL`.

Поля `result_url`, `result_comment` и `deleted_at` добавлены миграцией `backend/src/migrations/1700000000003_add_issue_results_and_delete.sql`. Там же создан индекс `issues_deleted_at_idx` на `deleted_at`.

Задачи не удаляются физически. При удалении заполняется `deleted_at`, а задача перестаёт возвращаться API и поиском. Запись остаётся в таблице `issues`.

Поле `author_email` не хранится в таблице `issues`. Оно вычисляется при чтении задачи через JOIN с таблицей `users` и возвращается API.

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

## Статусы, приоритеты и переходы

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

Для переходов в `review` и `done` обязательны непустые `result_url` и `result_comment`. Проверка выполняется и на клиенте, и на бэкенде. Переход `review -> done` выполняет только автор задачи.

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
| GET | /api/issues | Список активных задач с фильтрами `project_id`, `status`, `limit` и `offset` |
| GET | /api/issues/:id | Получение активной задачи с последней историей изменений |
| PATCH | /api/issues/:id | Обновление полей задачи, решения и применение перехода статуса |
| DELETE | /api/issues/:id | Мягкое удаление задачи автором |
| GET | /api/issues/:id/history | Пагинированная история активной задачи |
| GET | /api/search | Полнотекстовый поиск с параметрами `q`, `status`, `limit` и `offset` |

Внутренние эндпоинты Search Service доступны только внутри сети Docker:

| Метод | Путь | Описание |
| --- | --- | --- |
| POST | /internal/index | Индексация или переиндексация задачи |
| DELETE | /internal/index/:id | Удаление задачи из индекса Elasticsearch |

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

`POST /api/issues`, `GET /api/issues` и `GET /api/issues/:id` возвращают поля `author_id`, `author_email`, `result_url`, `result_comment` и `deleted_at`. Поле `author_id` записывается из текущего пользователя при создании задачи. Поле `author_email` вычисляется через JOIN с `users`.

Поля `result_url` и `result_comment` заполняются автором или исполнителем. Они обязательны при переводе задачи в статусы `review` и `done`. Активные задачи возвращаются с `deleted_at` равным `null`.

При `PATCH /api/issues/:id` поле `author_id` изменить нельзя: оно отсутствует в списке разрешённых полей. Если в теле запроса передан только `author_id`, API возвращает HTTP 422 с ошибкой `no fields to update`.

## Мягкое удаление и поиск

При удалении задачи автором бэкенд выполняет следующие шаги:

1. Проверяет JWT и формат `id`.
2. Ищет активную задачу с `deleted_at IS NULL`.
3. Сравнивает текущего пользователя с `author_id` и возвращает 403, если пользователь не автор.
4. Выполняет `UPDATE issues SET deleted_at = now()`.
5. Отправляет `POST /internal/index` в Search Service, чтобы переиндексировать документ с заполненным `deleted_at`.
6. Отправляет `DELETE /internal/index/:id` в Search Service, чтобы удалить документ из индекса.
7. Возвращает `204 No Content`.

Удалённая задача:

- не возвращается в `GET /api/issues`;
- не возвращается в `GET /api/issues/:id`, вместо неё приходит 404;
- не возвращается в `GET /api/issues/:id/history`, вместо неё приходит 404;
- не находится через `GET /api/search`;
- остаётся в PostgreSQL с заполненным `deleted_at`.

Поисковый запрос дополнительно содержит `must_not: { exists: { field: 'deleted_at' } }`. Это страховка на случай, если документ с флагом удаления остался в индексе. Если удаление из Elasticsearch не удалось, задача всё равно скрыта из API, но может остаться в поиске до следующей переиндексации.

## Ошибки прав и валидации

| HTTP | Ошибка | Причина |
| --- | --- | --- |
| 401 | unauthorized | Нет действующей cookie аутентификации |
| 403 | only author can edit issue details | Не автор пытается изменить `title`, `description` или `priority` |
| 403 | only assignee can change status | Пользователь не автор и не назначенный исполнитель |
| 403 | only author can complete issue | Исполнитель пытается перевести задачу в `done` |
| 403 | only author or assignee can update result | Пользователь не автор и не назначенный исполнитель |
| 403 | only author can delete issue | Не автор пытается удалить задачу |
| 404 | issue not found | Задача не существует или уже мягко удалена |
| 422 | result_url and result_comment are required to complete the issue | Переход в `review` или `done` без решения |
| 409 | invalid status transition | Переход отсутствует в `workflow_transitions` |

## Примеры использования

### Регистрация автора задачи

Зарегистрируйте первого пользователя и сохраните cookie в отдельный файл. Ожидаемый результат — HTTP 201 с объектом пользователя и заголовком `Set-Cookie`.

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

Запросите список пользователей с cookie автора. Ожидаемый результат — HTTP 200 с массивом объектов `id` и `email`, отсортированных по email.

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

Создайте проект с cookie автора. Ожидаемый результат — HTTP 201 и объект проекта. Скопируйте его `id` для следующих команд.

```bash
curl -i -b /tmp/author-cookies.txt -X POST http://localhost/api/projects \
  -H "Content-Type: application/json" \
  -d '{"key":"PROJ","name":"First project"}'
```

### Создание задачи на другого пользователя

Создайте задачу в проекте. В поле `assignee` передаётся email существующего пользователя, полученный из `GET /api/users`. Замените `PROJECT_ID` на `id` проекта. Ожидаемый результат — HTTP 201 и объект задачи со статусом `todo`.

```bash
curl -i -b /tmp/author-cookies.txt -X POST http://localhost/api/issues \
  -H "Content-Type: application/json" \
  -d '{"project_id":"PROJECT_ID","title":"First issue","priority":"high","assignee":"colleague@example.com"}'
```

### Проверка задачи и автора

Получите задачу по `id`. Замените `ISSUE_ID` на `id` задачи. Ожидаемый результат — HTTP 200 с полями задачи, `author_id`, `author_email`, `result_url`, `result_comment`, `deleted_at` и массивом `history`.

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

### Попытка изменить детали задачи не автором

Исполнитель или другой пользователь получает HTTP 403 при попытке изменить `title`, `description` или `priority`. Поля в интерфейсе для них заблокированы.

```bash
curl -i -b /tmp/assignee-cookies.txt -X PATCH http://localhost/api/issues/ISSUE_ID \
  -H "Content-Type: application/json" \
  -d '{"title":"Изменённое название"}'
```

Ожидаемый ответ:

```json
{
  "error": "only author can edit issue details"
}
```

### Попытка изменить автора

Отправьте `author_id` в `PATCH`. Поле не входит в список разрешённых, поэтому при отсутствии других полей API возвращает HTTP 422 с ошибкой `no fields to update`. Автор задачи остаётся прежним.

```bash
curl -i -b /tmp/author-cookies.txt -X PATCH http://localhost/api/issues/ISSUE_ID \
  -H "Content-Type: application/json" \
  -d '{"author_id":"ASSIGNEE_ID"}'
```

### Список задач проекта

Получите активные задачи проекта. Ожидаемый результат — HTTP 200 с массивом `items` и значением `total`. Каждый элемент содержит `author_id`, `author_email`, `result_url`, `result_comment` и `deleted_at`.

```bash
curl -i -b /tmp/author-cookies.txt "http://localhost/api/issues?project_id=PROJECT_ID"
```

### Смена статуса исполнителем

Переведите задачу из `todo` в `in_progress`. Ожидаемый результат — HTTP 200 с обновлённым статусом и записью в истории.

```bash
curl -i -b /tmp/assignee-cookies.txt -X PATCH http://localhost/api/issues/ISSUE_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress"}'
```

### Заполнение решения и перевод в review

Заполните ссылку и комментарий к решению и переведите задачу из `in_progress` в `review`. Ожидаемый результат — HTTP 200 с заполненными `result_url` и `result_comment`. Если хотя бы одно поле пустое, API возвращает HTTP 422.

```bash
curl -i -b /tmp/assignee-cookies.txt -X PATCH http://localhost/api/issues/ISSUE_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"review","result_url":"https://example.com/solution","result_comment":"Что было сделано"}'
```

Пример ответа:

```json
{
  "id": "ISSUE_ID",
  "status": "review",
  "result_url": "https://example.com/solution",
  "result_comment": "Что было сделано",
  "deleted_at": null
}
```

### Завершение задачи автором

После проверки решения автор переводит задачу из `review` в `done`. Ожидаемый результат — HTTP 200. Если тот же запрос отправит исполнитель, API вернёт HTTP 403 с ошибкой `only author can complete issue`.

```bash
curl -i -b /tmp/author-cookies.txt -X PATCH http://localhost/api/issues/ISSUE_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}'
```

### Мягкое удаление задачи

Удалить задачу может только автор. Ожидаемый результат — HTTP 204. Последующий `GET /api/issues/:id` возвращает HTTP 404, задача пропадает из списка и поиска, но остаётся в PostgreSQL с заполненным `deleted_at`.

```bash
curl -i -b /tmp/author-cookies.txt -X DELETE http://localhost/api/issues/ISSUE_ID
```

### История изменений

Получите историю активной задачи. Ожидаемый результат — HTTP 200 с записями `created`, `status` и `result_url`/`result_comment`, если решение изменялось.

```bash
curl -i -b /tmp/author-cookies.txt http://localhost/api/issues/ISSUE_ID/history
```

### Поиск задач

Найдите задачу по названию. Ожидаемый результат — HTTP 200 с задачей в массиве `items`. В ответе есть `result_url`, `result_comment` и `score`, а удалённые задачи отсутствуют.

```bash
curl -i -b /tmp/author-cookies.txt "http://localhost/api/search?q=First"
```

Пример ответа:

```json
{
  "items": [
    {
      "id": "ISSUE_ID",
      "project_id": "PROJECT_ID",
      "title": "First issue",
      "status": "review",
      "assignee": "colleague@example.com",
      "result_url": "https://example.com/solution",
      "result_comment": "Что было сделано",
      "score": 1.0
    }
  ],
  "total": 1
}
```

Поиск с фильтром по статусу. Ожидаемый результат — HTTP 200. Задача возвращается для статуса `review` после заполнения решения.

```bash
curl -i -b /tmp/author-cookies.txt "http://localhost/api/search?q=First&status=review"
```

### Выход

Завершите сеанс. Ожидаемый результат — HTTP 204 и очищенная cookie. Последующий запрос к `/api/auth/me` возвращает HTTP 401.

```bash
curl -i -b /tmp/author-cookies.txt -c /tmp/author-cookies.txt -X POST http://localhost/api/auth/logout
```

## Локализация

Интерфейс полностью на русском языке. Перевод не затрагивает API и базу данных: на уровне API и PostgreSQL используются английские ключи `todo`, `in_progress`, `review`, `done`, `low`, `medium`, `high` и `critical`.

Перевод выполняется на стороне фронтенда через словари в `frontend/src/utils/translations.ts`:

- `statusTranslations` — русские подписи статусов;
- `priorityTranslations` — русские подписи приоритетов;
- `fieldTranslations` — русские подписи полей в истории изменений, включая `result_url` и `result_comment`;
- `formatDate` — форматирование дат в локали `ru-RU`;
- `translateApiError` — перевод ошибок бэкенда для отображения.

Ключи статусов и приоритетов нельзя переводить в API или базе данных. Elasticsearch индексирует исходные значения `status` и `priority`, а поиск фильтрует задачи по английским ключам. Изменение ключей сломает существующий индекс, фильтры поиска и историю изменений.

Бэкенд возвращает ошибки на английском языке. Фронтенд сопоставляет их с русскими сообщениями через `translateApiError`.

## Документация

| Файл | Содержание |
| --- | --- |
| docs/design.md | Дизайн-система: палитра, типографика, кнопки, формы, макеты и доступность |
| docs/uml/use-case.md | Варианты использования для гостя, автора и исполнителя |
| docs/uml/component.md | Компоненты Docker-архитектуры и связи между сервисами |
| docs/uml/sequence-create-issue.md | Последовательность создания задачи |
| docs/uml/sequence-delete-issue.md | Последовательность мягкого удаления задачи |
| docs/uml/state-issue.md | Жизненный цикл задачи и переходы статусов |

Все UML-диаграммы описаны в формате Mermaid и отображаются в Markdown-просмотрщиках с поддержкой Mermaid.

## Известные ограничения

- Глобальных ролей и администраторов нет. Права проверяются только по автору и исполнителю конкретной задачи.
- Поле `assignee` можно изменить через `PATCH` любому аутентифицированному пользователю: отдельной проверки прав для этого поля нет.
- Проекты нельзя удалить.
- Задачи удаляются только мягко. Физическое удаление и восстановление через API не предусмотрены.
- Если Search Service недоступен в момент удаления, документ может остаться в поиске до следующей переиндексации.
- Если Search Service недоступен при создании или обновлении задачи, задача сохраняется в PostgreSQL, но не попадает в индекс.
- Поиск не переиндексирует существующие задачи при запуске Search Service.
- Переходы статусов захардкожены на клиенте и на бэкенде, а также хранятся в таблице `workflow_transitions`. При изменении правил нужно обновлять все три места.
- Nginx разрешает имя хоста `search` при запуске. После пересоздания контейнера `search` командой `docker compose up --build search` нужно перезапустить `frontend`, чтобы избежать временного ответа 502.
- Обсуждения и комментарии к задачам не предусмотрены. `result_comment` описывает только решение.
- Файлы не загружаются: решение задаётся ссылкой и текстом.
- Проекты не пагинируются. `GET /api/projects` возвращает все проекты.
- Исполнитель хранится как email-строка. Профили пользователей, имена и аватары не предусмотрены.
- Автоматизированные тесты в репозитории не предусмотрены.

## Замечания по разработке

- Миграции базы данных выполняются автоматически при старте бэкенда через `node src/migrate.js` в Dockerfile CMD.
- При изменении зависимостей обновляйте lock-файлы командой `npm install --package-lock-only` в каталоге `backend`, `frontend` или `search`.
- Фронтенд собирается внутри Docker. Запуск Vite локально без Docker не поддерживается, поскольку Nginx проксирует `/api/` на бэкенд.
- Миграция `1700000000002_add_issue_author.sql` добавляет `author_id`, заполняет существующие задачи первым пользователем и устанавливает `NOT NULL`. Если в базе есть задачи, но нет ни одного пользователя, миграция завершится ошибкой.
- Миграция `1700000000003_add_issue_results_and_delete.sql` добавляет `result_url`, `result_comment`, `deleted_at` и индекс `issues_deleted_at_idx`.
- Elasticsearch получает полный объект задачи при создании и обновлении, включая `author_email`, `result_url`, `result_comment` и `deleted_at`.
- Поисковый запрос использует поля `title`, `description` и `assignee`, а документы с заполненным `deleted_at` исключаются через `must_not`.
- При мягком удалении задача сначала переиндексируется с `deleted_at`, затем документ удаляется из индекса. Это позволяет фильтру `must_not` скрыть задачу, если физическое удаление из Elasticsearch не удалось.
- Проверка прав выполняется на бэкенде. Фронтенд дополнительно блокирует недоступные поля и кнопки, но не заменяет серверную проверку.

## Структура репозитория

```text
my-jira/
  backend/
    src/
      middleware/
      migrations/
        1700000000000_init.sql
        1700000000001_projects_issues.sql
        1700000000002_add_issue_author.sql
        1700000000003_add_issue_results_and_delete.sql
      routes/
        auth.js
        health.js
        issues.js
        projects.js
      config.js
      db.js
      index.js
      migrate.js
      searchClient.js
  docs/
    design.md
    uml/
      use-case.md
      component.md
      sequence-create-issue.md
      sequence-delete-issue.md
      state-issue.md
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
        health.js
        internal.js
        search.js
      config.js
      es.js
      index.js
  docker-compose.yml
  .env.example
  README.md
```
