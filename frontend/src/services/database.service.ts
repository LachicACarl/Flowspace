import { request } from './client';
import type { ApiDatabase, ApiDatabaseRow } from '../types/api';

type ItemList<T> = { items: T[]; total: number };

export const databaseService = {
  list: () => request<ItemList<ApiDatabase>>('/databases').then((result) => result.items),
  create: (name: string) => request<ApiDatabase>('/databases', { method: 'POST', body: JSON.stringify({ name }) }),
  get: (id: string) => request<ApiDatabase>(`/databases/${encodeURIComponent(id)}`),
  update: (id: string, name: string) => request<ApiDatabase>(`/databases/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ name }) }),
  remove: (id: string) => request<void>(`/databases/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  rows: (id: string) => request<ItemList<ApiDatabaseRow>>(`/databases/${encodeURIComponent(id)}/rows`).then((result) => result.items),
  addRow: (id: string, properties: Record<string, unknown>) =>
    request<ApiDatabaseRow>(`/databases/${encodeURIComponent(id)}/rows`, { method: 'POST', body: JSON.stringify({ properties }) }),
};
