```mermaid
flowchart TD
    Guest["Гость"]
    User["Пользователь"]

    Guest --> Register(["Регистрация"])
    Guest --> Login(["Вход в систему"])

    User --> ViewIssues(["Просмотр списка задач"])
    User --> CreateIssue(["Создание задачи"])
    User --> EditIssue(["Изменение задачи"])
    User --> ViewHistory(["Просмотр истории изменений"])
    User --> SearchIssues(["Поиск задач"])
    User --> CreateProject(["Создание проекта"])
    User --> Logout(["Выход из системы"])

    EditIssue -.->|включает| ChangeStatus(["Смена статуса"])
    EditIssue -.->|включает| ChangeAssignee(["Смена исполнителя"])
```
