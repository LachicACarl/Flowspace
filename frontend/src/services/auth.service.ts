import { request } from './client';

export type AuthResult = {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  expires_in: number;
  user: {
    id: string;
    email?: string;
    user_metadata?: Record<string, unknown>;
  };
};

// Authentication is fail-closed until the Supabase Auth client is configured.
// Do not fabricate a user, session, token, or successful password-reset result.
export const authService = {
  login: (_email: string, _password: string): Promise<AuthResult> =>
    request<AuthResult>('/auth/login', { method: 'POST', body: JSON.stringify({ email: _email, password: _password }) }),
  register: (_name: string, _email: string, _password: string): Promise<AuthResult> =>
    request<AuthResult>('/auth/register', { method: 'POST', body: JSON.stringify({ name: _name, email: _email, password: _password }) }),
  forgotPassword: (_email: string) =>
    request<{ message: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email: _email }) }),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),
  me: () => request<AuthResult['user']>('/auth/me'),
};
