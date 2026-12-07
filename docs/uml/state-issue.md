```mermaid
stateDiagram-v2
    state "К выполнению" as todo
    state "В работе" as in_progress
    state "На проверке" as review
    state "Готово" as done

    [*] --> todo : Создание задачи
    todo --> in_progress : Смена статуса пользователем
    in_progress --> review : Смена статуса пользователем
    in_progress --> todo : Смена статуса пользователем
    review --> done : Смена статуса пользователем
    review --> in_progress : Смена статуса пользователем
    done --> in_progress : Смена статуса пользователем
    done --> [*] : Завершение задачи

    note right of done
        Удаление задачи не предусмотрено
    end note
```
