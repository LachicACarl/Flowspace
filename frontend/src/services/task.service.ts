import { request } from './client';
import type { Task } from '../types';
import type { ApiTask, TaskPriority, TaskStatus } from '../types/api';

type ItemList<T> = { items: T[]; total: number };
const toTask = (task: ApiTask): Task => ({
  id: task.id,
  title: task.title,
  project: '',
  status: task.status,
  priority: task.priority,
  due: task.due_date ?? 'No due date',
});

export const taskService = {
  list: () => request<ItemList<ApiTask>>('/tasks').then((result) => result.items.map(toTask)),
  create: (title: string) =>
    request<ApiTask>('/tasks', { method: 'POST', body: JSON.stringify({ title, status: 'Todo' as TaskStatus, priority: 'Medium' as TaskPriority }) }).then(toTask),
  update: (id: string, body: Partial<Pick<ApiTask, 'title' | 'status' | 'priority' | 'due_date'>>) =>
    request<ApiTask>(`/tasks/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id: string) => request<void>(`/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
