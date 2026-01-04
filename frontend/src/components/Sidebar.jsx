import { NavLink, useNavigate } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();

  const items = [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/dashboard/email", label: "Email campaigns" },
    { to: "/dashboard/templates", label: "Templates" },
    { to: "/dashboard/settings", label: "Account settings" },
  ];

  function logout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  return (
    <aside className="sb">
      <div className="sb-brand">
        <div className="sb-logo">✉️</div>
        <div className="sb-title">
          <div className="sb-name">Sender</div>
          <div className="sb-sub">EmailSender</div>
        </div>
      </div>

      <nav className="sb-nav">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            className={({ isActive }) => (isActive ? "sb-item active" : "sb-item")}
            end={it.to === "/dashboard"}
          >
            <span className="sb-dot" />
            <span>{it.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sb-footer">
        <button className="sb-logout" onClick={logout}>
          Logout
        </button>
      </div>
    </aside>
  );
}
