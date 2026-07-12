const API_BASE = import.meta.env.VITE_API_BASE || "";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || payload.error || `Request failed with ${response.status}`);
  }

  return payload;
}

export const hosxApi = {
  health: () => request("/api/health"),
  dashboard: () => request("/api/dashboard"),
  analytics: () => request("/api/analytics"),
  search: (query) => request(`/api/search?q=${encodeURIComponent(query)}`),

  login: (body) => request("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),
  signup: (body) => request("/api/auth/signup", { method: "POST", body: JSON.stringify(body) }),
  forgotPassword: (body) => request("/api/auth/forgot-password", { method: "POST", body: JSON.stringify(body) }),
  verifyOtp: (body) => request("/api/auth/verify-otp", { method: "POST", body: JSON.stringify(body) }),
  resetPassword: (body) => request("/api/auth/reset-password", { method: "POST", body: JSON.stringify(body) }),
  googleLogin: (body) => request("/api/auth/google", { method: "POST", body: JSON.stringify(body) }),
  logout: (body) => request("/api/auth/logout", { method: "POST", body: JSON.stringify(body) }),

  profile: () => request("/api/profile"),
  updateProfile: (body) => request("/api/profile", { method: "PUT", body: JSON.stringify(body) }),
  updateSecurity: (body) => request("/api/settings/security", { method: "PUT", body: JSON.stringify(body) }),
  changePassword: (body) => request("/api/settings/change-password", { method: "POST", body: JSON.stringify(body) }),

  patients: () => request("/api/patients"),
  createPatient: (body) => request("/api/patients", { method: "POST", body: JSON.stringify(body) }),
  updatePatient: (id, body) => request(`/api/patients/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deletePatient: (id) => request(`/api/patients/${id}`, { method: "DELETE" }),

  doctors: () => request("/api/doctors"),
  createDoctor: (body) => request("/api/doctors", { method: "POST", body: JSON.stringify(body) }),
  updateDoctor: (id, body) => request(`/api/doctors/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteDoctor: (id) => request(`/api/doctors/${id}`, { method: "DELETE" }),

  appointments: () => request("/api/appointments"),
  createAppointment: (body) => request("/api/appointment", { method: "POST", body: JSON.stringify(body) }),
  updateAppointment: (id, body) => request(`/api/appointment/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteAppointment: (id) => request(`/api/appointment/${id}`, { method: "DELETE" }),

  records: () => request("/api/records"),
  createRecord: (body) => request("/api/records", { method: "POST", body: JSON.stringify(body) }),
  updateRecord: (id, body) => request(`/api/records/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteRecord: (id) => request(`/api/records/${id}`, { method: "DELETE" }),

  vitalsHistory: () => request("/api/vitals/history"),
  devices: () => request("/api/devices"),
  saveVitals: (body) => request("/api/vitals", { method: "POST", body: JSON.stringify(body) }),

  skinScan: (body) => request("/api/skin-scan", { method: "POST", body: JSON.stringify(body) }),
  skinScanHistory: () => request("/api/skin-scan/history"),

  mentalChat: (body) => request("/api/mental-health/chat", { method: "POST", body: JSON.stringify(body) }),
  mentalHistory: () => request("/api/mental-health/history"),
  mentalReport: () => request("/api/mental-health/report"),

  triggerSos: (body) => request("/api/sos", { method: "POST", body: JSON.stringify(body) }),
  sosHistory: () => request("/api/sos/history"),

  predictRisk: (body) => request("/api/risk/predict", { method: "POST", body: JSON.stringify(body) }),
  riskHistory: () => request("/api/risk/history"),

  diseaseScan: (body) => request("/api/disease/scan", { method: "POST", body: JSON.stringify(body) }),
  diseaseHistory: () => request("/api/disease/history"),

  fitnessHistory: () => request("/api/fitness/history"),
  saveFitnessLog: (body) => request("/api/fitness/log", { method: "POST", body: JSON.stringify(body) }),
  generateFitnessPlan: (body) => request("/api/fitness/generate-plan", { method: "POST", body: JSON.stringify(body) }),

  analyzeOcr: (body) => request("/api/ocr/analyze", { method: "POST", body: JSON.stringify(body) }),
  ocrHistory: () => request("/api/ocr/history"),

  medications: () => request("/api/medication"),
  createMedication: (body) => request("/api/medication", { method: "POST", body: JSON.stringify(body) }),
  updateMedication: (id, body) => request(`/api/medication/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteMedication: (id) => request(`/api/medication/${id}`, { method: "DELETE" }),

  voiceHistory: () => request("/api/voice/history"),
  speechToText: (body) => request("/api/voice/stt", { method: "POST", body: JSON.stringify(body) }),
  textToSpeech: (body) => request("/api/voice/tts", { method: "POST", body: JSON.stringify(body) }),

  hospitalDashboard: () => request("/api/hospital/dashboard"),
  hospitalBeds: () => request("/api/hospital/beds"),
  hospitalWards: () => request("/api/hospital/wards"),

  familyMembers: () => request("/api/family-members").catch(() => request("/api/family-member")),
  createFamilyMember: (body) => request("/api/family-member", { method: "POST", body: JSON.stringify(body) }),
  deleteFamilyMember: (id) => request(`/api/family-member/${id}`, { method: "DELETE" }),

  notifications: () => request("/api/notifications"),
  createNotification: (body) => request("/api/notifications", { method: "POST", body: JSON.stringify(body) }),
  markNotificationRead: (id) => request(`/api/notifications/${id}/read`, { method: "PUT" }),

  reportHealth: () => request("/api/reports/health"),
  reportHospital: () => request("/api/reports/hospital"),
  reportAppointments: () => request("/api/reports/appointments"),
  reportPatients: () => request("/api/reports/patients"),
  generateReport: (body) => request("/api/reports/generate", { method: "POST", body: JSON.stringify(body) }),

  adminUsers: () => request("/api/admin/users"),
  adminReports: () => request("/api/admin/reports"),
  adminAnalytics: () => request("/api/admin/analytics"),
  deleteAdminUser: (id) => request(`/api/admin/user/${id}`, { method: "DELETE" })
};

export { request, API_BASE };
