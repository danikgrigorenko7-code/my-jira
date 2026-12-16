```mermaid
flowchart TD
    Guest["Гость"]
    Author["Пользователь (Автор)"]
    Assignee["Пользователь (Исполнитель)"]

    Author -.->|наследует возможности| Assignee

    Guest --> Register(["Регистрация"])
    Guest --> Login(["Вход"])

    Author --> CreateProject(["Создать проект"])
    Author --> CreateIssue(["Создать задачу"])
    Author --> EditDetails(["Редактировать детали задачи"])
    Author --> Assign(["Назначить исполнителя"])
    Author --> DeleteIssue(["Удалить задачу"])
    Author --> ChangeStatus(["Сменить статус задачи"])
    Author --> CompleteIssue(["Перевести задачу в «Готово»"])
    Author --> FillResult(["Заполнить решение"])
    Author --> ViewHistory(["Смотреть историю"])
    Author --> Search(["Искать задачи"])

    Assignee --> ChangeStatusAssignee(["Сменить статус задачи, кроме «Готово»"])
    Assignee --> FillResult
    Assignee --> ViewHistory
    Assignee --> Search
```
