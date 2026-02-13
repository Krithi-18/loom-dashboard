import React from 'react';
import '../styles/Layout.css';

export function TopNav({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = React.useState(false);

  const handleNavClick = () => {
    setMenuOpen(false);
  };

  return (
    <nav className="top-nav">
      <div className="nav-brand">
        <img src="/assets/gl-logo.jpg" alt="GL Logo" className="nav-logo" />
        <span className="nav-title">Gowtham Looms</span>
      </div>

      <div className="nav-right">
        <a href="/reports" className="nav-link" onClick={handleNavClick}>Reports</a>
        <a href="/settings" className="nav-link" onClick={handleNavClick}>Settings</a>
        <button className="nav-logout" onClick={onLogout}>Logout</button>
      </div>

      <button
        className="nav-hamburger"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu"
      >
        ☰
      </button>
    </nav>
  );
}

export function PageContainer({ children }) {
  return <div className="page-container">{children}</div>;
}

export function PageHeader({ title, subtitle }) {
  return (
    <div className="page-header">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

export function Card({ children, className = '' }) {
  return <div className={`card ${className}`}>{children}</div>;
}

export function Table({ columns, data, onRowClick }) {
  return (
    <div className="table-responsive">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx} onClick={() => onRowClick?.(row)} className={onRowClick ? 'clickable' : ''}>
              {Object.values(row).map((val, cidx) => (
                <td key={cidx}>{val}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
