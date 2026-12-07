```mermaid
graph TD
    subgraph docker["Docker Compose"]
        Nginx["Nginx<br/>точка входа, статика React и прокси /api"]
        Frontend["Frontend<br/>React SPA, TypeScript"]
        Backend["Backend API<br/>Node.js/Express: аутентификация, проекты, задачи"]
        Search["Search Service<br/>Node.js/Express: индексация, поиск"]
        PostgreSQL["PostgreSQL<br/>база данных"]
        Elasticsearch["Elasticsearch<br/>поисковый индекс"]
    end

    Nginx -->|отдаёт статику| Frontend
    Frontend -->|запросы /api| Nginx
    Nginx -->|проксирует /api| Backend
    Backend -->|SQL| PostgreSQL
    Backend -->|POST /internal/index, синхронная индексация| Search
    Search -->|индексация| Elasticsearch
```
