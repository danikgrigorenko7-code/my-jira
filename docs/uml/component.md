```mermaid
graph TD
    subgraph docker["Docker Compose"]
        Nginx["Nginx<br/>точка входа, статика React и прокси /api"]
        Frontend["Frontend<br/>React SPA на TypeScript"]
        Backend["Backend API<br/>Node.js/Express: аутентификация, проекты, задачи, мягкое удаление, проверка прав"]
        Search["Search Service<br/>Node.js/Express: индексация, поиск, удаление"]
        PostgreSQL["PostgreSQL<br/>база данных"]
        Elasticsearch["Elasticsearch<br/>поисковый индекс"]
    end

    Nginx -->|отдаёт статику| Frontend
    Frontend -->|запросы /api| Nginx
    Nginx -->|проксирует /api| Backend
    Nginx -->|проксирует /api/search| Search
    Backend -->|SQL| PostgreSQL
    Backend -->|POST /internal/index и DELETE /internal/index/:id, синхронно| Search
    Search -->|индексирует и удаляет документы| Elasticsearch
```
