import { NavLink } from "react-router-dom";
import { useAuth } from "../state/AuthContext";
import { API_BASE } from "../lib/api";

export function AppShell({ title, subtitle, navItems, children, accent = "admin" }) {
  const { auth, logout } = useAuth();

  return (
    <div className={`app-shell app-shell--${accent}`}>
      <aside className="sidebar">
        <div className="brand-tile">
          <div className="brand-icon">{accent === "admin" ? "A" : "S"}</div>
          <div>
            <p className="eyebrow">{accent === "admin" ? "Administrator" : "Student"}</p>
            <h1>ERP Portal</h1>
          </div>
        </div>

        <div className="profile-card">
          <p className="profile-name">{auth?.fullName}</p>
          <p className="profile-handle">@{auth?.userName}</p>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? "nav-item nav-item--active" : "nav-item"
              }
            >
              <span>{item.label}</span>
              <small>{item.caption}</small>
            </NavLink>
          ))}
        </nav>

        <button className="ghost-button" onClick={logout} type="button">
          Logout
        </button>
      </aside>

      <main className="page-frame">
        <header className="page-hero">
          <div>
            <p className="eyebrow">
              {accent === "admin" ? "Control Center" : "Academic Workspace"}
            </p>
            <h2>{title}</h2>
            <p className="hero-copy">{subtitle}</p>
          </div>
          <div className="hero-badge">
            <span>Live API</span>
            <strong>{API_BASE}</strong>
          </div>
        </header>
        <section className="page-content">{children}</section>
      </main>
    </div>
  );
}
