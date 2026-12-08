import { Link } from 'react-router-dom';
import { Bell, Palette, Shield, Users, ChevronRight } from 'lucide-react';

const sections = [
  {
    icon: Palette,
    title: 'Appearance',
    description: 'Choose how Flowspace looks. Theme preferences will be connected to your account settings.',
    status: 'Not configured',
  },
  {
    icon: Bell,
    title: 'Notifications',
    description: 'Notification preferences will be available when the account and notification services are connected.',
    status: 'Not configured',
  },
  {
    icon: Shield,
    title: 'Security',
    description: 'Password, active sessions, and sign-in security require verified authentication.',
    status: 'Authentication required',
  },
];

export function SettingsPage() {
  return (
    <div className="module-page">
      <div className="module-heading">
        <div>
          <div className="eyebrow">PREFERENCES</div>
          <h1>Settings</h1>
          <p>Manage your Flowspace preferences and workspace access.</p>
        </div>
      </div>

      <section className="panel" aria-labelledby="account-settings-heading">
        <div className="section-heading">
          <div>
            <h2 id="account-settings-heading">People and access</h2>
            <p>Manage workspace members and their access levels.</p>
          </div>
        </div>
        <Link className="settings-link" to="/settings/accounts">
          <span className="settings-icon"><Users size={17} /></span>
          <span className="settings-link-copy">
            <b>Account administration</b>
            <small>View account management availability</small>
          </span>
          <ChevronRight size={17} />
        </Link>
      </section>

      <section className="settings-list" aria-label="Other settings">
        {sections.map(({ icon: Icon, title, description, status }) => (
          <article className="panel settings-card" key={title}>
            <div className="settings-icon"><Icon size={18} /></div>
            <div className="settings-card-copy">
              <div className="settings-card-heading">
                <h2>{title}</h2>
                <span className="settings-status">{status}</span>
              </div>
              <p>{description}</p>
            </div>
          </article>
        ))}
      </section>
      <p className="settings-footnote" role="note">
        Settings that require an account, database, or notification provider are intentionally unavailable until those services are configured. No changes are simulated or saved as if they were real.
      </p>
    </div>
  );
}
