import { useCallback, useEffect, useState } from "react";
import {
  createIncident,
  deleteIncident,
  getIncidents,
  getSummary,
  updateIncident,
} from "./api/incidentApi";
import Sidebar from "./components/Sidebar";
import OverviewView from "./components/OverviewView";
import KnowledgeBaseView from "./components/KnowledgeBaseView";
import FilterBar from "./components/FilterBar";
import IncidentList from "./components/IncidentList";
import IncidentForm from "./components/IncidentForm";
import IncidentDetailDrawer from "./components/IncidentDetailDrawer";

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

const PAGE_COPY = {
  overview: {
    title: "System Health Overview",
    subtitle:
      "Track active production risk, recurring service failures, and resolution velocity.",
  },
  queue: {
    title: "Incident Triage Queue",
    subtitle:
      "Filter live bugs, move issues into investigation, and enforce root-cause notes before closing.",
  },
  kb: {
    title: "Fix Knowledge Base",
    subtitle:
      "Search verified root causes and fixes from resolved incidents so teammates never debug the same bug twice.",
  },
};

function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [allIncidents, setAllIncidents] = useState([]);
  const [queueIncidents, setQueueIncidents] = useState([]);
  const [summary, setSummary] = useState(INITIAL_SUMMARY);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [initialLoading, setInitialLoading] = useState(true);
  const [queueLoading, setQueueLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingIncident, setEditingIncident] = useState(null);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Refresh global dataset (for Overview charts, Knowledge Base, and sidebar badges)
  const refreshGlobalData = useCallback(async () => {
    const [allRes, summaryRes] = await Promise.all([
      getIncidents(),
      getSummary(),
    ]);
    setAllIncidents(allRes.data);
    setSummary(summaryRes.data);
  }, []);

  // Refresh server-filtered queue list
  const refreshQueueData = useCallback(async (activeFilters) => {
    const res = await getIncidents(activeFilters);
    setQueueIncidents(res.data);
  }, []);

  // Initial load for Overview + Knowledge Base
  useEffect(() => {
    let ignore = false;

    const loadInitial = async () => {
      try {
        setInitialLoading(true);
        setError("");
        const [allRes, summaryRes] = await Promise.all([
          getIncidents(),
          getSummary(),
        ]);
        if (!ignore) {
          setAllIncidents(allRes.data);
          setSummary(summaryRes.data);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setInitialLoading(false);
      }
    };

    loadInitial();
    return () => {
      ignore = true;
    };
  }, []);

  // Debounced server-side query for the Incident Queue tab
  useEffect(() => {
    let ignore = false;

    const timer = setTimeout(async () => {
      try {
        setQueueLoading(true);
        setError("");
        const res = await getIncidents(filters);
        if (!ignore) {
          setQueueIncidents(res.data);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setQueueLoading(false);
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
    setSelectedIncident(null);
    setEditingIncident(incident);
    setShowForm(true);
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
      await Promise.all([refreshGlobalData(), refreshQueueData(filters)]);
      closeForm();
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickInvestigate = async (incident) => {
    try {
      setError("");
      const updated = await updateIncident(incident._id, {
        status: "Investigating",
      });
      await Promise.all([refreshGlobalData(), refreshQueueData(filters)]);
      if (selectedIncident && selectedIncident._id === incident._id) {
        setSelectedIncident(updated.data);
      }
    } catch (err) {
      setError(err.message);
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
      if (selectedIncident && selectedIncident._id === incident._id) {
        setSelectedIncident(null);
      }
      await Promise.all([refreshGlobalData(), refreshQueueData(filters)]);
    } catch (err) {
      setError(err.message);
    }
  };

  const pageMeta = PAGE_COPY[activeTab];

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        counts={{
          active: summary.open + summary.investigating,
          resolved: summary.resolved,
        }}
        onOpenCreate={openCreateForm}
      />

      <main className="main-content">
        <header className="page-header">
          <div>
            <h1>{pageMeta.title}</h1>
            <p>{pageMeta.subtitle}</p>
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

        {activeTab === "overview" && (
          <OverviewView
            summary={summary}
            incidents={allIncidents}
            loading={initialLoading}
            onSelectIncident={setSelectedIncident}
            onSelectTab={setActiveTab}
            onOpenCreate={openCreateForm}
          />
        )}

        {activeTab === "queue" && (
          <>
            <FilterBar
              filters={filters}
              onChange={handleFilterChange}
              onReset={handleResetFilters}
            />
            <IncidentList
              incidents={queueIncidents}
              loading={queueLoading}
              onSelect={setSelectedIncident}
              onQuickInvestigate={handleQuickInvestigate}
              onEdit={openEditForm}
              onDelete={handleDelete}
            />
          </>
        )}

        {activeTab === "kb" && (
          <KnowledgeBaseView
            incidents={allIncidents}
            loading={initialLoading}
            onSelectIncident={setSelectedIncident}
          />
        )}
      </main>

            {showForm && (
        <IncidentForm
          key={editingIncident ? editingIncident._id : "new"}
          initialData={editingIncident}
          existingIncidents={allIncidents}
          onViewSimilar={(incident) => {
            closeForm();
            setSelectedIncident(incident);
          }}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
          submitting={submitting}
        />
      )}


      <IncidentDetailDrawer
        incident={selectedIncident}
        onClose={() => setSelectedIncident(null)}
        onQuickInvestigate={handleQuickInvestigate}
        onEdit={openEditForm}
        onDelete={handleDelete}
      />
    </div>
  );
}

export default App;
