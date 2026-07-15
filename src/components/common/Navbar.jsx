import { useAuth } from "../../contexts/AuthContext";

export default function Navbar({ title, onToggleSidebar }) {
  const { user } = useAuth();

  const initials = user?.nombre_completo
    ? user.nombre_completo.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  const rolLabel = user?.rol === "admin" ? "Administrador" : "Operario";

  return (
    <header className="navbar" role="banner">
      <div className="navbar-left">
        <button
          className="menu-toggle"
          onClick={onToggleSidebar}
          aria-label="Abrir menu"
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <span className="navbar-title">{title}</span>
      </div>
      <div className="navbar-right">
        <div className="navbar-divider" />
        <div className="navbar-user">
          <div className="navbar-avatar" aria-hidden="true">{initials}</div>
          <div className="navbar-user-info">
            <span className="navbar-user-name">{user?.nombre_completo || "Usuario"}</span>
            <span className="navbar-user-role">{rolLabel}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
