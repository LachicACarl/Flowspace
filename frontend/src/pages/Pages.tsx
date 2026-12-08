import { ShieldAlert } from 'lucide-react';

export function Home() {
  return <div className="module-page"><div className="module-heading"><div><div className="eyebrow">FLOWSPACE</div><h1>Workspace unavailable</h1><p>Your workspace content will appear after authentication and database setup are complete.</p></div></div><div className="demo-notice" role="status"><ShieldAlert size={17}/><span>No sample user or seeded workspace records are being displayed.</span></div></div>;
}

export function GenericPage({ title, subtitle }: { title: string; subtitle: string }) {
  return <div className="module-page"><div className="module-heading"><div><div className="eyebrow">FLOWSPACE</div><h1>{title}</h1><p>{subtitle}</p></div></div><div className="empty-state"><b>Content unavailable</b><p>Connect authentication and persistent storage to load this content.</p></div></div>;
}
