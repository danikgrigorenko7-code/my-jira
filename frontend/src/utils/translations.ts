import type { IssuePriority, IssueStatus } from '../api/types';

export const statusTranslations: Record<IssueStatus, string> = {
  todo: 'К выполнению',
  in_progress: 'В работе',
  review: 'На проверке',
  done: 'Готово',
};

export const priorityTranslations: Record<IssuePriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
  critical: 'Критический',
};

export const fieldTranslations: Record<string, string> = {
  title: 'Название',
  description: 'Описание',
  status: 'Статус',
  priority: 'Приоритет',
  assignee: 'Исполнитель',
  result_url: 'Ссылка на решение',
  result_comment: 'Комментарий к решению',
};

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const errorTranslations: Record<string, string> = {
  'invalid email': 'Некорректная электронная почта',
  'invalid password': 'Пароль должен содержать минимум 6 символов',
  'email already registered': 'Эта электронная почта уже зарегистрирована',
  'invalid credentials': 'Неверная электронная почта или пароль',
  unauthorized: 'Требуется авторизация',
  'invalid project key': 'Некорректный ключ проекта',
  'invalid project name': 'Некорректное название проекта',
  'project key already exists': 'Проект с таким ключом уже существует',
  'invalid project_id': 'Некорректный проект',
  'invalid title': 'Некорректное название задачи',
  'invalid description': 'Некорректное описание',
  'invalid priority': 'Некорректный приоритет',
  'invalid status': 'Некорректный статус',
  'invalid result_url': 'Некорректная ссылка на решение',
  'invalid result_comment': 'Некорректный комментарий к решению',
  'assignee must be an existing user email': 'Исполнитель должен быть зарегистрированным пользователем',
  'issue not found': 'Задача не найдена',
  'status is unchanged': 'Статус не изменился',
  'invalid status transition': 'Недопустимый переход статуса',
  'only author can edit issue details': 'Только автор может редактировать детали задачи',
  'only assignee can change status': 'Только исполнитель может менять статус',
  'only author can complete issue': 'Только автор может перевести задачу в статус «Готово»',
  'only author can delete issue': 'Только автор может удалить задачу',
  'only author or assignee can update result': 'Только автор или исполнитель может изменить решение',
  'result_url and result_comment are required to complete the issue': 'Для завершения задачи необходимо прикрепить ссылку и комментарий',
  'no fields to update': 'Нет изменений для сохранения',
  'missing query': 'Введите поисковый запрос',
  'query too long': 'Слишком длинный запрос',
  'search failed': 'Не удалось выполнить поиск',
  'internal error': 'Внутренняя ошибка сервера',
  'not found': 'Не найдено',
};

export function translateApiError(message: string): string {
  return errorTranslations[message] ?? message;
}
