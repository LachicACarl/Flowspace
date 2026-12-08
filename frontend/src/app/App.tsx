import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';
import { Home, GenericPage } from '../pages/Pages';
import { AuthPage } from '../pages/Auth';
import { Mascot } from '../components/Mascot';

const EditorPage = lazy(() => import('../pages/Editor').then(module => ({ default: module.EditorPage })));
const TasksPage = lazy(() => import('../pages/Tasks').then(module => ({ default: module.TasksPage })));
const DatabasePage = lazy(() => import('../pages/Database').then(module => ({ default: module.DatabasePage })));
const AdminPage = lazy(() => import('../pages/Admin').then(module => ({ default: module.AdminPage })));
const SettingsPage = lazy(() => import('../pages/Settings').then(module => ({ default: module.SettingsPage })));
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
        <Route element={<WorkspaceLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/editor/:id" element={<Suspense fallback={<Loading />}><EditorPage /></Suspense>} />
          <Route path="/tasks" element={<Suspense fallback={<Loading />}><TasksPage /></Suspense>} />
          <Route path="/databases" element={<Suspense fallback={<Loading />}><DatabasePage /></Suspense>} />
          <Route path="/settings/accounts" element={<Suspense fallback={<Loading />}><AdminPage /></Suspense>} />
          <Route path="/settings" element={<Suspense fallback={<Loading />}><SettingsPage /></Suspense>} />
          <Route path="/pages" element={<GenericPage title="Private pages" subtitle="Your quiet corner of the workspace." />} />
          <Route path="/notes" element={<GenericPage title="Quick notes" subtitle="Catch a thought before it drifts away." />} />
          <Route path="/shared" element={<GenericPage title="Shared pages" subtitle="Good work gets even better together." />} />
          <Route path="/favorites" element={<GenericPage title="Favorites" subtitle="The pages you keep close." />} />
          <Route path="/recent" element={<GenericPage title="Recent pages" subtitle="A trail of where your thinking has been." />} />
          <Route path="/trash" element={<GenericPage title="Trash" subtitle="Pages rest here before they’re gone." />} />
          <Route path="/admin/accounts" element={<Suspense fallback={<Loading />}><AdminPage /></Suspense>} />
        </Route>
      </Routes>
    </BrowserRouter>
  </QueryClientProvider>;
}
