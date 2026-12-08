import { request } from './client';
import type { ApiBlock, ApiPage } from '../types/api';

type ItemList<T> = { items: T[]; total: number };

export const pageService = {
  list: () => request<ItemList<ApiPage>>('/pages').then((result) => result.items),
  get: (id: string) => request<ApiPage>(`/pages/${encodeURIComponent(id)}`),
  create: (title: string, workspaceId: string) =>
    request<ApiPage>('/pages', { method: 'POST', body: JSON.stringify({ title, workspace_id: workspaceId }) }),
  update: (id: string, body: Partial<Pick<ApiPage, 'title' | 'icon'>>) =>
    request<ApiPage>(`/pages/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id: string) => request<void>(`/pages/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  blocks: (id: string) =>
    request<{ page_id: string; blocks: ApiBlock[] }>(`/pages/${encodeURIComponent(id)}/blocks`).then((result) => result.blocks),
  replaceBlocks: (id: string, blocks: ApiBlock[]) =>
    request<{ page_id: string; blocks: ApiBlock[] }>(`/pages/${encodeURIComponent(id)}/blocks`, { method: 'PUT', body: JSON.stringify({ blocks }) }),
};
