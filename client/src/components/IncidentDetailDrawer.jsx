import { useEffect } from "react";

const DEFAULT_GITHUB_REPO = "pranav-358/incident-tracker";

const buildNewIssueUrl = (incident) => {
  const title = `[${incident.severity}] ${incident.title}`;
  const body = [
    `**Service:** ${incident.service}`,
    `**Severity:** ${incident.severity}`,
    `**Status:** ${incident.status}`,
    "",
    "**Description:**",
    incident.description,
  ].join("\n");

  return `https://github.com/${DEFAULT_GITHUB_REPO}/issues/new?title=${encodeURIComponent(
    title
  )}&body=${encodeURIComponent(body)}`;
};

function IncidentDetailDrawer({
  incident,
  onClose,
  onQuickInvestigate,
  onEdit,
  onDelete,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!incident) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Incident details"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer-panel">
        <div className="form-header" style={{ marginBottom: 0 }}>
          <div className="badges">
            <span className={`badge sev-${incident.severity}`}>
              {incident.severity}
            </span>
            <span className={`badge status-${incident.status}`}>
              {incident.status}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
          >
            Close ✕
          </button>
        </div>

        <div>
          <h2 style={{ fontSize: "1.2rem", lineHeight: 1.35 }}>
            {incident.title}
          </h2>
          <div className="incident-meta" style={{ marginTop: "8px" }}>
            <span className="service-tag">{incident.service}</span>
          </div>
        </div>

        <div className="drawer-section">
          <div className="drawer-meta-grid">
            <div>
              <div className="kb-section-label">Logged At</div>
              <div>{new Date(incident.createdAt).toLocaleString()}</div>
            </div>
            <div>
              <div className="kb-section-label">Last Updated</div>
              <div>
                {new Date(
                  incident.updatedAt || incident.createdAt
                ).toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        <div className="drawer-section">
          <div className="kb-section-label">Problem & Impact</div>
          <p className="incident-desc" style={{ marginTop: "4px" }}>
            {incident.description}
          </p>
        </div>

        <div className="drawer-section">
          <div className="kb-section-label">Root Cause & Resolution Notes</div>
          {incident.resolutionNotes ? (
            <div className="kb-fix-box" style={{ marginTop: "6px" }}>
              {incident.resolutionNotes}
            </div>
          ) : (
            <p className="panel-subtitle" style={{ marginTop: "4px" }}>
              No resolution notes documented yet. Add root cause and fix details
              before marking this incident as Resolved.
            </p>
          )}
        </div>

        <div className="drawer-section">
          <div className="kb-section-label">GitHub Traceability</div>
          <div style={{ marginTop: "8px" }}>
            {incident.githubUrl ? (
              <a
                href={incident.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="github-link"
              >
                Open Linked GitHub Issue / PR ↗
              </a>
            ) : (
              <a
                href={buildNewIssueUrl(incident)}
                target="_blank"
                rel="noopener noreferrer"
                className="github-link"
              >
                Raise Pre-filled GitHub Issue ↗
              </a>
            )}
          </div>
        </div>

        <div className="drawer-footer">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onDelete(incident)}
          >
            Delete
          </button>

          <div className="incident-actions">
            {incident.status === "Open" && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onQuickInvestigate(incident)}
              >
                Start Investigating
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onEdit(incident)}
            >
              Edit / Resolve
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default IncidentDetailDrawer;
