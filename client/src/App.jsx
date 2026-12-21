import { useState, useEffect, useCallback, useRef } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Plus,
  Search,
  Trash2,
  Edit3,
  RefreshCw,
  Timer,
} from "lucide-react";
import {
  fetchIncidents,
  fetchStats,
  createIncident,
  updateIncident,
  deleteIncident,
} from "./api/incidentApi";
import IncidentModal from "./components/IncidentModal";
import {
  formatDuration,
  getIncidentDuration,
  exportIncidentsToCSV,
} from "./utils/formatters";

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

const healthDot = {
  Operational: "bg-emerald-400",
  Degraded: "bg-amber-400",
  Outage: "bg-red-500",
};

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    critical: 0,
    resolved: 0,
    avgResolutionMinutes: 0,
    serviceHealth: [],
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
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const loadData = useCallback(async ({ background = false } = {}) => {
    if (!background) setLoading(true);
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
      setLastUpdated(new Date());
    } catch {
      const message =
        "Unable to reach the backend API. Make sure the Express server is running on port 5000.";
      setError(message);
      showToast(message, "error");
    } finally {
      if (!background) setLoading(false);
    }
  }, [filters, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => loadData(), 250);
    return () => clearTimeout(timer);
  }, [loadData]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const interval = setInterval(() => loadData({ background: true }), 30000);
    return () => clearInterval(interval);
  }, [autoRefresh, loadData]);

  const handleSave = async (formData) => {
    try {
      if (editingIncident) {
        await updateIncident(editingIncident._id, {
          status: formData.status,
          severity: formData.severity,
          updateMessage: formData.updateMessage,
        });
        showToast("Incident updated successfully.");
      } else {
        await createIncident({
          title: formData.title,
          service: formData.service,
          severity: formData.severity,
          description: formData.description,
        });
        showToast("Incident created successfully.");
      }
      setEditingIncident(null);
      await loadData();
    } catch (requestError) {
      showToast(
        requestError.response?.data?.message || "Unable to save incident.",
        "error",
      );
      throw requestError;
    }
  };

  const handleDelete = async () => {
    if (!deleteCandidate) return;
    setDeleting(true);
    try {
      await deleteIncident(deleteCandidate._id);
      showToast("Incident deleted successfully.");
      setDeleteCandidate(null);
      await loadData();
    } catch (requestError) {
      showToast(
        requestError.response?.data?.message || "Failed to delete incident.",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = () => {
    try {
      exportIncidentsToCSV(incidents);
      showToast("Incidents exported to CSV.");
    } catch {
      showToast("Failed to export incidents to CSV.", "error");
    }
  };

  // Overall System Status Banner logic
  const getBanner = () => {
    if (stats.critical > 0) {
      return {
        label: "Major System Outage",
        sub: `${stats.critical} critical incident${stats.critical > 1 ? "s" : ""} currently active.`,
        style: "border-red-500/40 bg-red-500/10 text-red-300",
        dot: "bg-red-500 animate-pulse",
      };
    }
    if (stats.active > 0) {
      return {
        label: "Partial Service Degradation",
        sub: `${stats.active} active incident${stats.active > 1 ? "s" : ""} under investigation.`,
        style: "border-amber-500/40 bg-amber-500/10 text-amber-200",
        dot: "bg-amber-400 animate-pulse",
      };
    }
    return {
      label: "All Systems Operational",
      sub: "No active incidents reported across monitored services.",
      style: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
      dot: "bg-emerald-400",
    };
  };

  const banner = getBanner();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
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

          <div className="flex flex-wrap items-center justify-end gap-2">
            <div className="mr-1 text-right text-[11px] text-slate-500">
              <span className="block">
                Last updated:{" "}
                {lastUpdated ? lastUpdated.toLocaleTimeString() : "—"}
              </span>
            </div>
            <button
              onClick={() => setAutoRefresh((enabled) => !enabled)}
              aria-pressed={autoRefresh}
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                autoRefresh
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-slate-700 text-slate-300 hover:bg-slate-800"
              }`}
            >
              Auto-refresh: {autoRefresh ? "ON" : "OFF"}
            </button>
            <button
              onClick={handleExport}
              disabled={incidents.length === 0}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40"
              title="Export filtered incidents to CSV"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              onClick={loadData}
              className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                setEditingIncident(null);
                setModalOpen(true);
              }}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" />
              Report Incident
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* System Status Banner */}
        <section
          className={`flex items-center justify-between rounded-xl border px-5 py-4 ${banner.style}`}
        >
          <div className="flex items-center gap-3">
            <span className={`h-3 w-3 rounded-full ${banner.dot}`} />
            <div>
              <h2 className="text-base font-semibold">{banner.label}</h2>
              <p className="text-xs opacity-80">{banner.sub}</p>
            </div>
          </div>
          <span className="hidden text-xs opacity-70 sm:block">
            Live status
          </span>
        </section>

        {/* Per-Service Health Grid */}
        {stats.serviceHealth?.length > 0 && (
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {stats.serviceHealth.map((s) => (
              <div
                key={s.service}
                className="rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-slate-200">
                    {s.service}
                  </span>
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${healthDot[s.health]}`}
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  {s.health}
                  {s.activeCount > 0 ? ` (${s.activeCount})` : ""}
                </p>
              </div>
            ))}
          </section>
        )}

        {/* Summary Cards + MTTR */}
        <section className="grid grid-cols-2 gap-4 md:grid-cols-5">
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
          <StatCard
            icon={<Timer className="h-5 w-5 text-violet-400" />}
            label="Avg Resolution (MTTR)"
            value={
              stats.resolved > 0
                ? formatDuration(stats.avgResolutionMinutes)
                : "—"
            }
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
            incidents.map((inc) => {
              const duration = getIncidentDuration(
                inc.createdAt,
                inc.resolvedAt,
              );
              return (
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
                        {inc.status === "Resolved" && duration && (
                          <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs text-violet-300">
                            Resolved in {duration}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-white">
                        {inc.title}
                      </h3>
                      <p className="text-sm text-slate-400">
                        {inc.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingIncident(inc);
                          setModalOpen(true);
                        }}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-blue-400"
                        title="Update Status"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteCandidate(inc)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-red-400"
                        title="Delete Incident"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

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
              );
            })
          )}
        </section>
      </main>

      <IncidentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        editingIncident={editingIncident}
      />

      {deleteCandidate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) {
              setDeleteCandidate(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl"
          >
            <h2 id="delete-dialog-title" className="text-lg font-semibold">
              Delete incident?
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Are you sure you want to permanently delete{" "}
              <span className="font-medium text-slate-200">
                {deleteCandidate.title}
              </span>
              ?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteCandidate(null)}
                disabled={deleting}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete incident"}
              </button>
            </div>
          </section>
        </div>
      )}

      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          className={`fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl border px-4 py-3 text-sm shadow-xl ${
            toast.type === "error"
              ? "border-red-500/40 bg-slate-900 text-red-300"
              : "border-slate-700 bg-slate-900 text-slate-100"
          }`}
        >
          {toast.message}
        </div>
      )}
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
