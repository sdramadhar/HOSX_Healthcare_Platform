export function healthController() {
  return {
    vitals: "POST /api/vitals",
    history: "GET /api/vitals/history",
    devices: "GET /api/devices",
    reports: "GET /api/reports/health"
  };
}
