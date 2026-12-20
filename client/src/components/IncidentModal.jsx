import { useState, useEffect } from "react";
import { X } from "lucide-react";

const SERVICES = [
  "API Gateway",
  "Authentication",
  "Database",
  "Payment Service",
  "Frontend",
  "Other",
];
const SEVERITIES = ["Critical", "Major", "Minor"];
const STATUSES = ["Investigating", "Identified", "Monitoring", "Resolved"];

export default function IncidentModal({
  isOpen,
  onClose,
  onSubmit,
  editingIncident,
}) {
  const [form, setForm] = useState({
    title: "",
    service: "API Gateway",
    severity: "Minor",
    description: "",
    status: "Investigating",
    updateMessage: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingIncident) {
      setForm({
        title: editingIncident.title,
        service: editingIncident.service,
        severity: editingIncident.severity,
        description: editingIncident.description,
        status: editingIncident.status,
        updateMessage: "",
      });
    } else {
      setForm({
        title: "",
        service: "API Gateway",
        severity: "Minor",
        description: "",
        status: "Investigating",
        updateMessage: "",
      });
    }
    setError("");
  }, [editingIncident, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!editingIncident && form.title.trim().length < 5) {
      return setError("Title must be at least 5 characters long.");
    }
    if (!editingIncident && !form.description.trim()) {
      return setError("Please provide a brief description of the incident.");
    }

    setSaving(true);
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {editingIncident ? "Update Incident" : "Report New Incident"}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!editingIncident && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">
                Incident Title
              </label>
              <input
                type="text"
                placeholder="e.g., API Gateway 502 spike in Mumbai region"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {!editingIncident && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">
                  Affected Service
                </label>
                <select
                  value={form.service}
                  onChange={(e) =>
                    setForm({ ...form, service: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                >
                  {SERVICES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className={editingIncident ? "" : ""}>
              <label className="mb-1 block text-xs font-medium text-slate-400">
                Severity
              </label>
              <select
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                {SEVERITIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {editingIncident && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {!editingIncident ? (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">
                Description
              </label>
              <textarea
                rows={3}
                placeholder="Describe impact, error symptoms, or affected users..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">
                Timeline Update Note
              </label>
              <textarea
                rows={3}
                placeholder="e.g., Rolled back recent deploy; monitoring latency..."
                value={form.updateMessage}
                onChange={(e) =>
                  setForm({ ...form, updateMessage: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingIncident
                  ? "Save Update"
                  : "Create Incident"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
