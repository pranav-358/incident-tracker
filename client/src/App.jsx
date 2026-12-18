import { useCallback, useEffect, useState } from "react";
import {
  createIncident,
  deleteIncident,
  getIncidents,
  getSummary,
  updateIncident,
} from "./api/incidentApi";
import SummaryCards from "./components/SummaryCards";
import FilterBar from "./components/FilterBar";
import IncidentForm from "./components/IncidentForm";
import IncidentList from "./components/IncidentList";

const INITIAL_FILTERS = {
  search: "",
  status: "All",
  severity: "All",
};

const INITIAL_SUMMARY = {
  total: 0,
  open: 0,
  investigating: 0,
  resolved: 0,
  criticalOpen: 0,
};

function App() {
  const [incidents, setIncidents] = useState([]);
  const [summary, setSummary] = useState(INITIAL_SUMMARY);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingIncident, setEditingIncident] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadSummary = useCallback(async () => {
    const res = await getSummary();
    setSummary(res.data);
  }, []);

  const loadIncidents = useCallback(async (activeFilters) => {
    const res = await getIncidents(activeFilters);
    setIncidents(res.data);
  }, []);

  // Fetch filtered incidents (short 250ms debounce avoids firing an API call on every keystroke)
  useEffect(() => {
    let ignore = false;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");
        const [incidentsRes, summaryRes] = await Promise.all([
          getIncidents(filters),
          getSummary(),
        ]);
        if (!ignore) {
          setIncidents(incidentsRes.data);
          setSummary(summaryRes.data);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 250);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [filters]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const openCreateForm = () => {
    setEditingIncident(null);
    setShowForm(true);
  };

  const openEditForm = (incident) => {
    setEditingIncident(incident);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingIncident(null);
  };

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    try {
      if (editingIncident) {
        await updateIncident(editingIncident._id, payload);
      } else {
        await createIncident(payload);
      }
      await Promise.all([loadIncidents(filters), loadSummary()]);
      closeForm();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (incident) => {
    const confirmed = window.confirm(
      `Delete incident "${incident.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      setError("");
      await deleteIncident(incident._id);
      await Promise.all([loadIncidents(filters), loadSummary()]);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="app-container">
      <header className="app-header">
        <div>
          <h1>Incident & Bug Triage Tracker</h1>
          <p>Log production issues, track resolution notes, and map fixes to GitHub.</p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreateForm}
        >
          + Report Incident
        </button>
      </header>

      {error && <div className="alert-error">{error}</div>}

      <SummaryCards summary={summary} />

      {showForm && (
        <IncidentForm
          key={editingIncident ? editingIncident._id : "new"}
          initialData={editingIncident}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
          submitting={submitting}
        />
      )}

      <FilterBar
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <IncidentList
        incidents={incidents}
        loading={loading}
        onEdit={openEditForm}
        onDelete={handleDelete}
      />
    </main>
  );
}

export default App;
