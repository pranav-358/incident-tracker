import { useState } from "react";

function IncidentForm({ initialData, onSubmit, onCancel, submitting }) {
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
    <form className="form-card" onSubmit={handleSubmit}>
      <div className="form-header">
        <h2>{isEditing ? "Edit Incident" : "Report New Incident"}</h2>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onCancel}
        >
          Close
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
          rows="2"
          placeholder="Root cause and fix applied (required before marking Resolved)"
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
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting
            ? "Saving..."
            : isEditing
            ? "Save Changes"
            : "Create Incident"}
        </button>
      </div>
    </form>
  );
}

export default IncidentForm;
