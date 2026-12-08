import { request } from './client';
import type { ApiWorkspace } from '../types/api';

type ItemList<T> = { items: T[]; total: number };

export const workspaceService = {
  list: () => request<ItemList<ApiWorkspace>>('/workspaces').then((result) => result.items),
  get: (id: string) => request<ApiWorkspace>(`/workspaces/${encodeURIComponent(id)}`),
  create: (name: string) => request<ApiWorkspace>('/workspaces', { method: 'POST', body: JSON.stringify({ name }) }),
  update: (id: string, name: string) => request<ApiWorkspace>(`/workspaces/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ name }) }),
  remove: (id: string) => request<void>(`/workspaces/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
