import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await login({ email, password });
      localStorage.setItem("token", res.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth">
      <header className="lp-nav">
        <div className="lp-brand">
          <div className="lp-mark">✉</div>
          <div className="lp-name">Sender</div>
        </div>

        <div className="lp-cta">
          <Link className="lp-login" to="/login">Log in</Link>
          <Link className="lp-btn" to="/signup">Start With Free Plan</Link>
        </div>
      </header>

      <main className="auth-main">
        <div className="auth-card">
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-sub">Login to access your dashboard.</p>

          {error && <div className="auth-alert">{error}</div>}

          <form onSubmit={onSubmit} className="auth-form">
            <div className="auth-field">
              <label>Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="auth-field">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <button className="lp-btn auth-btn" disabled={loading}>
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className="auth-foot">
            Don’t have an account? <Link to="/signup">Create one</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
