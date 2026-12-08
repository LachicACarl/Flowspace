import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Brand } from '../components/Brand';
import { Mascot } from '../components/Mascot';
import { ShieldAlert } from 'lucide-react';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

export function AuthPage({ mode }: { mode: AuthMode }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const title = mode === 'register' ? 'Create your account.' : mode === 'forgot' ? 'Reset your password.' : mode === 'reset' ? 'Choose a new password.' : 'Welcome back.';
  const message = 'Authentication is temporarily unavailable while Flowspace is being connected to its identity provider. No demo account or simulated session is accepted.';

  return (
    <div className="auth-page">
      <div className="auth-aside">
        <Brand />
        <div><div className="auth-quote">A little more room to think, and everything starts to find its place.</div><span>YOUR WORK, AT YOUR OWN PACE</span></div>
        <Mascot animated className="auth-mascot" alt="Flowspace mascot reading a notebook" />
      </div>
      <div className="auth-main">
        <div className="auth-box">
          <span className="auth-mobile-brand"><Brand /><Mascot animated className="auth-mobile-mascot" alt="Flowspace mascot" /></span>
          <div className="eyebrow">WELCOME TO FLOWSPACE</div>
          <h1>{title}</h1>
          <div className="demo-notice" role="alert"><ShieldAlert size={18} /><span>{message}</span></div>
          <form onSubmit={(event) => { event.preventDefault(); setError(message); }}>
            <label>Email address<input autoComplete="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" disabled /></label>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="primary-btn auth-submit" type="button" disabled>Authentication unavailable</button>
          </form>
          <div className="auth-switch"><Link to="/login">Return to sign in</Link></div>
        </div>
      </div>
    </div>
  );
}
