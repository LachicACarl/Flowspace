import { ShieldAlert } from 'lucide-react';

export function EditorPage() {
  return (
    <div className="module-page">
      <div className="module-heading">
        <div>
          <div className="eyebrow">FLOWSPACE</div>
          <h1>Editor unavailable</h1>
          <p>Documents will be loaded only after verified authentication and server-side persistence are available.</p>
        </div>
      </div>
      <div className="demo-notice" role="status">
        <ShieldAlert size={17} />
        <span>Local draft storage and prefilled sample documents have been disabled to avoid presenting browser-only data as saved workspace content.</span>
      </div>
    </div>
  );
}

export default EditorPage;
