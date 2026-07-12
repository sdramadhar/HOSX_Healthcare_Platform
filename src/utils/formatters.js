export function formatPercent(value) {
  return `${Math.round(Number(value) || 0)}%`;
}

export function formatDateTime(value) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function severityTone(severity) {
  const normalized = String(severity || "").toLowerCase();
  if (normalized.includes("critical") || normalized.includes("high")) return "danger";
  if (normalized.includes("moderate")) return "warning";
  return "stable";
}
