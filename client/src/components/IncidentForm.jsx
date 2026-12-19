import { useEffect, useMemo, useState } from "react";

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "this",
  "that",
  "into",
  "not",
  "are",
  "was",
  "has",
  "have",
]);

function IncidentForm({
  initialData,
  existingIncidents = [],
  onViewSimilar,
  onSubmit,
  onCancel,
  submitting,
}) {
  const isEditing = Boolean(initialData);

  const [form, setForm] = useState({
    title: initialData?.title || "",
    service: initialData?.service || "",
    description: initialData?.description || "",
    severity: initialData?.severity || "Medium",
    status: initialData?.status || "Open",
    resolutionNotes: initialData?.resolutionNotes || "",
    githubUrl: initialData?.githubUrl || "",
  });

  const [formError, setFormError] = useState("");

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel, submitting]);

  // Detect potentially related past incidents while creating a new report
  const similarIncidents = useMemo(() => {
    if (isEditing || existingIncidents.length === 0) return [];

    const serviceQuery = form.service.trim().toLowerCase();
    const titleKeywords = form.title
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter((word) => word.length >= 3 && !STOP_WORDS.has(word));

    if (serviceQuery.length < 3 && titleKeywords.length === 0) return [];

    return existingIncidents
      .map((item) => {
        let score = 0;
        const itemService = (item.service || "").toLowerCase();
        const itemText = `${item.title} ${item.description}`.toLowerCase();

        if (serviceQuery.length >= 3 && itemService.includes(serviceQuery)) {
          score += 2;
        }

        titleKeywords.forEach((word) => {
          if (itemText.includes(word)) score += 1;
        });

        return { item, score };
      })
      .filter(({ score }) => score >= 1)
      .sort((a, b) => {
        // Show resolved incidents with documented fixes first, then higher match score
        if (a.item.status === "Resolved" && b.item.status !== "Resolved") return -1;
        if (b.item.status === "Resolved" && a.item.status !== "Resolved") return 1;
        return b.score - a.score;
      })
      .slice(0, 3)
      .map(({ item }) => item);
  }, [isEditing, existingIncidents, form.title, form.service]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedTitle = form.title.trim();
    const trimmedService = form.service.trim();
    const trimmedDescription = form.description.trim();
    const trimmedNotes = form.resolutionNotes.trim();
    const trimmedGithub = form.githubUrl.trim();

    if (trimmedTitle.length < 5) {
      return setFormError("Title must be at least 5 characters.");
    }
    if (!trimmedService) {
      return setFormError("Affected service name is required.");
    }
    if (!trimmedDescription) {
      return setFormError("Description is required.");
    }
    if (form.status === "Resolved" && !trimmedNotes) {
      return setFormError(
        "Resolution notes are required before marking an incident as Resolved."
      );
    }
    if (trimmedGithub && !/^https:\/\/github\.com\/.+/.test(trimmedGithub)) {
      return setFormError("GitHub URL must start with https://github.com/");
    }

    try {
      await onSubmit({
        title: trimmedTitle,
        service: trimmedService,
        description: trimmedDescription,
        severity: form.severity,
        status: form.status,
        resolutionNotes: trimmedNotes,
        githubUrl: trimmedGithub,
      });
    } catch (err) {
      setFormError(err.message);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? "Edit incident" : "Report new incident"}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onCancel();
      }}
    >
      <form className="modal-panel" onSubmit={handleSubmit}>
        <div className="form-header">
          <h2>{isEditing ? "Edit / Resolve Incident" : "Report New Incident"}</h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancel}
            disabled={submitting}
          >
            Close ✕
          </button>
        </div>

        {formError && <div className="alert-error">{formError}</div>}

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="title">Incident Title *</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="e.g., Auth service returning 502 on login"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="service">Affected Service *</label>
            <input
              id="service"
              name="service"
              type="text"
              placeholder="e.g., auth-api, billing-worker"
              value={form.service}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {similarIncidents.length > 0 && (
          <div className="similar-banner" role="status">
            <div className="similar-banner-title">
              Similar past incidents found — check before logging a duplicate:
            </div>
            <div className="similar-list">
              {similarIncidents.map((item) => (
                <div key={item._id} className="similar-item">
                  <div>
                    <div className="similar-item-title">{item.title}</div>
                    <div className="similar-item-meta">
                      <span className="service-tag">{item.service}</span>
                      <span className={`badge status-${item.status}`}>
                        {item.status}
                      </span>
                      {item.status === "Resolved" && item.resolutionNotes && (
                        <span className="similar-fix-hint">
                          Has verified fix
                        </span>
                      )}
                    </div>
                  </div>
                  {onViewSimilar && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onViewSimilar(item)}
                    >
                      {item.status === "Resolved" ? "View Fix" : "Inspect"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="severity">Severity</label>
            <select
              id="severity"
              name="severity"
              value={form.severity}
              onChange={handleChange}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="Open">Open</option>
              <option value="Investigating">Investigating</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            rows="3"
            placeholder="What broke, who is impacted, and steps to reproduce..."
            value={form.description}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="githubUrl">GitHub Issue / PR Link (Optional)</label>
          <input
            id="githubUrl"
            name="githubUrl"
            type="url"
            placeholder="https://github.com/owner/repo/issues/12"
            value={form.githubUrl}
            onChange={handleChange}
          />
          <span className="form-hint">
            Link an existing GitHub issue, PR, or commit tied to this bug.
          </span>
        </div>

        <div className="form-field">
          <label htmlFor="resolutionNotes">
            Resolution Notes {form.status === "Resolved" ? "*" : "(Optional)"}
          </label>
          <textarea
            id="resolutionNotes"
            name="resolutionNotes"
            rows="3"
            placeholder="Root cause and fix applied so teammates can reuse it (required when Resolved)"
            value={form.resolutionNotes}
            onChange={handleChange}
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting
              ? "Saving..."
              : isEditing
              ? "Save Changes"
              : "Create Incident"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default IncidentForm;
