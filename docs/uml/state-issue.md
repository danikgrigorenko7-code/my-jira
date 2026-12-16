```mermaid
stateDiagram-v2
    state "К выполнению" as todo
    state "В работе" as in_progress
    state "На проверке" as review
    state "Готово" as done

    [*] --> todo : Создание задачи автором
    todo --> in_progress : Смена статуса
    in_progress --> review : Смена статуса, требуются result_url и result_comment
    in_progress --> todo : Возврат в работу
    review --> done : Проверка автором завершена, требуются result_url и result_comment
    review --> in_progress : Возврат на доработку
    done --> in_progress : Возврат в работу
    todo --> [*] : Мягкое удаление автором
    in_progress --> [*] : Мягкое удаление автором
    review --> [*] : Мягкое удаление автором
    done --> [*] : Мягкое удаление автором

    note right of done
        При мягком удалении заполняется deleted_at,
        запись остаётся в PostgreSQL и скрывается из поиска
    end note
```
