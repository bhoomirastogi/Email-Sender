
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Landing() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 768) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <div className="lp">
      <header className="lp-nav">
        <div className="lp-brand">
          <div className="lp-mark">✉</div>
          <div className="lp-name">Sender</div>
        </div>

        <nav className="lp-links">
          <a href="#features">Features</a>
          <a href="#resources">Resources</a>
          <a href="#pricing">Pricing</a>
        </nav>

        <div className="lp-cta">
          <Link className="lp-login" to="/login">Log in</Link>
          <Link className="lp-btn" to="/signup">Start With Free Plan</Link>
        </div>

        <button
          className="lp-burger"
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(v => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      <div className={`lp-mobileMenu ${open ? "open" : ""}`}>
        <a className="lp-mItem" href="#features" onClick={() => setOpen(false)}>Features</a>
        <a className="lp-mItem" href="#resources" onClick={() => setOpen(false)}>Resources</a>
        <a className="lp-mItem" href="#pricing" onClick={() => setOpen(false)}>Pricing</a>
        <Link className="lp-mBtn" to="/signup" onClick={() => setOpen(false)}>Start With Free Plan</Link>
        <Link className="lp-mLogin" to="/login" onClick={() => setOpen(false)}>Sign-in</Link>
      </div>

      {/* rest of your page stays same */}

      {/* Hero */}
      <main className="lp-hero">
        <section className="lp-left">
          

          <h1 className="lp-title">
            Email marketing that <br />
            sells—without a <br />
            hassle
          </h1>

          <p className="lp-desc">
            EmailSender is a simple platform to create, manage, and send emails using
            your own SMTP setup (Brevo). No complicated setup — just login and start.
          </p>

          <div className="lp-list">
            <div className="lp-li">✓ Free Forever plan</div>
            <div className="lp-li">✓ Email templates (coming next)</div>
            <div className="lp-li">✓ Secure login & dashboard</div>
          </div>

          <div className="lp-actions">
            <Link className="lp-btn big" to="/signup">Start With Free Plan</Link>
          </div>
        </section>
{/* Right Mock UI */}
        <section className="lp-right">
  <div className="lp-mockPro">
    <div className="lp-mockFrame">
      <div className="lp-mockTop">
        <div className="lp-dots">
          <span className="dot r" />
          <span className="dot y" />
          <span className="dot g" />
        </div>
        <div className="lp-mockTitle">Campaign Builder</div>
        <div className="lp-chip">Live preview</div>
      </div>

      <div className="lp-mockBody">
        {/* left mini nav */}
        <div className="lp-miniNav">
          <div className="lp-miniBrand">Sender</div>
          <div className="lp-miniItem active">Email campaigns</div>
          <div className="lp-miniItem">Templates</div>
          <div className="lp-miniItem">Automations</div>
          <div className="lp-miniItem">Account settings</div>
        </div>

        {/* main content */}
        <div className="lp-miniMain">
          <div className="lp-kpis">
            <div className="kpi">
              <div className="kpiN">1,248</div>
              <div className="kpiL">Sent</div>
            </div>
            <div className="kpi">
              <div className="kpiN">42%</div>
              <div className="kpiL">Open rate</div>
            </div>
            <div className="kpi">
              <div className="kpiN">9.6%</div>
              <div className="kpiL">Click rate</div>
            </div>
          </div>

          <div className="lp-editor">
            <div className="lp-fieldRow">
              <div className="lp-fLabel">Subject</div>
              <div className="lp-fValue">Welcome to EmailSender 🎉</div>
            </div>

            <div className="lp-bodyBox">
              <div className="lp-welcome">Welcome!</div>
              <div className="lp-sub">
                Send your first campaign in minutes.
              </div>

              <div className="lp-lines">
                <span />
                <span />
                <span />
              </div>

              <div className="lp-actionsRow">
                <div className="lp-sendBtn">Send</div>
                <div className="lp-note">SMTP: Brevo ✓</div>
              </div>
            </div>
          </div>

          <div className="lp-footerHint">
            Tip: Save templates and reuse campaigns (coming next).
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
      </main>
      <footer className="lp-footer">
        © {new Date().getFullYear()} EmailSender • Built with React + Node
      </footer>
    </div>
  );
}
