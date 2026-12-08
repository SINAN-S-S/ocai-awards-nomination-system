import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div
        className="container"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div>
          <strong style={{ color: '#ffffff' }}>OCAI Awards 2026</strong> &mdash; Official
          Nomination &amp; Management Portal
        </div>
        <div style={{ display: 'flex', gap: '1.25rem' }}>
          <Link to="/awards">Award Categories</Link>
          <Link to="/nominate">Submit Nomination</Link>
          <Link to="/admin/login">Admin Portal</Link>
        </div>
      </div>
    </footer>
  );
}

