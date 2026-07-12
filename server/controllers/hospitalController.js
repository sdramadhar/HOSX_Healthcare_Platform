export function hospitalController() {
  return {
    dashboard: "GET /api/hospital/dashboard",
    beds: "GET /api/hospital/beds",
    wards: "GET /api/hospital/wards",
    adminAnalytics: "GET /api/admin/analytics"
  };
}
