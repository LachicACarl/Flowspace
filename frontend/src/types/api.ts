export type UserRole = 'owner' | 'admin' | 'editor' | 'viewer';
export type UserStatus = 'active' | 'inactive';
export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export type ApiUser = { id: string; name: string; email: string; role: UserRole; status: UserStatus; created_at: string; last_active?: string | null };
export type ApiWorkspace = { id: string; name: string; owner_id: string; created_at: string };
export type ApiPage = { id: string; title: string; icon: string; workspace_id: string; updated_at: string };
export type ApiBlock = { id: string; type: string; content: Record<string, unknown> };
export type ApiTask = { id: string; title: string; status: TaskStatus; priority: TaskPriority; due_date: string | null };
export type ApiDatabase = { id: string; name: string; workspace_id: string; row_count: number };
export type ApiDatabaseRow = { id: string; database_id: string; properties: Record<string, unknown> };
export type ApiSearchResult = { type: 'page' | 'task' | 'database'; id: string; title: string };
export type ApiSearchResponse = { query: string; results: ApiSearchResult[] };
