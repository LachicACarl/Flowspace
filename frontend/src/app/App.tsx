import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthPage } from '../pages/Auth';
import { Mascot } from '../components/Mascot';

const EditorPage = lazy(() => import('../pages/Editor').then(module => ({ default: module.EditorPage })));
const TasksPage = lazy(() => import('../pages/Tasks').then(module => ({ default: module.TasksPage })));
const DatabasePage = lazy(() => import('../pages/Database').then(module => ({ default: module.DatabasePage })));
const AdminPage = lazy(() => import('../pages/Admin').then(module => ({ default: module.AdminPage })));
const queryClient = new QueryClient();
const Loading = () => <div className="module-state module-loading" role="status"><Mascot animated className="loading-mascot" alt="" /><span>Loading workspace view…</span></div>;

export default function App() {
  return <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />
        <Route path="/reset-password" element={<AuthPage mode="reset" />} />
        {/* Workspace pages are closed until real auth and server authorization exist. */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  </QueryClientProvider>;
}
