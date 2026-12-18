const DEFAULT_GITHUB_REPO = "pranav-358/incident-tracker";

const formatGitHubLabel = (url) => {
  const issueMatch = url.match(/\/issues\/(\d+)/);
  if (issueMatch) return `GitHub Issue #${issueMatch[1]}`;

  const prMatch = url.match(/\/pull\/(\d+)/);
  if (prMatch) return `GitHub PR #${prMatch[1]}`;

  return "View on GitHub";
};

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

function IncidentList({ incidents, loading, onEdit, onDelete }) {
  if (loading) {
    return <div className="empty-state">Loading incidents...</div>;
  }

  if (incidents.length === 0) {
    return (
      <div className="empty-state">
        No incidents match your current filters. Click{" "}
        <strong>+ Report Incident</strong> to log one.
      </div>
    );
  }

  return (
    <section className="incident-list" aria-label="Incident list">
      {incidents.map((incident) => (
        <article key={incident._id} className="incident-card">
          <div className="incident-top">
            <div>
              <h3 className="incident-title">{incident.title}</h3>
              <div className="incident-meta">
                <span className="service-tag">{incident.service}</span>
                <span>
                  Logged {new Date(incident.createdAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="badges">
              <span className={`badge sev-${incident.severity}`}>
                {incident.severity}
              </span>
              <span className={`badge status-${incident.status}`}>
                {incident.status}
              </span>
            </div>
          </div>

          <p className="incident-desc">{incident.description}</p>

          {incident.resolutionNotes && (
            <div className="resolution-box">
              <strong>Resolution:</strong> {incident.resolutionNotes}
            </div>
          )}

          <div className="incident-footer">
            <div>
              {incident.githubUrl ? (
                <a
                  href={incident.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="github-link"
                >
                  {formatGitHubLabel(incident.githubUrl)} ↗
                </a>
              ) : (
                <a
                  href={buildNewIssueUrl(incident)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="github-link"
                >
                  Raise GitHub Issue ↗
                </a>
              )}
            </div>

            <div className="incident-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onEdit(incident)}
              >
                Edit / Update
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onDelete(incident)}
              >
                Delete
              </button>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

export default IncidentList;
