import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  return (
    <div className="nav">
      <div className="nav-left">
        <div className="logo">EmailSender</div>
        {token && <Link className="nav-link" to="/dashboard">Dashboard</Link>}
      </div>

      <div className="nav-right">
        {!token ? (
          <>
            <Link className="btn btn-ghost" to="/login">Login</Link>
            <Link className="btn" to="/signup">Sign up</Link>
          </>
        ) : (
          <button className="btn btn-danger" onClick={logout}>Logout</button>
        )}
      </div>
    </div>
  );
}
