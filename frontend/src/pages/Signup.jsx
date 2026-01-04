import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup, login } from "../services/api";

export default function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [role, setRole] = useState("creator");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [organizationName, setOrganizationName] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    if (!name || !email || !password || !role) {
      setError("Please fill all fields.");
      return;
    }

    if (!organizationName || !organizationName.trim()) {
      setError("Organization Name is required.");
      return;
    }

    setLoading(true);
    try {
      await signup({ name, role, email, password, organizationName });

      const res = await login({ email, password });
      localStorage.setItem("token", res.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Signup failed");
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
          <h1 className="auth-title">Create account</h1>
          <p className="auth-sub">Sign up to start sending emails.</p>

          {error && <div className="auth-alert">{error}</div>}

          <form onSubmit={onSubmit} className="auth-form">
            <div className="auth-grid">
              <div className="auth-field">
                <label>Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>

              <div className="auth-field">
                <label>Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="organization">Organization</option>
                  <option value="creator">Creator</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label>Organization Name</label>
              <input
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                placeholder="e.g. Company Inc."
              />
            </div>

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
                placeholder="Create a password"
              />
            </div>

            <button className="lp-btn auth-btn" disabled={loading}>
              {loading ? "Creating..." : "Sign up"}
            </button>
          </form>

          <p className="auth-foot">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
