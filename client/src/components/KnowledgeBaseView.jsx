import { useState } from "react";

function KnowledgeBaseView({ incidents, loading, onSelectIncident }) {
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const resolvedIncidents = incidents.filter(
    (item) => item.status === "Resolved"
  );

  const filtered = resolvedIncidents.filter((item) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.service.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      (item.resolutionNotes || "").toLowerCase().includes(q)
    );
  });

  const handleCopyFix = async (incident) => {
    const summaryText = [
      `Incident: ${incident.title} (${incident.service})`,
      `Symptom: ${incident.description}`,
      `Fix: ${incident.resolutionNotes}`,
      incident.githubUrl ? `Reference: ${incident.githubUrl}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedId(incident._id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
  };

  return (
    <>
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search past fixes by error message, service, or root cause..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setQuery("")}
          >
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <div className="empty-state">Loading resolved playbooks...</div>
      ) : resolvedIncidents.length === 0 ? (
        <div className="empty-state">
          No resolved incidents yet. Once a teammate resolves an incident with
          root-cause notes, it appears here automatically as a reusable fix
          playbook.
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          No documented fixes match "{query}".
        </div>
      ) : (
        <section className="kb-grid" aria-label="Resolved incident playbooks">
          {filtered.map((incident) => (
            <article key={incident._id} className="kb-card">
              <div className="incident-top">
                <div>
                  <button
                    type="button"
                    className="incident-title-btn"
                    onClick={() => onSelectIncident(incident)}
                  >
                    {incident.title}
                  </button>
                  <div className="incident-meta">
                    <span className="service-tag">{incident.service}</span>
                    <span>
                      Resolved{" "}
                      {new Date(incident.updatedAt || incident.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <span className={`badge sev-${incident.severity}`}>
                  {incident.severity}
                </span>
              </div>

              <div>
                <div className="kb-section-label">Problem / Symptom</div>
                <p className="incident-desc" style={{ marginTop: 0 }}>
                  {incident.description}
                </p>
              </div>

              <div>
                <div className="kb-section-label">Verified Root Cause & Fix</div>
                <div className="kb-fix-box">{incident.resolutionNotes}</div>
              </div>

              <div className="kb-footer">
                {incident.githubUrl ? (
                  <a
                    href={incident.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="github-link"
                  >
                    Linked GitHub Fix ↗
                  </a>
                ) : (
                  <span className="panel-subtitle">No PR linked</span>
                )}

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleCopyFix(incident)}
                >
                  {copiedId === incident._id ? "Copied Fix ✓" : "Copy Fix"}
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  );
}

export default KnowledgeBaseView;
