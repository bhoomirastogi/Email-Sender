import Sidebar from "./Sidebar";

export default function AppShell({ title, subtitle, right, children }) {
  return (
    <div className="shell">
      <Sidebar />
      <main className="main">
        <div className="topbar">
          <div>
            <h1 className="page-title">{title}</h1>
            <p className="page-sub">{subtitle}</p>
          </div>
          <div className="topbar-right">{right}</div>
        </div>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}
