# Дизайн-система my-jira

Документ описывает визуальный язык фронтенда my-jira. Все экраны используют утилитарные классы Tailwind CSS и иконки Lucide React. Дизайн намеренно близок к современным трекерам задач: спокойные поверхности, единый индиго-акцент, компактные таблицы данных и понятные сигналы статусов.

## Палитра цветов

| Роль | Классы Tailwind | Назначение |
| --- | --- | --- |
| Фон приложения | bg-slate-50 | Полотно страницы под карточками |
| Поверхность | bg-white | Карточки, панели, сайдбар, таблицы |
| Граница | border-slate-200 | Контуры карточек, разделители, строки таблиц |
| Основной текст | text-slate-900 | Заголовки, названия, значения |
| Вторичный текст | text-slate-500 | Подписи, метаданные, вспомогательный текст |
| Акцент | bg-indigo-600, hover:bg-indigo-700, active:bg-indigo-800 | Основные действия, активная навигация, фокусные кольца |
| Мягкий акцент | bg-indigo-50, text-indigo-700 | Активный пункт сайдбара |
| Опасность | bg-red-50, text-red-700, border-red-200 | Оповещения об ошибках |

Цвета статусов:

| Статус | Классы |
| --- | --- |
| todo | bg-slate-100 text-slate-700 ring-slate-200 |
| in_progress | bg-blue-100 text-blue-700 ring-blue-200 |
| review | bg-amber-100 text-amber-800 ring-amber-200 |
| done | bg-emerald-100 text-emerald-700 ring-emerald-200 |

Цвета приоритетов:

| Приоритет | Классы |
| --- | --- |
| critical | bg-red-100 text-red-700 ring-red-200 |
| high | bg-orange-100 text-orange-700 ring-orange-200 |
| medium | bg-blue-100 text-blue-700 ring-blue-200 |
| low | bg-slate-100 text-slate-600 ring-slate-200 |

Бейджи всегда используют `inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset` вместе с цветовыми классами выше. Маленькая точка внутри бейджа использует ту же цветовую группу.

## Типографика

Стек — Inter с system-ui в качестве запасного варианта, настроен в `tailwind.config.js`.

| Уровень | Классы | Назначение |
| --- | --- | --- |
| Заголовок страницы | text-2xl font-bold tracking-tight text-slate-900 | Главный заголовок страницы |
| Заголовок секции | text-lg font-semibold text-slate-900 | Заголовки карточек и панелей |
| Подзаголовок | text-sm font-semibold text-slate-900 | Заголовки карточек атрибутов |
| Основной текст | text-sm text-slate-700 | Абзацы и значения форм |
| Мелкий текст | text-xs text-slate-500 | Метаданные, временные метки, вспомогательный текст |
| Надзаголовок | text-xs font-semibold uppercase tracking-wide text-slate-500 | Заголовки таблиц, группы сайдбара |

## Отступы и скругления

- Контент страницы использует `p-4 sm:p-6 lg:p-8` с `space-y-6` между секциями.
- Карточки используют `rounded-xl border border-slate-200 bg-white shadow-sm`.
- Поля ввода и кнопки используют `rounded-lg`.
- Модальные окна используют `rounded-2xl shadow-2xl`.
- Внутренние отступы используют стандартную шкалу Tailwind: `p-4`, `p-5`, `p-6`, `gap-2`, `gap-3`, `gap-4`, `gap-6`.
- Основная колонка контента ограничена `max-w-5xl` и центрируется через `mx-auto`.
- Сайдбар имеет фиксированную ширину `w-64` (256px) на больших экранах.

## Кнопки

Основная кнопка:

```
inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 active:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60
```

Вторичная кнопка:

```
inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60
```

Кнопка-иконка без фона:

```
inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
```

Каждая кнопка определяет состояния hover, active, focus и disabled.

## Формы

Подписи используют `block text-sm font-medium text-slate-700`. Поля ввода, селекты и текстовые области используют:

```
w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20
```

Селекты скрывают нативную стрелку через `appearance-none pr-10` и отображают иконку Lucide `ChevronDown` справа. Текстовые области используют `resize-y`.

## Обратная связь

- Загрузка использует скелетон-блоки с `animate-pulse` и фигурами `bg-slate-200` вместо простого текста.
- Ошибки используют красную карточку оповещения с иконкой `AlertTriangle`, `role="alert"` и сообщением об ошибке API.
- Пустые состояния используют центрированную карточку с иконкой Lucide, коротким заголовком, описанием и необязательной кнопкой действия.
- Успех передаётся неявно через обновлённые данные и записи истории; отдельная система уведомлений не используется.

## Макет

- Защищённые страницы используют белый сайдбар с логотипом, основной навигацией и блоком пользователя, закреплённым внизу. Область контента имеет тонкий заголовок с хлебными крошками и необязательным действием «Создать задачу».
- Страницы аутентификации используют полноэкранный градиент от slate-100 до indigo-100 с центрированной белой карточкой и логотипом над формой.
- Списки задач отображаются компактными таблицами на десктопе и остаются прокручиваемыми на узких экранах.
- Страница задачи использует двухколоночную сетку: широкая колонка редактирования и истории плюс панель атрибутов шириной 300px.
- История отображается как вертикальная временная шкала с цветными точками и соединительной линией.

## Иконки

Используются только иконки Lucide React. Иконки декоративны, если не несут смысла; в этом случае они содержат доступную подпись. Стандартные размеры: `h-4 w-4` в кнопках и метаданных, `h-5 w-5` в навигации и оповещениях, `h-8 w-8` в пустых состояниях.

## Доступность

- Интерактивные элементы — нативные кнопки, ссылки, поля ввода и селекты.
- Кнопки только с иконкой содержат `aria-label`.
- Модальное окно использует `role="dialog"`, `aria-modal="true"` и `aria-labelledby`.
- Фокусные кольца видны на всех интерактивных элементах.
- Цвет никогда не является единственным сигналом: бейджи статусов и приоритетов также содержат текстовые подписи.
