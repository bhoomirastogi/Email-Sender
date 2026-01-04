import React, { useEffect, useMemo, useState } from "react";
import { uploadConsumers, getTemplates, sendCampaign } from "../services/api";

export default function Dashboard() {
  const token = useMemo(() => localStorage.getItem("token"), []);

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);

  const [uploadResult, setUploadResult] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);

  const [sbOpen, setSbOpen] = useState(false);

  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [subject, setSubject] = useState("");
  const [html, setHtml] = useState(
    `Hello!
     This is a sample email.
     Thanks`
  );

  const [sendResult, setSendResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTemplates() {
      try {
        setTemplatesLoading(true);
        setError("");
        const res = await getTemplates(token);
        setTemplates(res.templates || []);
      } catch (e) {
        setError(e.message || "Failed to load templates");
      } finally {
        setTemplatesLoading(false);
      }
    }

    if (token) loadTemplates();
  }, [token]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 640) setSbOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  async function handleUpload() {
    if (!token) return setError("Please login again (token missing).");
    if (!file) return setError("Please select a CSV/XLSX file first.");

    try {
      setUploading(true);
      setError("");
      setUploadResult(null);
      setSendResult(null);

      const res = await uploadConsumers(file, token);
      setUploadResult(res);
    } catch (e) {
      setError(e.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSend() {
    if (!token) return setError("Please login again (token missing).");
    if (!uploadResult?.recipients?.length) return setError("Upload recipients first.");

    if (!selectedTemplateId && (!subject.trim() || !html.trim())) {
      return setError("Select a template OR provide subject + HTML.");
    }

    try {
      setSending(true);
      setError("");
      setSendResult(null);

      const payload = {
        organizationName: uploadResult.organizationName,
        templateId: selectedTemplateId || undefined,
        subject: selectedTemplateId ? undefined : subject,
        html: selectedTemplateId ? undefined : html,
        recipients: uploadResult.recipients,
      };

      const res = await sendCampaign(payload, token);
      setSendResult(res);
    } catch (e) {
      setError(e.message || "Send failed");
    } finally {
      setSending(false);
    }
  }

  function resetAll() {
    setFile(null);
    setUploadResult(null);
    setSendResult(null);
    setSelectedTemplateId("");
    setSubject("");
    setHtml(
      `<div style="font-family: Arial, sans-serif;">
        <h2>Hello!</h2>
        <p>This is a sample email.</p>
        <p>Thanks</p>
      </div>`
    );
    setError("");
  }

  const recipientsCount = uploadResult?.recipients?.length || 0;

  return (
    <div className="shell">
      <div
        className={sbOpen ? "sb-backdrop show" : "sb-backdrop"}
        onClick={() => setSbOpen(false)}
      />

      {/* Sidebar */}
      <aside className={sbOpen ? "sb open" : "sb"}>
        <div className="sb-brand">
          <div className="sb-logo">✉️</div>
          <div>
            <div className="sb-name">Email Sender</div>
            <div className="sb-sub">Bulk campaigns</div>
          </div>
        </div>

        <nav className="sb-nav">
          <a
            className="sb-item active"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setSbOpen(false);
            }}
          >
            <span className="sb-dot" /> Bulk Sender
          </a>
          <a
            className="sb-item"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setSbOpen(false);
            }}
          >
            <span className="sb-dot" /> Templates
          </a>
          <a
            className="sb-item"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setSbOpen(false);
            }}
          >
            <span className="sb-dot" /> Reports
          </a>
        </nav>

        <div className="sb-footer">
          <button
            className="sb-logout"
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/login";
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="main">
        <div className="topbar">
          <div>
            <h1 className="page-title">Bulk Email Sender</h1>
            <p className="page-sub">
              Upload CSV/XLSX → Extract recipients → Choose template → Send
            </p>
          </div>

          <div className="topbar-right">
            <button
              className="sb-toggle"
              type="button"
              aria-label={sbOpen ? "Close menu" : "Open menu"}
              aria-expanded={sbOpen}
              onClick={() => setSbOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>

            {uploadResult?.organizationName ? (
              <span className="pill">
                {uploadResult.organizationName} • {uploadResult.creator || "Creator"}
              </span>
            ) : (
              <span className="pill">Ready</span>
            )}
          </div>
        </div>

        <div className="content">
          {error ? <div className="alert">{error}</div> : null}

          <div className="grid">
            {/* Left column */}
            <div className="stack">
              {/* Step 1 */}
              <section className="card">
                <div className="card-head">
                  <h2>1) Upload Consumer File</h2>
                  <span className="pill">CSV / XLSX</span>
                </div>

                <div className="form">
                  <div className="row">
                    <div className="field">
                      <label>Select File</label>
                      <input
                        type="file"
                        accept=".csv,.xlsx"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                      />
                    </div>

                    <div className="field">
                      <label>Actions</label>
                      <div className="dash-actions">
                        <button
                          className="dash-btn primary"
                          onClick={handleUpload}
                          disabled={uploading}
                        >
                          {uploading ? "Uploading..." : "Upload & Extract"}
                        </button>

                        <button className="dash-btn" onClick={resetAll} type="button">
                          Reset
                        </button>
                      </div>
                    </div>
                  </div>

                  {!uploadResult ? (
                    <p className="dash-hint">
                      File should contain columns like <b>name</b> and <b>email</b>. We also
                      auto-detect email columns.
                    </p>
                  ) : (
                    <>
                      <div className="dash-stats">
                        <Stat label="Valid Emails" value={uploadResult.totalValid} />
                        <Stat label="Invalid Emails" value={uploadResult.totalInvalid} />
                        <Stat label="Recipients" value={recipientsCount} />
                      </div>

                      <div className="dash-block">
                        <h3 className="dash-h3">Preview (first 30 valid)</h3>
                        <PreviewTable rows={uploadResult.preview || []} />
                      </div>

                      {uploadResult.invalidPreview?.length ? (
                        <div className="dash-block">
                          <h3 className="dash-h3 danger">Invalid Preview</h3>
                          <PreviewTable rows={uploadResult.invalidPreview || []} />
                        </div>
                      ) : null}
                    </>
                  )}
                </div>
              </section>

              {/* Step 2 */}
              <section className={`card ${uploadResult ? "" : "dash-disabled"}`}>
                <div className="card-head">
                  <h2>2) Choose Template</h2>
                  <span className="pill">Template or Custom</span>
                </div>

                <div className="form">
                  <div className="row">
                    <div className="field">
                      <label>Template</label>
                      <select
                        value={selectedTemplateId}
                        onChange={(e) => setSelectedTemplateId(e.target.value)}
                        disabled={!uploadResult || templatesLoading}
                      >
                        <option value="">
                          {templatesLoading
                            ? "Loading templates..."
                            : "No template (custom subject + HTML)"}
                        </option>
                        {templates.map((t) => (
                          <option key={t._id} value={t._id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field">
                      <label>Reload</label>
                      <button
                        className="dash-btn"
                        type="button"
                        disabled={!token || templatesLoading}
                        onClick={async () => {
                          try {
                            setTemplatesLoading(true);
                            const res = await getTemplates(token);
                            setTemplates(res.templates || []);
                          } catch (e) {
                            setError(e.message || "Failed to reload templates");
                          } finally {
                            setTemplatesLoading(false);
                          }
                        }}
                      >
                        Refresh templates
                      </button>
                    </div>
                  </div>

                  <div className="field">
                    <label>Subject (used only when template not selected)</label>
                    <input
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      disabled={!uploadResult || !!selectedTemplateId}
                      placeholder="Enter email subject..."
                    />
                  </div>

                  <div className="field">
                    <label>HTML Body (used only when template not selected)</label>
                    <textarea
                      value={html}
                      onChange={(e) => setHtml(e.target.value)}
                      disabled={!uploadResult || !!selectedTemplateId}
                      rows={10}
                      className="dash-textarea"
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* Right column */}
            <div className="stack">
              {/* Step 3 */}
              <section className={`card ${uploadResult ? "" : "dash-disabled"}`}>
                <div className="card-head">
                  <h2>3) Send Bulk Emails</h2>
                  <span className="pill">{recipientsCount} recipients</span>
                </div>

                <button
                  className="dash-btn primary full"
                  onClick={handleSend}
                  disabled={!uploadResult || sending}
                  type="button"
                >
                  {sending ? "Sending..." : `Send to ${recipientsCount} recipients`}
                </button>

                {sendResult ? (
                  <div className="dash-block">
                    <div className="dash-stats">
                      <Stat label="Sent" value={sendResult.sent} />
                      <Stat label="Failed" value={sendResult.failedCount} />
                    </div>

                    {sendResult.failed?.length ? (
                      <div className="dash-block">
                        <h3 className="dash-h3 danger">Failed list</h3>
                        <div className="dash-failed">
                          {sendResult.failed.slice(0, 100).map((f, idx) => (
                            <div key={idx} className="dash-failed-row">
                              <b>{f.email}</b> — {f.error}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="alert success">All emails sent successfully 🎉</div>
                    )}
                  </div>
                ) : (
                  <ul className="tips">
                    <li>Upload a file first to extract recipients.</li>
                    <li>Select a template OR type subject + HTML.</li>
                    <li>Click send and track sent/failed instantly.</li>
                  </ul>
                )}
              </section>

              {/* Tips */}
              <section className="card mini">
                <h3>Tips</h3>
                <ul className="tips">
                  <li>
                    Use <b>CSV</b> for fastest upload.
                  </li>
                  <li>
                    XLSX will use the <b>first sheet</b>.
                  </li>
                  <li>We auto-remove duplicates and invalid emails.</li>
                </ul>
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="dash-stat">
      <div className="dash-stat-label">{label}</div>
      <div className="dash-stat-value">{String(value ?? "-")}</div>
    </div>
  );
}

function PreviewTable({ rows }) {
  if (!rows?.length) {
    return <div className="dash-empty">No rows to preview</div>;
  }

  return (
    <div className="dash-tableWrap">
      <table className="dash-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr key={idx}>
              <td>{r.name || "-"}</td>
              <td>{r.email || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
