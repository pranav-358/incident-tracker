import SummaryCards from "./SummaryCards";

const SEVERITIES = ["Critical", "High", "Medium", "Low"];

function OverviewView({
  summary,
  incidents,
  loading,
  onSelectIncident,
  onSelectTab,
  onOpenCreate,
}) {
  const total = incidents.length;

  // Compute severity distribution from all incidents
  const severityStats = SEVERITIES.map((level) => {
    const count = incidents.filter((item) => item.severity === level).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { level, count, pct };
  });

  // Compute top affected services
  const serviceMap = incidents.reduce((acc, item) => {
    const key = item.service || "unknown";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const topServices = Object.entries(serviceMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([service, count]) => ({
      service,
      count,
      pct: total > 0 ? Math.round((count / total) * 100) : 0,
    }));

  // Active urgent incidents (not resolved, Critical or High)
  const urgentIncidents = incidents
    .filter(
      (item) =>
        item.status !== "Resolved" &&
        (item.severity === "Critical" || item.severity === "High")
    )
    .slice(0, 5);

  return (
    <>
      <SummaryCards summary={summary} />

      <section className="overview-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Severity Breakdown</h2>
              <p className="panel-subtitle">Distribution across logged incidents</p>
            </div>
          </div>

          <div className="metric-bars">
            {severityStats.map(({ level, count, pct }) => (
              <div key={level} className="metric-row">
                <div className="metric-row-top">
                  <span>{level}</span>
                  <span>
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill fill-${level}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Top Affected Services</h2>
              <p className="panel-subtitle">Services with recurring issues</p>
            </div>
          </div>

          {topServices.length === 0 ? (
            <p className="panel-subtitle">
              Log incidents to track which services fail most often.
            </p>
          ) : (
            <div className="metric-bars">
              {topServices.map(({ service, count, pct }) => (
                <div key={service} className="metric-row">
                  <div className="metric-row-top">
                    <span className="service-tag">{service}</span>
                    <span>
                      {count} {count === 1 ? "issue" : "issues"}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill fill-service"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Active Urgent Incidents</h2>
            <p className="panel-subtitle">
              Open or investigating Critical and High severity bugs
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onSelectTab("queue")}
          >
            View Full Queue →
          </button>
        </div>

        {loading ? (
          <div className="empty-state">Loading overview...</div>
        ) : urgentIncidents.length === 0 ? (
          <div className="empty-state">
            No active Critical or High incidents right now.{" "}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ marginLeft: "8px" }}
              onClick={onOpenCreate}
            >
              + Log New Incident
            </button>
          </div>
        ) : (
          <div className="alert-list">
            {urgentIncidents.map((incident) => (
              <div
                key={incident._id}
                className="alert-row"
                role="button"
                tabIndex={0}
                onClick={() => onSelectIncident(incident)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onSelectIncident(incident);
                  }
                }}
              >
                <div>
                  <div className="alert-row-title">{incident.title}</div>
                  <div className="alert-row-meta">
                    <span className="service-tag">{incident.service}</span>
                    <span>
                      Logged {new Date(incident.createdAt).toLocaleDateString()}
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
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default OverviewView;
