import { request } from './client';
import type { Account } from '../types';
import type { ApiUser, UserRole, UserStatus } from '../types/api';

type UserList = { items: ApiUser[]; total: number };
const toAccount = (user: ApiUser): Account => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  created: user.created_at,
  lastActive: user.last_active ?? 'Unknown',
});

export const userService = {
  list: (): Promise<Account[]> => request<UserList>('/users').then((result) => result.items.map(toAccount)),
  updateRole: (id: string, role: UserRole) =>
    request<ApiUser>(`/users/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  updateStatus: (id: string, status: UserStatus) =>
    request<ApiUser>(`/users/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};
