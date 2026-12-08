import { ShieldAlert } from 'lucide-react';

export function AdminPage() {
  return (
    <div className="module-page">
      <div className="module-heading">
        <div>
          <div className="eyebrow">WORKSPACE SETTINGS · PEOPLE</div>
          <h1>Accounts</h1>
          <p>Account administration will be available when verified authentication and workspace permissions are configured.</p>
        </div>
      </div>
      <div className="demo-notice" role="status">
        <ShieldAlert size={17} />
        <span><b>Account management unavailable</b> — no hardcoded users or simulated administrator roles are displayed.</span>
      </div>
    </div>
  );
}
