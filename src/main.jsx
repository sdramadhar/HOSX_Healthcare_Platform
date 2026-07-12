import React, { startTransition, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { hosxApi } from "./services/api.js";
import "./styles.css";

const ROLES = ["Patient", "Doctor", "Hospital Admin", "Super Admin"];

const HEADER_LINKS = [
  { label: "Dashboard", path: "/" },
  { label: "Patients", path: "/patients" },
  { label: "Appointments", path: "/appointments" },
  { label: "AI Risk Prediction", path: "/risk-prediction" },
  { label: "Reports", path: "/reports" },
  { label: "Settings", path: "/settings" }
];

const MODULE_LINKS = [
  { label: "Command Center", path: "/" },
  { label: "Health Monitor", path: "/health-monitor" },
  { label: "Skin Scanner", path: "/skin-scanner" },
  { label: "Mental Health AI", path: "/mental-health" },
  { label: "Emergency SOS", path: "/emergency-sos" },
  { label: "Risk Prediction", path: "/risk-prediction" },
  { label: "Telemedicine", path: "/telemedicine" },
  { label: "Disease AI", path: "/disease-ai" },
  { label: "Fitness & Nutrition", path: "/fitness" },
  { label: "OCR Analyzer", path: "/ocr-analyzer" },
  { label: "Medications", path: "/medications" },
  { label: "Voice AI", path: "/voice-ai" },
  { label: "Hospital Management", path: "/hospital-management" },
  { label: "Health Records", path: "/health-records" },
  { label: "Family Hub", path: "/family-hub" },
  { label: "Admin Panel", path: "/admin-panel" }
];

const AUTH_ROUTES = ["/login", "/signup", "/forgot-password", "/otp", "/reset-password"];

const QUICK_ACTIONS = [
  { title: "Health Monitor", path: "/health-monitor", code: "HM", description: "Vitals, devices, alerts" },
  { title: "Patients", path: "/patients", code: "PT", description: "Profiles and summaries" },
  { title: "Appointments", path: "/appointments", code: "AP", description: "Schedule and follow-up" },
  { title: "AI Risk Prediction", path: "/risk-prediction", code: "RP", description: "Scoring and recommendations" },
  { title: "Reports", path: "/reports", code: "RP", description: "Exports and analytics" },
  { title: "Settings", path: "/settings", code: "ST", description: "Account and security" }
];

const emptyDashboard = {
  metrics: {
    healthScore: 0,
    riskLevel: "Unavailable",
    daysMonitored: 0,
    aiAnalyses: 0,
    patients: 0,
    doctors: 0,
    appointments: 0,
    notifications: 0
  },
  alerts: [],
  appointments: [],
  patients: [],
  risks: [],
  notifications: [],
  revenue: []
};

function App() {
  const [route, setRoute] = useState(window.location.pathname || "/");
  const [role, setRole] = useState("Patient");
  const [backendState, setBackendState] = useState({ ok: false, loading: true, message: "Checking API connection..." });
  const [searchValue, setSearchValue] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [searchStatus, setSearchStatus] = useState({ loading: false, error: "" });
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem("hosx-session") || "null");
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handler = () => setRoute(window.location.pathname || "/");
    window.addEventListener("popstate", handler);
    return () => window.removeEventListener("popstate", handler);
  }, []);

  useEffect(() => {
    hosxApi.health()
      .then((result) => setBackendState({ ok: true, loading: false, message: result.name }))
      .catch((error) => setBackendState({ ok: false, loading: false, message: error.message }));
  }, []);

  useEffect(() => {
    if (session) window.localStorage.setItem("hosx-session", JSON.stringify(session));
    else window.localStorage.removeItem("hosx-session");
  }, [session]);

  function navigate(path) {
    if (path === route) return;
    window.history.pushState({}, "", path);
    startTransition(() => setRoute(path));
  }

  async function runSearch(event) {
    event?.preventDefault();
    if (!searchValue.trim()) {
      setSearchResults(null);
      return;
    }
    setSearchStatus({ loading: true, error: "" });
    try {
      const result = await hosxApi.search(searchValue.trim());
      setSearchResults(result);
      if (!AUTH_ROUTES.includes(route)) navigate("/search");
    } catch (error) {
      setSearchStatus({ loading: false, error: error.message });
      return;
    }
    setSearchStatus({ loading: false, error: "" });
  }

  const authProps = { navigate, setSession, role, setRole, backendState };

  if (route === "/login") return <AuthPage mode="login" {...authProps} />;
  if (route === "/signup") return <AuthPage mode="signup" {...authProps} />;
  if (route === "/forgot-password") return <AuthPage mode="forgot" {...authProps} />;
  if (route === "/otp") return <AuthPage mode="otp" {...authProps} />;
  if (route === "/reset-password") return <AuthPage mode="reset" {...authProps} />;

  return (
    <div className="app-shell">
      <div className="grid-glow" />
      <aside className="sidebar">
        <Brand navigate={navigate} />
        <div className="role-switch">
          <label>Active Role</label>
          <select value={role} onChange={(event) => setRole(event.target.value)}>
            {ROLES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <nav className="sidebar-nav">
          {MODULE_LINKS.map((item) => (
            <button key={item.path} className={route === item.path ? "active" : ""} onClick={() => navigate(item.path)}>
              <span>{item.label.split(" ").map((word) => word[0]).join("").slice(0, 3)}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Healthcare operations dashboard</p>
            <h1>{pageTitle(route)}</h1>
          </div>
          <div className="header-tools">
            <nav className="header-links">
              {HEADER_LINKS.map((item) => (
                <button key={item.path} className={route === item.path ? "active" : ""} onClick={() => navigate(item.path)}>
                  {item.label}
                </button>
              ))}
            </nav>
            <form className="search-bar" onSubmit={runSearch}>
              <input value={searchValue} onChange={(event) => setSearchValue(event.target.value)} placeholder="Search patients, doctors, appointments, records" />
              <button className="primary" disabled={searchStatus.loading}>{searchStatus.loading ? "Searching..." : "Search"}</button>
            </form>
            <div className="status-row">
              <button type="button" onClick={() => navigate("/notifications")}>Notifications</button>
              <button type="button" onClick={() => setNotificationsOpen((value) => !value)}>{notificationsOpen ? "Hide Feed" : "Quick Feed"}</button>
              <ConnectionBadge backendState={backendState} />
            </div>
          </div>
        </header>

        {notificationsOpen && <NotificationDrawer navigate={navigate} />}
        {searchStatus.error && <InlineStatus tone="danger" text={searchStatus.error} />}

        <RouteView
          route={route}
          role={role}
          navigate={navigate}
          session={session}
          setSession={setSession}
          backendState={backendState}
          searchResults={searchResults}
        />
      </main>
    </div>
  );
}

function AuthPage({ mode, navigate, setSession, role, setRole, backendState }) {
  const [status, setStatus] = useState({ loading: false, error: "", success: "" });

  async function handleSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setStatus({ loading: true, error: "", success: "" });
    try {
      if (mode === "login") {
        if (!data.email || !data.password) throw new Error("Email and password are required.");
        const result = await hosxApi.login({ ...data, role });
        setSession(result.user);
        setStatus({ loading: false, error: "", success: result.message });
        navigate("/");
        return;
      }
      if (mode === "signup") {
        if (!data.name || !data.email || !data.password) throw new Error("Name, email, and password are required.");
        const result = await hosxApi.signup({ ...data, role });
        setStatus({ loading: false, error: "", success: result.message });
        navigate("/otp");
        return;
      }
      if (mode === "forgot") {
        if (!data.email) throw new Error("Email is required.");
        const result = await hosxApi.forgotPassword(data);
        setStatus({ loading: false, error: "", success: result.message });
        navigate("/otp");
        return;
      }
      if (mode === "otp") {
        if (!data.otp) throw new Error("OTP is required.");
        const result = await hosxApi.verifyOtp(data);
        setStatus({ loading: false, error: "", success: result.message });
        navigate("/reset-password");
        return;
      }
      if (!data.email || !data.password || !data.confirmPassword) throw new Error("All fields are required.");
      if (data.password !== data.confirmPassword) throw new Error("Passwords do not match.");
      const result = await hosxApi.resetPassword({ email: data.email, password: data.password });
      setStatus({ loading: false, error: "", success: result.message });
      navigate("/login");
    } catch (error) {
      setStatus({ loading: false, error: error.message, success: "" });
    }
  }

  async function handleGoogleLogin() {
    setStatus({ loading: true, error: "", success: "" });
    try {
      const result = await hosxApi.googleLogin({ email: "google.user@hosx.health" });
      setStatus({ loading: false, error: "", success: result.message });
      setSession({ email: "google.user@hosx.health", role });
      navigate("/");
    } catch (error) {
      setStatus({ loading: false, error: error.message, success: "" });
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-hero">
        <div className="brand-stack">
          <div className="brand-mark large">HX</div>
          <div>
            <p className="eyebrow">HOSX Platform Access</p>
            <h1>{authTitle(mode)}</h1>
            <p>Secure sign-in for patients, doctors, hospital admins, and super admins. This local prototype keeps authentication flows separate from the operational dashboard.</p>
          </div>
        </div>
        <div className="auth-stat-grid">
          <MetricCard title="Connected Modules" value="16" tone="cyan" />
          <MetricCard title="Realtime APIs" value="28" tone="blue" />
          <MetricCard title="Backend Status" value={backendState.ok ? "Online" : "Offline"} tone={backendState.ok ? "cyan" : "pink"} />
        </div>
      </div>

      <section className="glass auth-card">
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Role
            <select value={role} onChange={(event) => setRole(event.target.value)}>
              {ROLES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          {(mode === "login" || mode === "signup" || mode === "forgot" || mode === "reset") && (
            <label>
              Email
              <input name="email" defaultValue="patient@hosx.health" placeholder="email@hosx.health" />
            </label>
          )}
          {mode === "signup" && (
            <label>
              Full Name
              <input name="name" defaultValue="Aarav Sharma" placeholder="Full name" />
            </label>
          )}
          {(mode === "login" || mode === "signup") && (
            <label>
              Password
              <input name="password" type="password" defaultValue="HOSX@2026" placeholder="Password" />
            </label>
          )}
          {mode === "otp" && (
            <label>
              OTP
              <input name="otp" defaultValue="240826" placeholder="6 digit OTP" />
            </label>
          )}
          {mode === "reset" && (
            <>
              <label>
                New Password
                <input name="password" type="password" defaultValue="HOSX@2026" placeholder="New password" />
              </label>
              <label>
                Confirm Password
                <input name="confirmPassword" type="password" defaultValue="HOSX@2026" placeholder="Confirm password" />
              </label>
            </>
          )}
          {status.error && <InlineStatus tone="danger" text={status.error} />}
          {status.success && <InlineStatus tone="success" text={status.success} />}
          <button className="primary" disabled={status.loading}>{status.loading ? "Working..." : authTitle(mode)}</button>
          {mode === "login" && <button type="button" onClick={handleGoogleLogin} disabled={status.loading}>Google Login</button>}
          {mode === "login" && <button type="button" className="link-button" onClick={() => navigate("/forgot-password")}>Forgot Password</button>}
        </form>
        <div className="auth-footer-links">
          {mode !== "login" && <button type="button" onClick={() => navigate("/login")}>Go to Login</button>}
          {mode !== "signup" && <button type="button" onClick={() => navigate("/signup")}>Create Account</button>}
          {mode !== "otp" && <button type="button" onClick={() => navigate("/otp")}>OTP Screen</button>}
          {mode !== "reset" && <button type="button" onClick={() => navigate("/reset-password")}>Reset Password</button>}
        </div>
      </section>
    </div>
  );
}

function RouteView({ route, role, navigate, session, setSession, backendState, searchResults }) {
  if (route === "/") return <DashboardPage role={role} navigate={navigate} backendState={backendState} />;
  if (route === "/patients") return <PatientsPage role={role} navigate={navigate} />;
  if (route === "/appointments") return <AppointmentsPage navigate={navigate} />;
  if (route === "/risk-prediction") return <RiskPredictionPage />;
  if (route === "/reports") return <ReportsPage />;
  if (route === "/settings") return <SettingsPage session={session} setSession={setSession} navigate={navigate} role={role} />;
  if (route === "/health-monitor") return <HealthMonitorPage />;
  if (route === "/skin-scanner") return <SkinScannerPage />;
  if (route === "/mental-health") return <MentalHealthPage />;
  if (route === "/emergency-sos") return <EmergencyPage />;
  if (route === "/telemedicine") return <TelemedicinePage />;
  if (route === "/disease-ai") return <DiseaseAIPage />;
  if (route === "/fitness") return <FitnessPage />;
  if (route === "/ocr-analyzer") return <OcrPage />;
  if (route === "/medications") return <MedicationPage />;
  if (route === "/voice-ai") return <VoicePage navigate={navigate} />;
  if (route === "/hospital-management") return <HospitalPage />;
  if (route === "/health-records") return <RecordsPage />;
  if (route === "/family-hub") return <FamilyHubPage />;
  if (route === "/admin-panel") return <AdminPage role={role} />;
  if (route === "/notifications") return <NotificationsPage />;
  if (route === "/search") return <SearchPage searchResults={searchResults} navigate={navigate} />;
  return <NotFoundPage navigate={navigate} />;
}

function DashboardPage({ role, navigate, backendState }) {
  const [dashboard, setDashboard] = useState(emptyDashboard);
  const [analytics, setAnalytics] = useState(null);
  const [status, setStatus] = useState({ loading: true, error: "" });

  useEffect(() => {
    let active = true;
    Promise.all([hosxApi.dashboard(), hosxApi.analytics()])
      .then(([dashboardResult, analyticsResult]) => {
        if (!active) return;
        setDashboard({ ...emptyDashboard, ...dashboardResult });
        setAnalytics(analyticsResult);
        setStatus({ loading: false, error: "" });
      })
      .catch((error) => active && setStatus({ loading: false, error: error.message }));
    return () => { active = false; };
  }, []);

  return (
    <>
      {status.error && <InlineStatus tone="warning" text={`Dashboard API unavailable: ${status.error}`} />}
      <section className="hero-banner glass">
        <div>
          <p className="eyebrow">Command Center</p>
          <h2>Unified hospital operations, patient care, and AI monitoring for the {role} workspace.</h2>
          <p>The landing page is now a professional healthcare dashboard with live data wiring, recent operational activity, and direct access to every working module.</p>
          <div className="hero-actions">
            <button type="button" className="primary" onClick={() => navigate("/patients")}>Manage Patients</button>
            <button type="button" onClick={() => navigate("/appointments")}>Review Appointments</button>
            <button type="button" onClick={() => navigate("/reports")}>Open Reports</button>
          </div>
        </div>
        <div className="score-orb">
          <span>{dashboard.metrics.healthScore || 0}</span>
          <small>HOSX Score</small>
        </div>
      </section>

      <section className="metric-grid">
        <MetricCard title="Health Score" value={dashboard.metrics.healthScore} suffix="/100" tone="cyan" />
        <MetricCard title="Risk Level" value={dashboard.metrics.riskLevel} tone="purple" />
        <MetricCard title="Days Monitored" value={dashboard.metrics.daysMonitored} tone="blue" />
        <MetricCard title="AI Analyses Completed" value={dashboard.metrics.aiAnalyses} tone="pink" />
      </section>

      <section className="metric-grid compact">
        <MetricCard title="Patients" value={dashboard.metrics.patients} tone="cyan" />
        <MetricCard title="Doctors" value={dashboard.metrics.doctors} tone="blue" />
        <MetricCard title="Appointments" value={dashboard.metrics.appointments} tone="purple" />
        <MetricCard title="Unread Notifications" value={dashboard.metrics.notifications} tone="pink" />
      </section>

      <section className="quick-grid">
        {QUICK_ACTIONS.map((item) => (
          <button key={item.path} className="module-card glass" onClick={() => navigate(item.path)}>
            <span>{item.code}</span>
            <strong>{item.title}</strong>
            <p>{item.description}</p>
          </button>
        ))}
      </section>

      <section className="three-col">
        <GlassCard title="Patient Summary Cards">
          <div className="summary-grid">
            {dashboard.patients.map((patient) => (
              <button key={patient.id} className="summary-card" onClick={() => navigate("/patients")}>
                <strong>{patient.name || patient.id}</strong>
                <span>Age: {patient.age || "N/A"}</span>
                <span>Blood Group: {patient.blood_group || "N/A"}</span>
                <span>History Items: {(patient.medical_history || []).length}</span>
              </button>
            ))}
            {!dashboard.patients.length && <p className="empty-copy">No patient summaries are available yet.</p>}
          </div>
        </GlassCard>

        <ChartCard title="AI Risk Prediction Overview">
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={(dashboard.risks || []).flatMap((item) => item.predictions || []).slice(0, 4)}>
              <PolarGrid stroke="#23415a" />
              <PolarAngleAxis dataKey="name" stroke="#cbe9ff" />
              <Radar dataKey="risk" fill="#1fd3ff" fillOpacity={0.38} stroke="#1fd3ff" />
              <Tooltip contentStyle={tooltipStyle} />
            </RadarChart>
          </ResponsiveContainer>
          {!dashboard.risks.length && <p className="empty-copy">Run a risk prediction to populate the overview.</p>}
        </ChartCard>

        <ChartCard title="Revenue and Throughput">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={dashboard.revenue}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1fd3ff" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#1fd3ff" stopOpacity="0.06" />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#23415a" />
              <XAxis dataKey="month" stroke="#cbe9ff" />
              <YAxis stroke="#cbe9ff" />
              <Tooltip contentStyle={tooltipStyle} />
              <Area dataKey="value" stroke="#1fd3ff" fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      <section className="two-col">
        <GlassCard title="Recent Appointments">
          <DataTable
            columns={["Doctor", "Specialty", "Time", "Status"]}
            rows={dashboard.appointments.map((item) => [item.doctor || item.specialty || "Unassigned", item.specialty || "General", item.time || item.created_at || "-", item.status || "booked"])}
            emptyMessage="No appointments booked yet."
          />
        </GlassCard>
        <GlassCard title="Alerts and Notifications">
          <div className="stack-list">
            {[...(dashboard.alerts || []), ...(dashboard.notifications || [])].slice(0, 8).map((item) => (
              <div className="feed-row" key={item.id}>
                <strong>{item.title || item.type || "Alert"}</strong>
                <span>{item.message || item.description || item.channel || "Notification event"}</span>
              </div>
            ))}
            {!dashboard.alerts.length && !dashboard.notifications.length && <p className="empty-copy">No alerts or notifications are currently queued.</p>}
          </div>
        </GlassCard>
      </section>

      {analytics && (
        <section className="metric-grid compact">
          <MetricCard title="Wellness Score" value={analytics.wellnessScore} tone="cyan" />
          <MetricCard title="Risk Score" value={analytics.riskScore} tone="pink" />
          <MetricCard title="Backend Status" value={backendState.ok ? "Online" : "Offline"} tone={backendState.ok ? "blue" : "pink"} />
          <MetricCard title="Role Context" value={role} tone="purple" />
        </section>
      )}

      {status.loading && <InlineStatus tone="info" text="Loading dashboard widgets..." />}
    </>
  );
}

function PatientsPage({ role, navigate }) {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [doctorDraft, setDoctorDraft] = useState({ name: "", specialty: "", experience: 0, rating: 5 });
  const [form, setForm] = useState({ name: "", age: "", gender: "", blood_group: "", height: "", weight: "", allergies: "", medical_history: "" });
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  async function load() {
    setStatus((current) => ({ ...current, loading: true, error: "" }));
    try {
      const [patientResult, doctorResult] = await Promise.all([hosxApi.patients(), hosxApi.doctors()]);
      setPatients(patientResult.patients || []);
      setDoctors(doctorResult.doctors || []);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus((current) => ({ ...current, loading: false, error: error.message }));
    }
  }

  useEffect(() => { load(); }, []);

  async function submitPatient(event) {
    event.preventDefault();
    if (!form.name || !form.age) {
      setStatus((current) => ({ ...current, error: "Patient name and age are required." }));
      return;
    }
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      await hosxApi.createPatient({
        name: form.name,
        age: Number(form.age),
        gender: form.gender,
        blood_group: form.blood_group,
        height: Number(form.height || 0),
        weight: Number(form.weight || 0),
        allergies: splitList(form.allergies),
        medical_history: splitList(form.medical_history)
      });
      setForm({ name: "", age: "", gender: "", blood_group: "", height: "", weight: "", allergies: "", medical_history: "" });
      setStatus((current) => ({ ...current, saving: false, success: "Patient created successfully." }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function submitDoctor(event) {
    event.preventDefault();
    if (!doctorDraft.name || !doctorDraft.specialty) {
      setStatus((current) => ({ ...current, error: "Doctor name and specialty are required." }));
      return;
    }
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      await hosxApi.createDoctor({ ...doctorDraft, experience: Number(doctorDraft.experience), rating: Number(doctorDraft.rating) });
      setDoctorDraft({ name: "", specialty: "", experience: 0, rating: 5 });
      setStatus((current) => ({ ...current, saving: false, success: "Doctor created successfully." }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function removePatient(id) {
    setStatus((current) => ({ ...current, error: "", success: "", saving: true }));
    try {
      await hosxApi.deletePatient(id);
      setStatus((current) => ({ ...current, saving: false, success: "Patient removed." }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function removeDoctor(id) {
    setStatus((current) => ({ ...current, error: "", success: "", saving: true }));
    try {
      await hosxApi.deleteDoctor(id);
      setStatus((current) => ({ ...current, saving: false, success: "Doctor removed." }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      <section className="hero-banner slim glass">
        <div>
          <p className="eyebrow">Patient and clinician management</p>
          <h2>Profile records, assigned clinicians, and care context for the {role} workspace.</h2>
          <div className="hero-actions">
            <button type="button" className="primary" onClick={() => navigate("/health-records")}>Open Records</button>
            <button type="button" onClick={() => navigate("/appointments")}>Go to Scheduling</button>
          </div>
        </div>
      </section>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="Add Patient">
          <form className="form-grid" onSubmit={submitPatient}>
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Patient name" />
            <input value={form.age} onChange={(event) => setForm({ ...form, age: event.target.value })} placeholder="Age" type="number" />
            <input value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })} placeholder="Gender" />
            <input value={form.blood_group} onChange={(event) => setForm({ ...form, blood_group: event.target.value })} placeholder="Blood group" />
            <input value={form.height} onChange={(event) => setForm({ ...form, height: event.target.value })} placeholder="Height (cm)" type="number" />
            <input value={form.weight} onChange={(event) => setForm({ ...form, weight: event.target.value })} placeholder="Weight (kg)" type="number" />
            <input value={form.allergies} onChange={(event) => setForm({ ...form, allergies: event.target.value })} placeholder="Allergies, comma separated" />
            <input value={form.medical_history} onChange={(event) => setForm({ ...form, medical_history: event.target.value })} placeholder="Medical history, comma separated" />
            <button className="primary" disabled={status.saving}>{status.saving ? "Saving..." : "Create Patient"}</button>
          </form>
        </GlassCard>
        <GlassCard title="Add Doctor">
          <form className="form-grid" onSubmit={submitDoctor}>
            <input value={doctorDraft.name} onChange={(event) => setDoctorDraft({ ...doctorDraft, name: event.target.value })} placeholder="Doctor name" />
            <input value={doctorDraft.specialty} onChange={(event) => setDoctorDraft({ ...doctorDraft, specialty: event.target.value })} placeholder="Specialty" />
            <input value={doctorDraft.experience} onChange={(event) => setDoctorDraft({ ...doctorDraft, experience: event.target.value })} placeholder="Experience (years)" type="number" />
            <input value={doctorDraft.rating} onChange={(event) => setDoctorDraft({ ...doctorDraft, rating: event.target.value })} placeholder="Rating" type="number" step="0.1" />
            <button className="primary" disabled={status.saving}>{status.saving ? "Saving..." : "Create Doctor"}</button>
          </form>
        </GlassCard>
      </section>
      <section className="two-col">
        <GlassCard title={`Patient Directory (${patients.length})`}>
          {status.loading ? <InlineStatus tone="info" text="Loading patients..." /> : null}
          <div className="stack-list">
            {patients.map((patient) => (
              <div className="entity-row" key={patient.id}>
                <div>
                  <strong>{patient.name || patient.id}</strong>
                  <span>Age {patient.age || "N/A"} | {patient.gender || "N/A"} | {patient.blood_group || "N/A"}</span>
                </div>
                <button type="button" onClick={() => removePatient(patient.id)}>Delete</button>
              </div>
            ))}
          </div>
        </GlassCard>
        <GlassCard title={`Doctor Directory (${doctors.length})`}>
          <div className="stack-list">
            {doctors.map((doctor) => (
              <div className="entity-row" key={doctor.id}>
                <div>
                  <strong>{doctor.name || doctor.id}</strong>
                  <span>{doctor.specialty || "General"} | {doctor.experience || 0} years | {doctor.rating || 5} rating</span>
                </div>
                <button type="button" onClick={() => removeDoctor(doctor.id)}>Delete</button>
              </div>
            ))}
          </div>
        </GlassCard>
      </section>
    </>
  );
}

function AppointmentsPage({ navigate }) {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [draft, setDraft] = useState({ doctor: "", specialty: "", time: "", type: "video" });
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  async function load() {
    setStatus((current) => ({ ...current, loading: true, error: "" }));
    try {
      const [appointmentResult, doctorResult] = await Promise.all([hosxApi.appointments(), hosxApi.doctors()]);
      setAppointments(appointmentResult.appointments || []);
      setDoctors(doctorResult.doctors || []);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus((current) => ({ ...current, loading: false, error: error.message }));
    }
  }

  useEffect(() => { load(); }, []);

  async function submit(event) {
    event.preventDefault();
    if (!draft.doctor || !draft.time) {
      setStatus((current) => ({ ...current, error: "Doctor and appointment time are required." }));
      return;
    }
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const result = await hosxApi.createAppointment({ ...draft, status: "booked" });
      setDraft({ doctor: "", specialty: "", time: "", type: "video" });
      setStatus((current) => ({ ...current, saving: false, success: result.message || "Appointment booked." }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function remove(id) {
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      await hosxApi.deleteAppointment(id);
      setStatus((current) => ({ ...current, saving: false, success: "Appointment cancelled." }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="Schedule Appointment">
          <form className="form-grid" onSubmit={submit}>
            <select value={draft.doctor} onChange={(event) => {
              const nextDoctor = doctors.find((item) => (item.name || item.id) === event.target.value);
              setDraft({ ...draft, doctor: event.target.value, specialty: nextDoctor?.specialty || draft.specialty });
            }}>
              <option value="">Select doctor</option>
              {doctors.map((doctor) => <option key={doctor.id} value={doctor.name || doctor.id}>{doctor.name || doctor.id}</option>)}
            </select>
            <input value={draft.specialty} onChange={(event) => setDraft({ ...draft, specialty: event.target.value })} placeholder="Specialty" />
            <input value={draft.time} onChange={(event) => setDraft({ ...draft, time: event.target.value })} placeholder="Appointment time" />
            <select value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value })}>
              <option value="video">Video Consultation</option>
              <option value="voice">Voice Consultation</option>
              <option value="follow-up">Follow-up</option>
            </select>
            <button className="primary" disabled={status.saving}>{status.saving ? "Booking..." : "Book Appointment"}</button>
          </form>
        </GlassCard>
        <GlassCard title="Telemedicine Shortcuts">
          <div className="list-grid">
            <button type="button" onClick={() => navigate("/telemedicine")}>Open Telemedicine</button>
            <button type="button" onClick={() => navigate("/patients")}>View Patient Directory</button>
            <button type="button" onClick={() => navigate("/reports")}>Appointment Reports</button>
            <button type="button" onClick={() => navigate("/voice-ai")}>Voice Assistant</button>
          </div>
        </GlassCard>
      </section>
      <GlassCard title={`Recent Appointments (${appointments.length})`}>
        {status.loading ? <InlineStatus tone="info" text="Loading appointments..." /> : null}
        <DataTable
          columns={["Doctor", "Specialty", "Time", "Type", "Status", "Action"]}
          rows={appointments.map((item) => [
            item.doctor || "Unassigned",
            item.specialty || "General",
            item.time || item.created_at || "-",
            item.type || "video",
            item.status || "booked",
            <button key={item.id} onClick={() => remove(item.id)}>Delete</button>
          ])}
          emptyMessage="No appointments have been booked."
        />
      </GlassCard>
    </>
  );
}

function RiskPredictionPage() {
  const [form, setForm] = useState({ age: "42", bmi: "27", bloodPressure: "130", heartRate: "82", glucose: "110", lifestyle: "active", smoking: "no", alcohol: "low" });
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  async function loadHistory() {
    try {
      const response = await hosxApi.riskHistory();
      setHistory(response.risk_predictions || []);
    } catch (error) {
      setStatus((current) => ({ ...current, error: error.message }));
    } finally {
      setStatus((current) => ({ ...current, loading: false }));
    }
  }

  useEffect(() => { loadHistory(); }, []);

  async function submit(event) {
    event.preventDefault();
    const numericFields = ["age", "bmi", "bloodPressure", "heartRate", "glucose"];
    for (const field of numericFields) {
      if (!form[field] || Number.isNaN(Number(form[field]))) {
        setStatus((current) => ({ ...current, error: `Valid ${field} is required.` }));
        return;
      }
    }
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.predictRisk(form);
      setResult(response);
      setStatus((current) => ({ ...current, saving: false, success: "Risk prediction completed." }));
      await loadHistory();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="AI Risk Prediction">
          <form className="form-grid" onSubmit={submit}>
            {Object.keys(form).map((field) => (
              <input key={field} value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} placeholder={field} />
            ))}
            <button className="primary" disabled={status.saving}>{status.saving ? "Predicting..." : "Run Prediction"}</button>
          </form>
        </GlassCard>
        <ChartCard title="Prediction Overview">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={result?.predictions || []}>
              <CartesianGrid stroke="#23415a" />
              <XAxis dataKey="name" stroke="#cbe9ff" />
              <YAxis stroke="#cbe9ff" />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="risk" fill="#1fd3ff" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="detail-stack">
            <p><strong>Severity:</strong> {result?.severity || "-"}</p>
            <p><strong>Recommendation:</strong> {result?.recommendation || "Run a prediction to view recommendations."}</p>
          </div>
        </ChartCard>
      </section>
      <GlassCard title="Prediction History">
        {status.loading ? <InlineStatus tone="info" text="Loading prediction history..." /> : null}
        <DataTable
          columns={["Created", "Severity", "Recommendations"]}
          rows={history.map((item) => [formatDate(item.created_at), item.severity, item.recommendation])}
          emptyMessage="No predictions have been recorded yet."
        />
      </GlassCard>
    </>
  );
}

function ReportsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [reportInfo, setReportInfo] = useState([]);
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  useEffect(() => {
    Promise.all([hosxApi.analytics(), hosxApi.adminReports()])
      .then(([analyticsResult, reportResult]) => {
        setAnalytics(analyticsResult);
        setReportInfo(reportResult.reports || []);
        setStatus({ loading: false, saving: false, error: "", success: "" });
      })
      .catch((error) => setStatus({ loading: false, saving: false, error: error.message, success: "" }));
  }, []);

  async function generate(type, format) {
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.generateReport({ type, format });
      setStatus((current) => ({ ...current, saving: false, success: `${response.message}: ${response.report.url}` }));
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="three-col">
        <MetricCard title="Health Score" value={analytics?.healthScore || 0} tone="cyan" />
        <MetricCard title="Wellness Score" value={analytics?.wellnessScore || 0} tone="blue" />
        <MetricCard title="Risk Score" value={analytics?.riskScore || 0} tone="pink" />
      </section>
      <section className="two-col">
        <GlassCard title="Generate Reports">
          <div className="list-grid">
            <button type="button" className="primary" disabled={status.saving} onClick={() => generate("health", "pdf")}>Health PDF</button>
            <button type="button" disabled={status.saving} onClick={() => generate("hospital", "xlsx")}>Hospital Excel</button>
            <button type="button" disabled={status.saving} onClick={() => generate("appointments", "csv")}>Appointments CSV</button>
            <button type="button" disabled={status.saving} onClick={() => generate("patients", "pdf")}>Patients PDF</button>
          </div>
          <div className="stack-list">
            {reportInfo.map((report) => <div className="feed-row" key={report}><strong>{report}</strong><span>Available through the reports engine and admin export surface.</span></div>)}
          </div>
        </GlassCard>
        <ChartCard title="Predictive Insights">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={(analytics?.diseaseTrends || []).map((item, index) => ({ name: item, value: index + 1 }))} dataKey="value" nameKey="name" outerRadius={88}>
                {(analytics?.diseaseTrends || []).map((item, index) => <Cell key={item} fill={["#1fd3ff", "#5de0b5", "#f3b640", "#fc6f8f"][index % 4]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>
      {status.loading && <InlineStatus tone="info" text="Loading reports and analytics..." />}
    </>
  );
}

function SettingsPage({ session, setSession, navigate, role }) {
  const [profile, setProfile] = useState({ name: "", email: "", role, patient: { gender: "", blood_group: "" } });
  const [security, setSecurity] = useState({ twoFactor: false, sessionTimeout: "30" });
  const [passwords, setPasswords] = useState({ newPassword: "HOSX@2026", confirmPassword: "HOSX@2026" });
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  useEffect(() => {
    hosxApi.profile()
      .then((result) => {
        setProfile({
          name: result.profile?.name || "",
          email: result.profile?.email || "",
          role: result.profile?.role || role,
          patient: result.patient || { gender: "", blood_group: "" }
        });
        setStatus({ loading: false, saving: false, error: "", success: "" });
      })
      .catch((error) => setStatus({ loading: false, saving: false, error: error.message, success: "" }));
  }, [role]);

  async function saveProfile(event) {
    event.preventDefault();
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const result = await hosxApi.updateProfile(profile);
      setSession(result.profile);
      setStatus((current) => ({ ...current, saving: false, success: result.message }));
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function saveSecurity(event) {
    event.preventDefault();
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const result = await hosxApi.updateSecurity(security);
      setStatus((current) => ({ ...current, saving: false, success: result.message }));
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    if (!passwords.newPassword || passwords.newPassword !== passwords.confirmPassword) {
      setStatus((current) => ({ ...current, error: "Passwords must be present and match." }));
      return;
    }
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const result = await hosxApi.changePassword({ newPassword: passwords.newPassword });
      setStatus((current) => ({ ...current, saving: false, success: result.message }));
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function logout() {
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      await hosxApi.logout({ user_id: session?.id || "demo" });
      setSession(null);
      setStatus((current) => ({ ...current, saving: false, success: "Logged out successfully." }));
      navigate("/login");
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="three-col">
        <GlassCard title="Profile Settings">
          <form className="form-grid" onSubmit={saveProfile}>
            <input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} placeholder="Full name" />
            <input value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} placeholder="Email" />
            <input value={profile.patient.gender || ""} onChange={(event) => setProfile({ ...profile, patient: { ...profile.patient, gender: event.target.value } })} placeholder="Gender" />
            <input value={profile.patient.blood_group || ""} onChange={(event) => setProfile({ ...profile, patient: { ...profile.patient, blood_group: event.target.value } })} placeholder="Blood group" />
            <button className="primary" disabled={status.saving}>{status.saving ? "Saving..." : "Save Profile"}</button>
          </form>
        </GlassCard>
        <GlassCard title="Security Settings">
          <form className="form-grid" onSubmit={saveSecurity}>
            <label className="toggle-row">
              <input type="checkbox" checked={security.twoFactor} onChange={(event) => setSecurity({ ...security, twoFactor: event.target.checked })} />
              Enable prototype two-factor flag
            </label>
            <select value={security.sessionTimeout} onChange={(event) => setSecurity({ ...security, sessionTimeout: event.target.value })}>
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">60 minutes</option>
            </select>
            <button className="primary" disabled={status.saving}>{status.saving ? "Saving..." : "Save Security"}</button>
          </form>
        </GlassCard>
        <GlassCard title="Change Password">
          <form className="form-grid" onSubmit={changePassword}>
            <input type="password" value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} placeholder="New password" />
            <input type="password" value={passwords.confirmPassword} onChange={(event) => setPasswords({ ...passwords, confirmPassword: event.target.value })} placeholder="Confirm password" />
            <button className="primary" disabled={status.saving}>{status.saving ? "Updating..." : "Change Password"}</button>
            <button type="button" onClick={logout} disabled={status.saving}>Logout</button>
          </form>
        </GlassCard>
      </section>
      {status.loading && <InlineStatus tone="info" text="Loading account settings..." />}
    </>
  );
}

function HealthMonitorPage() {
  const [history, setHistory] = useState([]);
  const [devices, setDevices] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [form, setForm] = useState({ heartRate: "84", spo2: "98", glucose: "114", stress: "34", bp: "124", temperature: "98.4" });
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  async function load() {
    setStatus((current) => ({ ...current, loading: true, error: "" }));
    try {
      const [historyResult, deviceResult] = await Promise.all([hosxApi.vitalsHistory(), hosxApi.devices()]);
      setHistory(historyResult.vitals || []);
      setDevices(deviceResult.devices || []);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus((current) => ({ ...current, loading: false, error: error.message }));
    }
  }

  useEffect(() => { load(); }, []);

  async function save(event) {
    event.preventDefault();
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const result = await hosxApi.saveVitals(form);
      setAlerts(result.alerts || []);
      setStatus((current) => ({ ...current, saving: false, success: result.message }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  const chartData = history.slice(-8).map((item, index) => ({
    label: index + 1,
    heartRate: Number(item.heartRate || item.heart_rate || form.heartRate),
    spo2: Number(item.spo2 || form.spo2),
    glucose: Number(item.glucose || form.glucose)
  }));

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="Save Live Vitals">
          <form className="form-grid" onSubmit={save}>
            <input value={form.heartRate} onChange={(event) => setForm({ ...form, heartRate: event.target.value })} placeholder="Heart rate" />
            <input value={form.spo2} onChange={(event) => setForm({ ...form, spo2: event.target.value })} placeholder="SpO2" />
            <input value={form.glucose} onChange={(event) => setForm({ ...form, glucose: event.target.value })} placeholder="Glucose" />
            <input value={form.stress} onChange={(event) => setForm({ ...form, stress: event.target.value })} placeholder="Stress score" />
            <input value={form.bp} onChange={(event) => setForm({ ...form, bp: event.target.value })} placeholder="Systolic BP" />
            <input value={form.temperature} onChange={(event) => setForm({ ...form, temperature: event.target.value })} placeholder="Temperature" />
            <button className="primary" disabled={status.saving}>{status.saving ? "Saving..." : "Store Health Data"}</button>
          </form>
          <div className="stack-list">
            {alerts.map((alert) => <div className="feed-row" key={alert.id}><strong>{alert.type}</strong><span>{alert.message}</span></div>)}
          </div>
        </GlassCard>
        <ChartCard title="Vitals History">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData}>
              <CartesianGrid stroke="#23415a" />
              <XAxis dataKey="label" stroke="#cbe9ff" />
              <YAxis stroke="#cbe9ff" />
              <Tooltip contentStyle={tooltipStyle} />
              <Line dataKey="heartRate" stroke="#1fd3ff" />
              <Line dataKey="spo2" stroke="#ff7a59" />
              <Line dataKey="glucose" stroke="#5de0b5" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>
      <section className="two-col">
        <GlassCard title="Connected Devices">
          <div className="stack-list">
            {devices.map((device) => <div className="entity-row" key={device.id}><div><strong>{device.name}</strong><span>Status: {device.status}</span></div></div>)}
          </div>
        </GlassCard>
        <GlassCard title="Saved Vitals">
          <DataTable
            columns={["Time", "HR", "SpO2", "Glucose", "Stress"]}
            rows={history.slice(-8).reverse().map((item) => [
              formatDate(item.created_at),
              item.heartRate || item.heart_rate,
              item.spo2,
              item.glucose,
              item.stress || item.stressScore
            ])}
            emptyMessage="No vitals saved yet."
          />
        </GlassCard>
      </section>
      {status.loading && <InlineStatus tone="info" text="Loading health monitor data..." />}
    </>
  );
}

function SkinScannerPage() {
  const [selectedFile, setSelectedFile] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  async function loadHistory() {
    try {
      const response = await hosxApi.skinScanHistory();
      setHistory(response.skin_scans || []);
    } catch (error) {
      setStatus((current) => ({ ...current, error: error.message }));
    } finally {
      setStatus((current) => ({ ...current, loading: false }));
    }
  }

  useEffect(() => { loadHistory(); }, []);

  async function submit(event) {
    event.preventDefault();
    if (!selectedFile) {
      setStatus((current) => ({ ...current, error: "Please select an image file before analysis." }));
      return;
    }
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.skinScan({ fileName: selectedFile });
      setResult(response.scan);
      setStatus((current) => ({ ...current, saving: false, success: "Skin scan completed." }));
      await loadHistory();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="AI Skin Scanner">
          <form className="form-grid" onSubmit={submit}>
            <input type="file" accept=".png,.jpg,.jpeg" onChange={(event) => setSelectedFile(event.target.files?.[0]?.name || "")} />
            <input value={selectedFile} readOnly placeholder="Selected filename" />
            <button className="primary" disabled={status.saving}>{status.saving ? "Analyzing..." : "Analyze Image"}</button>
          </form>
        </GlassCard>
        <GlassCard title="Analysis Result">
          {result ? (
            <div className="detail-stack">
              <p><strong>Disease:</strong> {result.disease_name}</p>
              <p><strong>Confidence:</strong> {result.confidence_score}</p>
              <p><strong>Severity:</strong> {result.severity}</p>
              <p><strong>Recommendation:</strong> {result.recommendation}</p>
            </div>
          ) : <p className="empty-copy">Select an image and start analysis to populate this card.</p>}
        </GlassCard>
      </section>
      <GlassCard title="Scan History">
        {status.loading ? <InlineStatus tone="info" text="Loading scan history..." /> : null}
        <DataTable
          columns={["Created", "Disease", "Confidence", "Severity"]}
          rows={history.map((item) => [formatDate(item.created_at), item.disease_name, item.confidence_score, item.severity])}
          emptyMessage="No scans have been stored."
        />
      </GlassCard>
    </>
  );
}

function MentalHealthPage() {
  const [mood, setMood] = useState("Good");
  const [message, setMessage] = useState("");
  const [conversation, setConversation] = useState([]);
  const [report, setReport] = useState(null);
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  async function load() {
    try {
      const [historyResult, reportResult] = await Promise.all([hosxApi.mentalHistory(), hosxApi.mentalReport()]);
      setConversation((historyResult.mental_health_logs || []).map((item) => ({
        id: item.id,
        mood: item.mood,
        message: item.message,
        wellness: item.wellness_score,
        risk: item.risk
      })));
      setReport(reportResult);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus((current) => ({ ...current, loading: false, error: error.message }));
    }
  }

  useEffect(() => { load(); }, []);

  async function submit(event) {
    event.preventDefault();
    if (!message.trim()) {
      setStatus((current) => ({ ...current, error: "Please enter a message before sending." }));
      return;
    }
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.mentalChat({ mood, message: message.trim() });
      setConversation((items) => [...items, { id: `local_${Date.now()}`, mood, message: message.trim(), reply: response.reply, wellness: response.wellnessScore, risk: response.emergencyEscalation ? "escalate" : "monitor" }]);
      setMessage("");
      setStatus((current) => ({ ...current, saving: false, success: "Mental health session saved." }));
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="Wellness Assistant">
          <div className="mood-row">
            {["Great", "Good", "Okay", "Low", "Bad"].map((item) => (
              <button type="button" key={item} className={mood === item ? "primary" : ""} onClick={() => setMood(item)}>{item}</button>
            ))}
          </div>
          <form className="form-grid" onSubmit={submit}>
            <textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Describe how you are feeling today." rows={5} />
            <button className="primary" disabled={status.saving}>{status.saving ? "Sending..." : "Send to Wellness AI"}</button>
          </form>
        </GlassCard>
        <GlassCard title="Session Summary">
          <div className="detail-stack">
            <p><strong>Wellness Score:</strong> {report?.wellnessScore || "-"}</p>
            <p><strong>Anxiety Score:</strong> {report?.anxietyScore || "-"}</p>
            <p><strong>Depression Score:</strong> {report?.depressionScore || "-"}</p>
            <p><strong>Stress Score:</strong> {report?.stressScore || "-"}</p>
            <p className="muted">Prototype wellness assistant only. Not a clinical diagnosis system.</p>
          </div>
        </GlassCard>
      </section>
      <GlassCard title="Conversation and History">
        {status.loading ? <InlineStatus tone="info" text="Loading mental health history..." /> : null}
        <div className="stack-list">
          {conversation.map((item) => (
            <div key={item.id} className="feed-row">
              <strong>{item.mood} | Wellness {item.wellness}</strong>
              <span>{item.message}{item.reply ? ` | AI: ${item.reply}` : ""} | Risk: {item.risk}</span>
            </div>
          ))}
        </div>
      </GlassCard>
    </>
  );
}

function EmergencyPage() {
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "", latest: null });

  async function load() {
    try {
      const result = await hosxApi.sosHistory();
      setHistory(result.emergency_history || []);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus((current) => ({ ...current, loading: false, error: error.message }));
    }
  }

  useEffect(() => { load(); }, []);

  async function trigger() {
    const confirmed = window.confirm("This prototype will create a local emergency event and notifications. Continue?");
    if (!confirmed) return;
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const result = await hosxApi.triggerSos({ lat: 13.0827, lng: 80.2707, severity: "critical" });
      setStatus((current) => ({ ...current, saving: false, success: result.message, latest: result.alert }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="emergency glass">
        <button className="sos" disabled={status.saving} onClick={trigger}>{status.saving ? "..." : "SOS"}</button>
        <div>
          <h2>Emergency Center</h2>
          <p>This local prototype records emergency events, family notifications, and hospital alerts. It does not dispatch real emergency services.</p>
          <div className="detail-stack">
            <p><strong>Latest Severity:</strong> {status.latest?.severity || "-"}</p>
            <p><strong>Latest Status:</strong> {status.latest?.status || "-"}</p>
            <p><strong>Latest Actions:</strong> {(status.latest?.actions || []).join(", ") || "-"}</p>
          </div>
        </div>
      </section>
      <GlassCard title="Emergency History">
        {status.loading ? <InlineStatus tone="info" text="Loading emergency history..." /> : null}
        <DataTable
          columns={["Created", "Severity", "Status", "Actions"]}
          rows={history.map((item) => [formatDate(item.created_at), item.severity, item.status, (item.actions || []).join(", ")])}
          emptyMessage="No emergency events have been recorded."
        />
      </GlassCard>
    </>
  );
}

function TelemedicinePage() {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  async function load() {
    try {
      const [doctorResult, appointmentResult] = await Promise.all([hosxApi.doctors(), hosxApi.appointments()]);
      setDoctors(doctorResult.doctors || []);
      setAppointments(appointmentResult.appointments || []);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus((current) => ({ ...current, loading: false, error: error.message }));
    }
  }

  useEffect(() => { load(); }, []);

  async function book(doctor, type) {
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const result = await hosxApi.createAppointment({ doctor: doctor.name || doctor.id, specialty: doctor.specialty || "General", time: "Today 5:30 PM", type });
      setStatus((current) => ({ ...current, saving: false, success: `${result.message} via ${type}.` }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="cards-row">
        {doctors.map((doctor) => (
          <div className="doctor-card glass" key={doctor.id}>
            <h3>{doctor.name || doctor.id}</h3>
            <p>{doctor.specialty || "General"} | {doctor.experience || 0} years</p>
            <strong>{doctor.rating || 5} rating</strong>
            <button className="primary" disabled={status.saving} onClick={() => book(doctor, "video")}>Book Video Consultation</button>
            <button disabled={status.saving} onClick={() => book(doctor, "voice")}>Book Voice Consultation</button>
            <button disabled={status.saving} onClick={() => book(doctor, "follow-up")}>Create Follow-up</button>
          </div>
        ))}
      </section>
      <GlassCard title="Booked Telemedicine Sessions">
        {status.loading ? <InlineStatus tone="info" text="Loading telemedicine data..." /> : null}
        <DataTable
          columns={["Doctor", "Specialty", "Time", "Type"]}
          rows={appointments.map((item) => [item.doctor || "-", item.specialty || "-", item.time || "-", item.type || "-"])}
          emptyMessage="No telemedicine sessions booked."
        />
      </GlassCard>
    </>
  );
}

function DiseaseAIPage() {
  const [selectedFile, setSelectedFile] = useState("");
  const [module, setModule] = useState("General Symptoms Checker");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  useEffect(() => {
    hosxApi.diseaseHistory()
      .then((response) => {
        setHistory(response.disease_reports || []);
        setStatus((current) => ({ ...current, loading: false }));
      })
      .catch((error) => setStatus((current) => ({ ...current, loading: false, error: error.message })));
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (!selectedFile) {
      setStatus((current) => ({ ...current, error: "Choose a scan image before running disease AI." }));
      return;
    }
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.diseaseScan({ module, fileName: selectedFile });
      setResult(response.report);
      setHistory((items) => [response.report, ...items]);
      setStatus((current) => ({ ...current, saving: false, success: "Disease AI analysis completed." }));
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="Disease AI Detection">
          <form className="form-grid" onSubmit={submit}>
            <select value={module} onChange={(event) => setModule(event.target.value)}>
              <option>Skin Disease</option>
              <option>Eye Disease</option>
              <option>Pneumonia Detection</option>
              <option>Brain Tumor Detection</option>
              <option>Lung Disease Detection</option>
              <option>General Symptoms Checker</option>
            </select>
            <input type="file" accept=".png,.jpg,.jpeg" onChange={(event) => setSelectedFile(event.target.files?.[0]?.name || "")} />
            <input value={selectedFile} readOnly placeholder="Selected scan file" />
            <button className="primary" disabled={status.saving}>{status.saving ? "Analyzing..." : "Run Disease AI"}</button>
          </form>
        </GlassCard>
        <GlassCard title="Prototype AI Output">
          {result ? (
            <div className="detail-stack">
              <p><strong>Module:</strong> {result.module}</p>
              <p><strong>Prediction:</strong> {result.prediction}</p>
              <p><strong>Confidence:</strong> {result.confidence}</p>
              <p><strong>Explanation:</strong> {result.explanation}</p>
              <p><strong>Recommendation:</strong> {result.recommendation}</p>
              <p className="muted">Prototype AI output only. Not a confirmed diagnosis.</p>
            </div>
          ) : <p className="empty-copy">No disease AI output yet.</p>}
        </GlassCard>
      </section>
      <GlassCard title="Disease AI History">
        {status.loading ? <InlineStatus tone="info" text="Loading disease AI history..." /> : null}
        <DataTable
          columns={["Created", "Module", "Prediction", "Confidence"]}
          rows={history.map((item) => [formatDate(item.created_at), item.module, item.prediction, item.confidence])}
          emptyMessage="No disease AI history found."
        />
      </GlassCard>
    </>
  );
}

function FitnessPage() {
  const [log, setLog] = useState({ steps: "9000", water: "2.8", sleep: "7.5", calories: "580" });
  const [history, setHistory] = useState([]);
  const [plan, setPlan] = useState(null);
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  async function load() {
    try {
      const response = await hosxApi.fitnessHistory();
      setHistory(response.fitness_logs || []);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus((current) => ({ ...current, loading: false, error: error.message }));
    }
  }

  useEffect(() => { load(); }, []);

  async function saveLog(event) {
    event.preventDefault();
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.saveFitnessLog(log);
      setStatus((current) => ({ ...current, saving: false, success: response.message }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function generate(goal) {
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.generateFitnessPlan({ goal });
      setPlan(response);
      setStatus((current) => ({ ...current, saving: false, success: `${goal} plan generated.` }));
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="Track Daily Fitness">
          <form className="form-grid" onSubmit={saveLog}>
            {Object.keys(log).map((field) => <input key={field} value={log[field]} onChange={(event) => setLog({ ...log, [field]: event.target.value })} placeholder={field} />)}
            <button className="primary" disabled={status.saving}>{status.saving ? "Saving..." : "Save Fitness Log"}</button>
          </form>
        </GlassCard>
        <GlassCard title="AI Plan Generator">
          <div className="list-grid">
            {["Weight Loss", "Muscle Gain", "Fat Reduction", "Fitness Improvement"].map((goal) => (
              <button type="button" key={goal} disabled={status.saving} onClick={() => generate(goal)}>{goal}</button>
            ))}
          </div>
          {plan && (
            <div className="detail-stack">
              <p><strong>Workout Plan:</strong> {plan.workout_plan}</p>
              <p><strong>Diet Plan:</strong> {plan.diet_plan}</p>
              <p><strong>Daily Targets:</strong> Steps {plan.daily_targets.steps}, Sleep {plan.daily_targets.sleep}, Calories {plan.daily_targets.calories}</p>
            </div>
          )}
        </GlassCard>
      </section>
      <GlassCard title="Fitness History">
        {status.loading ? <InlineStatus tone="info" text="Loading fitness history..." /> : null}
        <DataTable
          columns={["Created", "Steps", "Water", "Sleep", "Calories"]}
          rows={history.map((item) => [formatDate(item.created_at), item.steps, item.water, item.sleep, item.calories])}
          emptyMessage="No fitness logs saved yet."
        />
      </GlassCard>
    </>
  );
}

function OcrPage() {
  const [selectedFile, setSelectedFile] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  useEffect(() => {
    hosxApi.ocrHistory()
      .then((response) => {
        setHistory(response.ocr_reports || []);
        setStatus((current) => ({ ...current, loading: false }));
      })
      .catch((error) => setStatus((current) => ({ ...current, loading: false, error: error.message })));
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (!selectedFile) {
      setStatus((current) => ({ ...current, error: "Select a prescription or report file first." }));
      return;
    }
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.analyzeOcr({ fileName: selectedFile });
      setResult(response.report);
      setHistory((items) => [response.report, ...items]);
      setStatus((current) => ({ ...current, saving: false, success: "OCR analysis completed." }));
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="Medical OCR Analyzer">
          <form className="form-grid" onSubmit={submit}>
            <input type="file" accept=".png,.jpg,.jpeg,.pdf" onChange={(event) => setSelectedFile(event.target.files?.[0]?.name || "")} />
            <input readOnly value={selectedFile} placeholder="Selected file" />
            <button className="primary" disabled={status.saving}>{status.saving ? "Analyzing..." : "Analyze Document"}</button>
          </form>
        </GlassCard>
        <GlassCard title="Structured OCR Result">
          {result ? (
            <div className="detail-stack">
              <p><strong>Doctor:</strong> {result.doctor_name}</p>
              <p><strong>Hospital:</strong> {result.hospital_name}</p>
              <p><strong>Medicine:</strong> {result.medicine_name}</p>
              <p><strong>Dosage:</strong> {result.dosage}</p>
              <p><strong>Frequency:</strong> {result.frequency}</p>
              <p><strong>Lab Results:</strong> {result.lab_results}</p>
            </div>
          ) : <p className="empty-copy">No OCR extraction has been run.</p>}
        </GlassCard>
      </section>
      <GlassCard title="OCR History">
        {status.loading ? <InlineStatus tone="info" text="Loading OCR history..." /> : null}
        <DataTable
          columns={["Created", "Doctor", "Hospital", "Medicine"]}
          rows={history.map((item) => [formatDate(item.created_at), item.doctor_name, item.hospital_name, item.medicine_name])}
          emptyMessage="No OCR history available."
        />
      </GlassCard>
    </>
  );
}

function MedicationPage() {
  const [medications, setMedications] = useState([]);
  const [draft, setDraft] = useState({ name: "", dosage: "", frequency: "", time: "" });
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  async function load() {
    try {
      const response = await hosxApi.medications();
      setMedications(response.medications || []);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus((current) => ({ ...current, loading: false, error: error.message }));
    }
  }

  useEffect(() => { load(); }, []);

  async function submit(event) {
    event.preventDefault();
    if (!draft.name || !draft.dosage || !draft.frequency) {
      setStatus((current) => ({ ...current, error: "Medicine name, dosage, and frequency are required." }));
      return;
    }
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.createMedication(draft);
      setDraft({ name: "", dosage: "", frequency: "", time: "" });
      setStatus((current) => ({ ...current, saving: false, success: response.message }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function markTaken(item) {
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      await hosxApi.updateMedication(item.id, { ...item, last_status: "taken", last_taken_at: new Date().toISOString() });
      setStatus((current) => ({ ...current, saving: false, success: `${item.name} marked as taken.` }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function remove(id) {
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      await hosxApi.deleteMedication(id);
      setStatus((current) => ({ ...current, saving: false, success: "Medication removed." }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="Add Medication">
          <form className="form-grid" onSubmit={submit}>
            <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Medicine name" />
            <input value={draft.dosage} onChange={(event) => setDraft({ ...draft, dosage: event.target.value })} placeholder="Dosage" />
            <input value={draft.frequency} onChange={(event) => setDraft({ ...draft, frequency: event.target.value })} placeholder="Frequency" />
            <input value={draft.time} onChange={(event) => setDraft({ ...draft, time: event.target.value })} placeholder="Reminder time" />
            <button className="primary" disabled={status.saving}>{status.saving ? "Saving..." : "Add Medication"}</button>
          </form>
        </GlassCard>
        <GlassCard title="Reminder Actions">
          <div className="detail-stack">
            <p>Email, SMS, and push reminders are represented through stored medication data in this local prototype.</p>
            <p>Use “Taken” to update adherence status and persist it to the JSON store.</p>
          </div>
        </GlassCard>
      </section>
      <GlassCard title="Medication List">
        {status.loading ? <InlineStatus tone="info" text="Loading medications..." /> : null}
        <div className="stack-list">
          {medications.map((item) => (
            <div className="entity-row" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <span>{item.dosage} | {item.frequency} | {item.time || "No reminder time"} | {item.last_status || "pending"}</span>
              </div>
              <div className="button-row">
                <button type="button" className="primary" onClick={() => markTaken(item)}>Taken</button>
                <button type="button" onClick={() => remove(item.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </>
  );
}

function VoicePage({ navigate }) {
  const [transcriptInput, setTranscriptInput] = useState("I have a headache and mild fever.");
  const [ttsInput, setTtsInput] = useState("Please take your medication after dinner.");
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "", listening: false });
  const recognitionRef = useRef(null);

  async function load() {
    try {
      const response = await hosxApi.voiceHistory();
      setHistory(response.voice_logs || []);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus((current) => ({ ...current, loading: false, error: error.message }));
    }
  }

  useEffect(() => { load(); }, []);

  async function sendStt() {
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.speechToText({ language: "English", transcript: transcriptInput });
      setStatus((current) => ({ ...current, saving: false, success: response.message }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function sendTts() {
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.textToSpeech({ language: "English", text: ttsInput });
      setStatus((current) => ({ ...current, saving: false, success: response.message }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  function toggleMic() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatus((current) => ({ ...current, error: "Browser speech recognition is not supported here." }));
      return;
    }
    if (status.listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setStatus((current) => ({ ...current, listening: false, success: "Microphone stopped." }));
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      const value = Array.from(event.results).map((result) => result[0].transcript).join(" ");
      setTranscriptInput(value);
    };
    recognition.onerror = () => setStatus((current) => ({ ...current, listening: false, error: "Speech recognition failed." }));
    recognition.onend = () => setStatus((current) => ({ ...current, listening: false, success: "Microphone capture ended." }));
    recognitionRef.current = recognition;
    recognition.start();
    setStatus((current) => ({ ...current, listening: true, error: "", success: "Listening..." }));
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="Speech to Text">
          <div className="form-grid">
            <textarea rows={4} value={transcriptInput} onChange={(event) => setTranscriptInput(event.target.value)} />
            <div className="button-row">
              <button type="button" className="primary" disabled={status.saving} onClick={sendStt}>Submit STT</button>
              <button type="button" onClick={toggleMic}>{status.listening ? "Stop Browser Mic" : "Use Browser Mic"}</button>
            </div>
          </div>
        </GlassCard>
        <GlassCard title="Text to Speech">
          <div className="form-grid">
            <textarea rows={4} value={ttsInput} onChange={(event) => setTtsInput(event.target.value)} />
            <div className="button-row">
              <button type="button" className="primary" disabled={status.saving} onClick={sendTts}>Submit TTS</button>
              <button type="button" onClick={() => navigate("/appointments")}>Book via Voice Flow</button>
            </div>
          </div>
        </GlassCard>
      </section>
      <GlassCard title="Voice Session History">
        {status.loading ? <InlineStatus tone="info" text="Loading voice history..." /> : null}
        <DataTable
          columns={["Created", "Type", "Language", "Content"]}
          rows={history.map((item) => [formatDate(item.created_at), item.type, item.language, item.transcript || item.text || "-"])}
          emptyMessage="No voice interactions logged."
        />
      </GlassCard>
    </>
  );
}

function HospitalPage() {
  const [dashboard, setDashboard] = useState(null);
  const [beds, setBeds] = useState([]);
  const [status, setStatus] = useState({ loading: true, error: "" });

  useEffect(() => {
    Promise.all([hosxApi.hospitalDashboard(), hosxApi.hospitalBeds()])
      .then(([dashboardResult, bedResult]) => {
        setDashboard(dashboardResult);
        setBeds(bedResult.beds || []);
        setStatus({ loading: false, error: "" });
      })
      .catch((error) => setStatus({ loading: false, error: error.message }));
  }, []);

  return (
    <>
      {status.error && <InlineStatus tone="danger" text={status.error} />}
      <section className="metric-grid">
        <MetricCard title="Total Beds" value={dashboard?.totalBeds || 0} tone="cyan" />
        <MetricCard title="Occupied Beds" value={dashboard?.occupiedBeds || 0} tone="blue" />
        <MetricCard title="Available Beds" value={dashboard?.availableBeds || 0} tone="purple" />
        <MetricCard title="Active Alerts" value={dashboard?.activeAlerts || 0} tone="pink" />
      </section>
      <section className="two-col">
        <GlassCard title="Ward Occupancy">
          <div className="stack-list">
            {(dashboard?.wards || []).map((ward) => (
              <div className="ward-row" key={ward.id}>
                <div><strong>{ward.name}</strong><span>{ward.occupied}/{ward.total}</span></div>
                <progress value={ward.occupied} max={ward.total} />
              </div>
            ))}
          </div>
        </GlassCard>
        <GlassCard title="Bed Status">
          <DataTable
            columns={["Bed", "Ward", "Status"]}
            rows={beds.map((bed) => [bed.id, bed.ward, bed.status])}
            emptyMessage="No beds available."
          />
        </GlassCard>
      </section>
      {status.loading && <InlineStatus tone="info" text="Loading hospital management data..." />}
    </>
  );
}

function RecordsPage() {
  const [records, setRecords] = useState([]);
  const [draft, setDraft] = useState({ patient_name: "", record_type: "", summary: "" });
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  async function load() {
    try {
      const response = await hosxApi.records();
      setRecords(response.medical_records || []);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus((current) => ({ ...current, loading: false, error: error.message }));
    }
  }

  useEffect(() => { load(); }, []);

  async function submit(event) {
    event.preventDefault();
    if (!draft.patient_name || !draft.record_type || !draft.summary) {
      setStatus((current) => ({ ...current, error: "Patient name, record type, and summary are required." }));
      return;
    }
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.createRecord(draft);
      setDraft({ patient_name: "", record_type: "", summary: "" });
      setStatus((current) => ({ ...current, saving: false, success: response.message || "Record created." }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function remove(id) {
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      await hosxApi.deleteRecord(id);
      setStatus((current) => ({ ...current, saving: false, success: "Record deleted." }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="Create Medical Record">
          <form className="form-grid" onSubmit={submit}>
            <input value={draft.patient_name} onChange={(event) => setDraft({ ...draft, patient_name: event.target.value })} placeholder="Patient name" />
            <input value={draft.record_type} onChange={(event) => setDraft({ ...draft, record_type: event.target.value })} placeholder="Record type" />
            <textarea rows={5} value={draft.summary} onChange={(event) => setDraft({ ...draft, summary: event.target.value })} placeholder="Clinical summary" />
            <button className="primary" disabled={status.saving}>{status.saving ? "Saving..." : "Create Record"}</button>
          </form>
        </GlassCard>
        <GlassCard title="Searchable Record Store">
          <p className="empty-copy">Records persist to the local JSON database through the existing CRUD API and remain searchable through the global search box.</p>
        </GlassCard>
      </section>
      <GlassCard title="Medical Records">
        {status.loading ? <InlineStatus tone="info" text="Loading medical records..." /> : null}
        <DataTable
          columns={["Patient", "Type", "Summary", "Action"]}
          rows={records.map((item) => [item.patient_name || "-", item.record_type || "-", item.summary || "-", <button key={item.id} onClick={() => remove(item.id)}>Delete</button>])}
          emptyMessage="No medical records stored yet."
        />
      </GlassCard>
    </>
  );
}

function FamilyHubPage() {
  const [members, setMembers] = useState([]);
  const [draft, setDraft] = useState({ name: "", relation: "", email: "", phone: "" });
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  async function load() {
    try {
      const response = await hosxApi.familyMembers();
      setMembers(response.family_members || []);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus((current) => ({ ...current, loading: false, error: error.message }));
    }
  }

  useEffect(() => { load(); }, []);

  async function submit(event) {
    event.preventDefault();
    if (!draft.name || !draft.relation) {
      setStatus((current) => ({ ...current, error: "Name and relation are required." }));
      return;
    }
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.createFamilyMember(draft);
      setDraft({ name: "", relation: "", email: "", phone: "" });
      setStatus((current) => ({ ...current, saving: false, success: response.message }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function remove(id) {
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      await hosxApi.deleteFamilyMember(id);
      setStatus((current) => ({ ...current, saving: false, success: "Family member removed." }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="Add Family Member">
          <form className="form-grid" onSubmit={submit}>
            <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Name" />
            <input value={draft.relation} onChange={(event) => setDraft({ ...draft, relation: event.target.value })} placeholder="Relation" />
            <input value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} placeholder="Email" />
            <input value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} placeholder="Phone" />
            <button className="primary" disabled={status.saving}>{status.saving ? "Saving..." : "Add Family Member"}</button>
          </form>
        </GlassCard>
        <GlassCard title="Family Hub Purpose">
          <p className="empty-copy">Family hub members can receive alerts, follow emergencies, and monitor shared medication workflows in this local prototype.</p>
        </GlassCard>
      </section>
      <GlassCard title="Family Members">
        {status.loading ? <InlineStatus tone="info" text="Loading family hub data..." /> : null}
        <div className="stack-list">
          {members.map((item) => (
            <div className="entity-row" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <span>{item.relation} | {item.email || "No email"} | {item.phone || "No phone"}</span>
              </div>
              <button onClick={() => remove(item.id)}>Delete</button>
            </div>
          ))}
        </div>
      </GlassCard>
    </>
  );
}

function AdminPage({ role }) {
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  async function load() {
    try {
      const [userResult, analyticsResult] = await Promise.all([hosxApi.adminUsers(), hosxApi.adminAnalytics()]);
      setUsers(userResult.users || []);
      setAnalytics(analyticsResult);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus((current) => ({ ...current, loading: false, error: error.message }));
    }
  }

  useEffect(() => { load(); }, []);

  async function removeUser(id) {
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      await hosxApi.deleteAdminUser(id);
      setStatus((current) => ({ ...current, saving: false, success: "Admin user removed." }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="metric-grid">
        <MetricCard title="Users" value={analytics?.users || 0} tone="cyan" />
        <MetricCard title="Doctors" value={analytics?.doctors || 0} tone="blue" />
        <MetricCard title="Hospitals" value={analytics?.hospitals || 0} tone="purple" />
        <MetricCard title="Emergency Cases" value={analytics?.emergencyCases || 0} tone="pink" />
      </section>
      <GlassCard title={`Admin Controls for ${role}`}>
        {status.loading ? <InlineStatus tone="info" text="Loading admin panel..." /> : null}
        <DataTable
          columns={["Name", "Email", "Role", "Action"]}
          rows={users.map((item) => [item.name || "-", item.email || "-", item.role || "-", <button key={item.id} onClick={() => removeUser(item.id)}>Delete</button>])}
          emptyMessage="No users available."
        />
      </GlassCard>
    </>
  );
}

function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [draft, setDraft] = useState({ title: "", message: "", channel: "push" });
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", success: "" });

  async function load() {
    try {
      const response = await hosxApi.notifications();
      setNotifications(response.notifications || []);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus((current) => ({ ...current, loading: false, error: error.message }));
    }
  }

  useEffect(() => { load(); }, []);

  async function submit(event) {
    event.preventDefault();
    if (!draft.title || !draft.message) {
      setStatus((current) => ({ ...current, error: "Title and message are required." }));
      return;
    }
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.createNotification(draft);
      setDraft({ title: "", message: "", channel: "push" });
      setStatus((current) => ({ ...current, saving: false, success: response.message }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  async function markRead(id) {
    setStatus((current) => ({ ...current, saving: true, error: "", success: "" }));
    try {
      const response = await hosxApi.markNotificationRead(id);
      setStatus((current) => ({ ...current, saving: false, success: response.message }));
      await load();
    } catch (error) {
      setStatus((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  return (
    <>
      {(status.error || status.success) && <InlineStatus tone={status.error ? "danger" : "success"} text={status.error || status.success} />}
      <section className="two-col">
        <GlassCard title="Create Notification">
          <form className="form-grid" onSubmit={submit}>
            <input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder="Notification title" />
            <input value={draft.message} onChange={(event) => setDraft({ ...draft, message: event.target.value })} placeholder="Notification message" />
            <select value={draft.channel} onChange={(event) => setDraft({ ...draft, channel: event.target.value })}>
              <option value="push">Push</option>
              <option value="email">Email</option>
              <option value="sms">SMS</option>
            </select>
            <button className="primary" disabled={status.saving}>{status.saving ? "Saving..." : "Create Notification"}</button>
          </form>
        </GlassCard>
        <GlassCard title="Notification Feed">
          <div className="stack-list">
            {notifications.slice(0, 5).map((item) => (
              <div className="entity-row" key={item.id}>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.message}</span>
                </div>
                {!item.read && <button type="button" onClick={() => markRead(item.id)}>Mark Read</button>}
              </div>
            ))}
          </div>
        </GlassCard>
      </section>
      {status.loading && <InlineStatus tone="info" text="Loading notifications..." />}
    </>
  );
}

function SearchPage({ searchResults, navigate }) {
  return (
    <section className="three-col">
      <GlassCard title="Patients">
        <ResultList items={searchResults?.patients || []} label={(item) => item.name || item.id} onOpen={() => navigate("/patients")} emptyText="No patient matches." />
      </GlassCard>
      <GlassCard title="Doctors">
        <ResultList items={searchResults?.doctors || []} label={(item) => item.name || item.id} onOpen={() => navigate("/patients")} emptyText="No doctor matches." />
      </GlassCard>
      <GlassCard title="Appointments and Records">
        <ResultList items={[...(searchResults?.appointments || []), ...(searchResults?.records || [])]} label={(item) => item.doctor || item.patient_name || item.id} onOpen={() => navigate("/appointments")} emptyText="No appointment or record matches." />
      </GlassCard>
    </section>
  );
}

function NotificationDrawer({ navigate }) {
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    hosxApi.notifications()
      .then((response) => setNotifications(response.notifications || []))
      .catch((problem) => setError(problem.message));
  }, []);

  return (
    <section className="glass drawer">
      <div className="drawer-head">
        <strong>Quick Feed</strong>
        <button type="button" onClick={() => navigate("/notifications")}>Open Full Notifications</button>
      </div>
      {error ? <InlineStatus tone="danger" text={error} /> : null}
      <div className="stack-list">
        {notifications.slice(0, 4).map((item) => <div className="feed-row" key={item.id}><strong>{item.title}</strong><span>{item.message}</span></div>)}
      </div>
    </section>
  );
}

function NotFoundPage({ navigate }) {
  return (
    <GlassCard title="Page Not Found">
      <p className="empty-copy">The requested route does not exist in this HOSX workspace.</p>
      <button className="primary" onClick={() => navigate("/")}>Return to Dashboard</button>
    </GlassCard>
  );
}

function Brand({ navigate }) {
  return (
    <button className="brand" onClick={() => navigate("/")}>
      <div className="brand-mark">HX</div>
      <div>
        <strong>HOSX</strong>
        <span>Health OS X</span>
      </div>
    </button>
  );
}

function MetricCard({ title, value, suffix = "", tone = "cyan" }) {
  return <div className={`metric glass ${tone}`}><span>{title}</span><strong>{value}{suffix}</strong></div>;
}

function GlassCard({ title, children }) {
  return <section className="glass panel"><h3>{title}</h3>{children}</section>;
}

function ChartCard({ title, children }) {
  return <section className="glass chart-card"><h3>{title}</h3>{children}</section>;
}

function InlineStatus({ tone, text }) {
  return <div className={`inline-status ${tone}`}>{text}</div>;
}

function ConnectionBadge({ backendState }) {
  if (backendState.loading) return <span className="connection waiting">Connecting...</span>;
  return <span className={`connection ${backendState.ok ? "online" : "offline"}`}>{backendState.ok ? "API Online" : "API Offline"}</span>;
}

function DataTable({ columns, rows, emptyMessage }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
        <tbody>
          {rows.length ? rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>) : <tr><td colSpan={columns.length}>{emptyMessage}</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function ResultList({ items, label, onOpen, emptyText }) {
  return items.length ? (
    <div className="stack-list">
      {items.map((item) => (
        <button key={item.id} className="summary-card" onClick={onOpen}>
          <strong>{label(item)}</strong>
          <span>{JSON.stringify(item).slice(0, 90)}...</span>
        </button>
      ))}
    </div>
  ) : <p className="empty-copy">{emptyText}</p>;
}

function pageTitle(route) {
  return [...MODULE_LINKS, ...HEADER_LINKS].find((item) => item.path === route)?.label || "HOSX";
}

function authTitle(mode) {
  return {
    login: "Login",
    signup: "Signup",
    forgot: "Forgot Password",
    otp: "OTP Verification",
    reset: "Reset Password"
  }[mode];
}

function splitList(value) {
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleString();
}

const tooltipStyle = {
  background: "#07111f",
  border: "1px solid rgba(31,211,255,.25)",
  borderRadius: 8,
  color: "#edf8ff"
};

createRoot(document.getElementById("root")).render(<App />);
