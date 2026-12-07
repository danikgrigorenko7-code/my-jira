```mermaid
sequenceDiagram
    actor User as Пользователь (Автор)
    participant React as React
    participant Nginx as Nginx
    participant Backend as Backend API
    participant PostgreSQL as PostgreSQL
    participant Search as Search Service
    participant Elasticsearch as Elasticsearch

    User->>React: Нажимает «Удалить задачу» и подтверждает
    React->>Nginx: DELETE /api/issues/:id с Cookie
    Nginx->>Backend: Проксирует DELETE /api/issues/:id
    Backend->>Backend: Проверяет JWT
    Backend->>PostgreSQL: SELECT задачи по id с проверкой author_id и deleted_at
    PostgreSQL-->>Backend: Возвращает задачу

    alt Автор совпадает
        Backend->>PostgreSQL: UPDATE issues SET deleted_at = now()
        PostgreSQL-->>Backend: Задача помечена удалённой
        Backend->>Search: POST /internal/index с deleted_at
        Search->>Elasticsearch: Переиндексирует документ с флагом удаления
        Elasticsearch-->>Search: Подтверждает индексацию
        Search-->>Backend: 200 OK
        Backend->>Search: DELETE /internal/index/:id
        Search->>Elasticsearch: Удаляет документ из индекса
        Elasticsearch-->>Search: Подтверждает удаление
        Search-->>Backend: 200 OK
        Backend-->>Nginx: 204 No Content
        Nginx-->>React: 204 No Content
        React-->>User: Перенаправляет на список задач
    else Автор не совпадает
        Backend-->>Nginx: 403 Forbidden, только автор может удалить задачу
        Nginx-->>React: 403 Forbidden
        React-->>User: Показывает ошибку прав
    end
```
