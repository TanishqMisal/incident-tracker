import { useState, useEffect, useCallback } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Trash2,
  Edit3,
  RefreshCw,
} from "lucide-react";
import {
  fetchIncidents,
  fetchStats,
  createIncident,
  updateIncident,
  deleteIncident,
} from "./api/incidentApi";
import IncidentModal from "./components/IncidentModal";

const severityBadge = {
  Critical: "bg-red-500/15 text-red-400 border-red-500/30",
  Major: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Minor: "bg-blue-500/15 text-blue-400 border-blue-500/30",
};

const statusBadge = {
  Investigating: "bg-red-500/15 text-red-300",
  Identified: "bg-orange-500/15 text-orange-300",
  Monitoring: "bg-yellow-500/15 text-yellow-300",
  Resolved: "bg-emerald-500/15 text-emerald-300",
};

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    critical: 0,
    resolved: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    severity: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.status) params.status = filters.status;
      if (filters.severity) params.severity = filters.severity;

      const [incRes, statsRes] = await Promise.all([
        fetchIncidents(params),
        fetchStats(),
      ]);
      setIncidents(incRes.data);
      setStats(statsRes.data);
    } catch (err) {
      setError(
        "Unable to reach the backend API. Make sure the Express server is running on port 5000.",
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => loadData(), 250);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleSave = async (formData) => {
    if (editingIncident) {
      await updateIncident(editingIncident._id, {
        status: formData.status,
        severity: formData.severity,
        updateMessage: formData.updateMessage,
      });
    } else {
      await createIncident({
        title: formData.title,
        service: formData.service,
        severity: formData.severity,
        description: formData.description,
      });
    }
    setEditingIncident(null);
    await loadData();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this incident permanently?")) return;
    try {
      await deleteIncident(id);
      await loadData();
    } catch {
      setError("Failed to delete incident.");
    }
  };

  const openCreateModal = () => {
    setEditingIncident(null);
    setModalOpen(true);
  };

  const openEditModal = (inc) => {
    setEditingIncident(inc);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600/20 text-blue-400">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                Incident & Downtime Tracker
              </h1>
              <p className="text-xs text-slate-400">
                Mini-StatusPage · Real-time ops logging
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" />
              Report Incident
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {/* Error Banner */}
        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard
            icon={<Activity className="h-5 w-5 text-blue-400" />}
            label="Total Logged"
            value={stats.total}
          />
          <StatCard
            icon={<Clock className="h-5 w-5 text-amber-400" />}
            label="Active"
            value={stats.active}
          />
          <StatCard
            icon={<AlertTriangle className="h-5 w-5 text-red-400" />}
            label="Critical"
            value={stats.critical}
          />
          <StatCard
            icon={<CheckCircle2 className="h-5 w-5 text-emerald-400" />}
            label="Resolved"
            value={stats.resolved}
          />
        </section>

        {/* Filters */}
        <section className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search incidents by title..."
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="Investigating">Investigating</option>
            <option value="Identified">Identified</option>
            <option value="Monitoring">Monitoring</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select
            value={filters.severity}
            onChange={(e) =>
              setFilters({ ...filters, severity: e.target.value })
            }
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="Major">Major</option>
            <option value="Minor">Minor</option>
          </select>
        </section>

        {/* Incident List */}
        <section className="space-y-4">
          {loading ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center text-sm text-slate-400">
              Loading incidents...
            </div>
          ) : incidents.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
              <p className="text-sm text-slate-400">
                No incidents match your current filters.
              </p>
            </div>
          ) : (
            incidents.map((inc) => (
              <article
                key={inc._id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${severityBadge[inc.severity]}`}
                      >
                        {inc.severity}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge[inc.status]}`}
                      >
                        {inc.status}
                      </span>
                      <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300">
                        {inc.service}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white">
                      {inc.title}
                    </h3>
                    <p className="text-sm text-slate-400">{inc.description}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(inc)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-blue-400"
                      title="Update Status"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(inc._id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-red-400"
                      title="Delete Incident"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Timeline */}
                {inc.updates?.length > 0 && (
                  <div className="mt-4 border-t border-slate-800 pt-3">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
                      Timeline Updates
                    </p>
                    <div className="space-y-1.5">
                      {inc.updates.map((u, idx) => (
                        <div
                          key={idx}
                          className="flex items-start justify-between gap-4 text-xs"
                        >
                          <p className="text-slate-300">
                            <span className="font-semibold text-slate-200">
                              {u.status}:
                            </span>{" "}
                            {u.message}
                          </p>
                          <span className="shrink-0 text-slate-500">
                            {new Date(u.timestamp).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      </main>

      <IncidentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        editingIncident={editingIncident}
      />
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        {icon}
      </div>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
