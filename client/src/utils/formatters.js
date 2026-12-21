export function formatDuration(minutes) {
  if (!minutes || minutes <= 0) return "< 1m";
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export function getIncidentDuration(createdAt, resolvedAt) {
  if (!createdAt || !resolvedAt) return null;
  const mins = Math.round(
    Math.max(0, (new Date(resolvedAt) - new Date(createdAt)) / 60000),
  );
  return formatDuration(mins);
}

export function exportIncidentsToCSV(incidents) {
  if (!incidents.length) return;

  const headers = [
    "Title",
    "Service",
    "Severity",
    "Status",
    "Created At",
    "Resolved At",
    "Description",
  ];
  const escapeCSV = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;

  const rows = incidents.map((inc) =>
    [
      inc.title,
      inc.service,
      inc.severity,
      inc.status,
      new Date(inc.createdAt).toLocaleString(),
      inc.resolvedAt ? new Date(inc.resolvedAt).toLocaleString() : "",
      inc.description,
    ]
      .map(escapeCSV)
      .join(","),
  );

  const csvContent = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute(
    "download",
    `incidents-${new Date().toISOString().slice(0, 10)}.csv`,
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
