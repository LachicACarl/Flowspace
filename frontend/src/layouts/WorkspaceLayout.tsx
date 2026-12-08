import { Navigate } from 'react-router-dom';

// The previous layout displayed a fabricated user, workspace, page list,
// task count, and demo status. Do not render it until verified auth exists.
export function WorkspaceLayout() {
  return <Navigate to="/login" replace />;
}
