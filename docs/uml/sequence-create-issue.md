```mermaid
sequenceDiagram
    actor User as Пользователь
    participant React as React
    participant Nginx as Nginx
    participant Backend as Backend API
    participant PostgreSQL as PostgreSQL
    participant Search as Search Service
    participant Elasticsearch as Elasticsearch

    User->>React: Заполняет форму и нажимает «Создать»
    React->>Nginx: POST /api/issues с Cookie
    Nginx->>Backend: Проксирует POST /api/issues
    Backend->>Backend: Проверяет JWT
    Backend->>Backend: Валидирует поля
    Backend->>PostgreSQL: Проверяет project_id и assignee
    PostgreSQL-->>Backend: Подтверждает существование
    Backend->>PostgreSQL: BEGIN
    Backend->>PostgreSQL: INSERT в issues и issue_history
    Backend->>PostgreSQL: COMMIT
    Backend->>Search: POST /internal/index, синхронно
    Search->>Elasticsearch: Индексирует задачу
    Elasticsearch-->>Search: Подтверждает индексацию
    Search-->>Backend: 200 OK
    Backend-->>Nginx: 201 Created
    Nginx-->>React: 201 Created
    React-->>User: Показывает созданную задачу
```
