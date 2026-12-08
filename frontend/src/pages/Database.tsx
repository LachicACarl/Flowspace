import { ShieldAlert } from 'lucide-react';

export function DatabasePage() {
  return <div className="module-page"><div className="module-heading"><div><div className="eyebrow">FLOWSPACE</div><h1>Databases</h1><p>Your workspace databases will appear here.</p></div></div><div className="demo-notice" role="status"><ShieldAlert size={17}/><span>Database operations are disabled until authenticated persistence is configured.</span></div></div>;
}
