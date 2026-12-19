function Sidebar({ activeTab, onSelectTab, counts, onOpenCreate }) {
  const navItems = [
    { id: "overview", label: "Overview", badge: null },
    { id: "queue", label: "Incident Queue", badge: counts.active },
    { id: "kb", label: "Fix Knowledge Base", badge: counts.resolved },
  ];

  return (
    <aside className="sidebar" aria-label="Workspace navigation">
      <div className="brand">
        <div className="brand-mark">IT</div>
        <div>
          <div className="brand-title">Incident Triage</div>
          <div className="brand-subtitle">Shared Engineering Log</div>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-primary btn-full"
        onClick={onOpenCreate}
      >
        + Report Incident
      </button>

      <nav className="sidebar-nav">
        <div className="nav-label">Workspace</div>
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${activeTab === item.id ? "active" : ""}`}
            onClick={() => onSelectTab(item.id)}
          >
            <span>{item.label}</span>
            {item.badge !== null && (
              <span className="nav-pill">{item.badge}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <strong>Why log fixes here?</strong>
        Every resolved incident becomes a searchable playbook so teammates never
        debug the same outage twice.
      </div>
    </aside>
  );
}

export default Sidebar;
