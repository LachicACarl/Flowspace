import { ShieldAlert } from 'lucide-react';

export function TasksPage() {
  return <div className="module-page"><div className="module-heading"><div><div className="eyebrow">FLOWSPACE</div><h1>Tasks</h1><p>Tasks will load from your authorized workspace.</p></div></div><div className="demo-notice" role="status"><ShieldAlert size={17}/><span>Task operations are disabled until authentication and database access are configured.</span></div></div>;
}
