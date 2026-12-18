function FilterBar({ filters, onChange, onReset }) {
  const hasActiveFilters =
    filters.search.trim() !== "" ||
    filters.status !== "All" ||
    filters.severity !== "All";

  return (
    <section className="filter-bar" aria-label="Filter incidents">
      <input
        type="text"
        placeholder="Search by title, service, or description..."
        value={filters.search}
        onChange={(e) => onChange("search", e.target.value)}
      />

      <select
        aria-label="Filter by status"
        value={filters.status}
        onChange={(e) => onChange("status", e.target.value)}
      >
        <option value="All">All Statuses</option>
        <option value="Open">Open</option>
        <option value="Investigating">Investigating</option>
        <option value="Resolved">Resolved</option>
      </select>

      <select
        aria-label="Filter by severity"
        value={filters.severity}
        onChange={(e) => onChange("severity", e.target.value)}
      >
        <option value="All">All Severities</option>
        <option value="Critical">Critical</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>

      {hasActiveFilters && (
        <button type="button" className="btn btn-secondary" onClick={onReset}>
          Clear
        </button>
      )}
    </section>
  );
}

export default FilterBar;
