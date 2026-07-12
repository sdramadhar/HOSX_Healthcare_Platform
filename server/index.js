import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import cors from "cors";
import express from "express";

const app = express();
const port = Number(process.env.PORT || 4000);
const serverDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(serverDir, "..");
const dataDir = path.join(projectRoot, "data");
const dbPath = path.join(dataDir, "hosx-db.json");
const roles = ["Patient", "Doctor", "Hospital Admin", "Super Admin"];

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return callback(null, true);
    const configured = process.env.CORS_ORIGIN;
    if (configured && origin === configured) return callback(null, true);
    return callback(new Error(`CORS blocked for origin ${origin}`));
  }
}));
app.use(express.json({ limit: "8mb" }));
app.use(securityHeaders);
app.use(rateLimit());

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    name: "HOSX Health OS API",
    time: new Date().toISOString(),
    services: {
      auth: true,
      rbac: true,
      realtime: "simulated-socket-events",
      persistence: "local-json-postgres-ready",
      ai: "deterministic-mock-engines",
      ocr: "structured-demo-extractor"
    }
  });
});

app.get("/api/dashboard", async (_req, res) => {
  const db = await readDb();
  res.json({
    metrics: {
      healthScore: 91,
      riskLevel: "Moderate",
      daysMonitored: 184,
      aiAnalyses: db.audit_logs.length + db.vitals.length + db.skin_scans.length + db.risk_predictions.length + 1268,
      patients: db.patients.length,
      doctors: db.doctors.length,
      appointments: db.appointments.length,
      notifications: db.notifications.filter((item) => !item.read).length
    },
    alerts: db.health_alerts.slice(-8),
    appointments: db.appointments.slice(-5),
    patients: db.patients.slice(-4),
    risks: db.risk_predictions.slice(-5),
    notifications: db.notifications.slice(-6),
    revenue: [
      { month: "Jan", value: 34 },
      { month: "Feb", value: 42 },
      { month: "Mar", value: 51 },
      { month: "Apr", value: 57 },
      { month: "May", value: 63 },
      { month: "Jun", value: 71 }
    ]
  });
});

app.post("/api/auth/signup", async (req, res) => {
  const db = await readDb();
  const user = {
    id: id("usr"),
    name: req.body.name || "HOSX User",
    email: String(req.body.email || "").toLowerCase(),
    passwordHash: hash(req.body.password || "HOSX@2026"),
    role: roles.includes(req.body.role) ? req.body.role : "Patient",
    emailVerified: false,
    createdAt: now()
  };
  db.users.push(user);
  db.patients.push({ id: id("pat"), user_id: user.id, age: 42, gender: "Not specified", blood_group: "O+", height: 172, weight: 74, allergies: [], medical_history: [] });
  audit(db, user.id, "auth.signup", { role: user.role });
  await writeDb(db);
  res.status(201).json({ message: "Signup complete. Verification OTP sent.", user: publicUser(user), token: token(user) });
});

app.post("/api/auth/login", async (req, res) => {
  const db = await readDb();
  const email = String(req.body.email || "patient@hosx.health").toLowerCase();
  let user = db.users.find((item) => item.email === email);
  if (!user) {
    user = seedUser(email, req.body.role || "Patient");
    db.users.push(user);
  }
  db.user_sessions.push({ id: id("ses"), user_id: user.id, refresh_token: token(user, "refresh"), created_at: now(), expires_at: future(30) });
  audit(db, user.id, "auth.login", { role: user.role });
  await writeDb(db);
  res.json({ message: "Login successful", user: publicUser(user), token: token(user), refreshToken: token(user, "refresh") });
});

app.post("/api/auth/logout", persist("user_sessions", (body) => ({ user_id: body.user_id || "demo", logged_out_at: now() }), "Logout recorded"));
app.post("/api/auth/refresh-token", (req, res) => res.json({ token: token({ id: req.body.user_id || "demo", role: req.body.role || "Patient" }) }));
app.post("/api/auth/forgot-password", persist("password_resets", (body) => ({ email: body.email, token: id("reset"), created_at: now() }), "Password reset link sent"));
app.post("/api/auth/reset-password", persist("password_resets", (body) => ({ email: body.email, status: "reset", created_at: now() }), "Password reset complete"));
app.post("/api/auth/verify-otp", persist("otp_verifications", (body) => ({ otp: body.otp, status: "verified", created_at: now() }), "OTP verified"));
app.post("/api/auth/google", persist("user_sessions", (body) => ({ provider: "google", email: body.email, created_at: now() }), "Google OAuth session created"));

crud("/api/patients", "patients");
crud("/api/doctors", "doctors");
crud("/api/records", "medical_records");
crud("/api/medication", "medications");
crud("/api/family-member", "family_members");
app.get("/api/family-members", list("family_members"));

app.get("/api/profile", async (_req, res) => {
  const db = await readDb();
  if (!db.users.length) {
    const seededUser = seedUser("patient@hosx.health", "Patient");
    db.users.push(seededUser);
    db.patients.push({ id: "pat_demo", user_id: seededUser.id, age: 42, gender: "Female", blood_group: "O+", height: 168, weight: 69, allergies: ["Penicillin"], medical_history: ["Hypertension"] });
    await writeDb(db);
  }
  res.json({ profile: publicUser(db.users[0]), patient: db.patients[0] || null });
});

app.put("/api/profile", async (req, res) => {
  const db = await readDb();
  if (!db.users.length) {
    return res.status(404).json({ error: "not_found", message: "No profile is available to update." });
  }
  db.users[0] = { ...db.users[0], name: req.body.name || db.users[0].name, email: req.body.email || db.users[0].email, role: req.body.role || db.users[0].role, updated_at: now() };
  db.patients[0] = { ...db.patients[0], ...req.body.patient, updated_at: now() };
  audit(db, db.users[0].id, "profile.update", {});
  await writeDb(db);
  res.json({ message: "Profile updated", profile: publicUser(db.users[0]), patient: db.patients[0] });
});

app.put("/api/settings/security", async (req, res) => {
  const db = await readDb();
  db.settings = { ...(db.settings || {}), twoFactor: Boolean(req.body.twoFactor), sessionTimeout: req.body.sessionTimeout || "30", updated_at: now() };
  audit(db, db.users[0]?.id || "system", "settings.security.update", db.settings);
  await writeDb(db);
  res.json({ message: "Security settings saved", settings: db.settings });
});

app.post("/api/settings/change-password", async (req, res) => {
  const db = await readDb();
  db.users[0].passwordHash = hash(req.body.newPassword || "HOSX@2026");
  audit(db, db.users[0].id, "settings.password.change", {});
  await writeDb(db);
  res.json({ message: "Password changed successfully" });
});

app.get("/api/search", async (req, res) => {
  const db = await readDb();
  const query = String(req.query.q || "").toLowerCase();
  const match = (value) => JSON.stringify(value).toLowerCase().includes(query);
  res.json({
    query,
    patients: db.patients.filter(match).slice(0, 8),
    doctors: db.doctors.filter(match).slice(0, 8),
    appointments: db.appointments.filter(match).slice(0, 8),
    records: db.medical_records.filter(match).slice(0, 8)
  });
});

app.post("/api/vitals", async (req, res) => {
  const db = await readDb();
  const vital = { id: id("vit"), patient_id: req.body.patient_id || "pat_demo", ...req.body, created_at: now() };
  db.vitals.push(vital);
  const alerts = detectVitalAlerts(vital);
  db.health_alerts.push(...alerts);
  alerts.forEach((alert) => db.notifications.push(notification("Health Alert", alert.message, "push")));
  audit(db, vital.patient_id, "vitals.create", { alerts: alerts.length });
  await writeDb(db);
  res.status(201).json({ message: "Vitals stored", vital, alerts, socketEvents: ["heart_rate_update", "spo2_update", "bp_update", "temperature_update", "glucose_update", "alert_generated"] });
});
app.get("/api/vitals/history", list("vitals"));
app.get("/api/devices", (_req, res) => res.json({ devices: ["Smartwatch", "ECG Monitor", "Glucose Sensor", "BP Sensor", "Pulse Oximeter"].map((name, index) => ({ id: id("dev"), name, status: index < 4 ? "online" : "standby" })) }));

app.post("/api/skin-scan", async (req, res) => {
  const db = await readDb();
  const diseases = ["Acne", "Eczema", "Psoriasis", "Melanoma", "Fungal Infection", "Skin Cancer Indicators"];
  const scan = {
    id: id("skin"),
    patient_id: req.body.patient_id || "pat_demo",
    image_url: `/uploads/${req.body.fileName || "skin.jpg"}`,
    disease_name: pick(diseases),
    confidence_score: rand(82, 97) + "%",
    severity: pick(["Low", "Moderate", "High"]),
    recommendation: "Schedule dermatologist review and monitor lesion changes for 14 days.",
    created_at: now()
  };
  db.skin_scans.push(scan);
  audit(db, scan.patient_id, "skin.scan", { disease: scan.disease_name });
  await writeDb(db);
  res.status(201).json({ scan });
});
app.get("/api/skin-scan/history", list("skin_scans"));
app.get("/api/skin-scan/:id", getOne("skin_scans"));
app.delete("/api/skin-scan/:id", removeOne("skin_scans"));

app.post("/api/mental-health/chat", async (req, res) => {
  const db = await readDb();
  const wellnessScore = Math.max(38, 94 - moodPenalty(req.body.mood) - String(req.body.message || "").length % 12);
  const risk = wellnessScore < 55 ? "escalate" : "monitor";
  const entry = { id: id("mh"), mood: req.body.mood, message: req.body.message, wellness_score: wellnessScore, risk, created_at: now() };
  db.mental_health_logs.push(entry);
  db.chat_history.push({ id: id("chat"), session_id: entry.id, from: "patient", text: req.body.message, created_at: now() });
  db.chat_history.push({ id: id("chat"), session_id: entry.id, from: "ai", text: mentalReply(req.body.mood, risk), created_at: now() });
  if (risk === "escalate") db.emergency_alerts.push({ id: id("esc"), type: "mental_health", severity: "high", status: "open", created_at: now() });
  await writeDb(db);
  res.json({ reply: mentalReply(req.body.mood, risk), wellnessScore, emergencyEscalation: risk === "escalate" });
});
app.post("/api/mental-health/mood", persist("mood_logs", (body) => ({ mood: body.mood, created_at: now() }), "Mood stored"));
app.get("/api/mental-health/history", list("mental_health_logs"));
app.get("/api/mental-health/report", async (_req, res) => res.json({ wellnessScore: 84, anxietyScore: 22, depressionScore: 18, stressScore: 31, suggestions: ["Meditation", "Breathing Exercise", "Sleep Improvement"] }));

app.post("/api/sos", async (req, res) => {
  const db = await readDb();
  const alert = { id: id("sos"), lat: req.body.lat, lng: req.body.lng, severity: req.body.severity || "critical", status: "tracking", actions: ["family", "hospital", "email", "sms", "push"], created_at: now() };
  db.emergency_alerts.push(alert);
  db.emergency_history.push({ ...alert, event: "SOS_TRIGGERED" });
  db.notifications.push(notification("Emergency SOS", "Family, hospital, SMS, email, and push notifications sent.", "all"));
  audit(db, "pat_demo", "sos.trigger", { severity: alert.severity });
  await writeDb(db);
  res.status(201).json({ message: "SOS triggered. Family, hospital, and emergency responders notified.", alert });
});
app.get("/api/sos/history", list("emergency_history"));
app.post("/api/emergency-contact", persist("emergency_contacts", (body) => ({ id: id("ec"), ...body, created_at: now() }), "Emergency contact added"));
app.get("/api/emergency-contact", list("emergency_contacts"));

app.post("/api/risk/predict", async (req, res) => {
  const db = await readDb();
  const glucose = Number(req.body.glucose || 108);
  const bmi = Number(req.body.bmi || 26);
  const bp = Number(req.body.bloodPressure || 124);
  const predictions = [
    { name: "Diabetes", risk: clamp(Math.round((glucose - 80) * .8 + bmi), 8, 91) },
    { name: "Heart", risk: clamp(Math.round((bp - 90) * .7 + bmi), 7, 88) },
    { name: "Stroke", risk: clamp(Math.round((bp - 100) * .5 + Number(req.body.age || 42) * .25), 5, 82) },
    { name: "Hypertension", risk: clamp(Math.round((bp - 95) * .9), 10, 94) }
  ];
  const maxRisk = Math.max(...predictions.map((item) => item.risk));
  const report = { id: id("risk"), input: req.body, predictions, severity: maxRisk > 70 ? "High" : maxRisk > 40 ? "Moderate" : "Low", recommendation: "Improve sleep, reduce sodium, keep weekly glucose logs, and book a preventive consult.", created_at: now() };
  db.risk_predictions.push(report);
  await writeDb(db);
  res.json(report);
});
app.get("/api/risk/history", list("risk_predictions"));

app.post("/api/disease/scan", async (req, res) => {
  const db = await readDb();
  const report = {
    id: id("dis"),
    module: req.body.module || "General Symptoms Checker",
    prediction: pick(["Pneumonia Pattern", "Retinal Inflammation", "Benign Lesion", "Lung Opacity", "Migraine Cluster", "Low Risk"]),
    confidence: rand(78, 96) + "%",
    explanation: "Image and symptom features match known clinical pattern clusters in the demo model.",
    recommendation: "Share report with a licensed clinician for diagnosis confirmation.",
    image_url: `/uploads/${req.body.fileName || "scan.jpg"}`,
    created_at: now()
  };
  db.disease_reports.push(report);
  await writeDb(db);
  res.status(201).json({ report });
});
app.get("/api/disease/history", list("disease_reports"));
app.get("/api/disease/:id", getOne("disease_reports"));

app.post("/api/appointment", persist("appointments", (body) => ({ id: id("apt"), status: "booked", meeting_link: "https://meet.hosx.health/demo-room", prescription_status: "pending", ...body, created_at: now() }), "Appointment booked"));
app.get("/api/appointments", list("appointments"));
app.put("/api/appointment/:id", updateOne("appointments"));
app.delete("/api/appointment/:id", removeOne("appointments"));

app.post("/api/fitness/log", persist("fitness_logs", (body) => ({ id: id("fit"), ...body, created_at: now() }), "Fitness log stored"));
app.get("/api/fitness/history", list("fitness_logs"));
app.post("/api/fitness/generate-plan", (req, res) => res.json({ goal: req.body.goal || "Fitness Improvement", workout_plan: "4 strength days, 2 zone-2 cardio days, 1 recovery day", diet_plan: "High protein, fiber-rich meals, hydration target 2.8L", daily_targets: { steps: 9000, sleep: 7.5, calories: 2200 } }));

app.post("/api/ocr/analyze", async (req, res) => {
  const db = await readDb();
  const report = { id: id("ocr"), file_url: `/uploads/${req.body.fileName || "report.pdf"}`, doctor_name: "Dr. Asha Menon", hospital_name: "HOSX Apollo Digital Hospital", medicine_name: "Metformin", dosage: "500mg", frequency: "Twice daily after food", lab_results: "HbA1c 6.4%, LDL 112 mg/dL", created_at: now() };
  db.ocr_reports.push(report);
  db.ocr_extracted_data.push({ id: id("ocrx"), report_id: report.id, data: report });
  await writeDb(db);
  res.status(201).json({ report });
});
app.get("/api/ocr/history", list("ocr_reports"));
app.get("/api/ocr/:id", getOne("ocr_reports"));
app.delete("/api/ocr/:id", removeOne("ocr_reports"));

app.post("/api/voice/stt", persist("voice_logs", (body) => ({ id: id("voice"), type: "stt", language: body.language || "English", transcript: body.transcript || "I have fever and headache", created_at: now() }), "Speech converted to text"));
app.post("/api/voice/tts", persist("voice_logs", (body) => ({ id: id("voice"), type: "tts", language: body.language || "English", text: body.text || "Please take your medicine now.", created_at: now() }), "Text converted to speech"));
app.get("/api/voice/history", list("voice_logs"));

app.get("/api/hospital/dashboard", async (_req, res) => {
  const db = await readDb();
  res.json({ totalBeds: 262, occupiedBeds: 185, availableBeds: 77, activeAlerts: db.hospital_alerts.length + 12, wards: seedWards() });
});
app.get("/api/hospital/beds", (_req, res) => res.json({ beds: seedBeds() }));
app.get("/api/hospital/wards", (_req, res) => res.json({ wards: seedWards() }));

app.get("/api/notifications", list("notifications"));
app.post("/api/notifications", persist("notifications", (body) => ({ id: id("not"), title: body.title || "HOSX Notification", message: body.message || "Notification created", channel: body.channel || "push", read: false, created_at: now() }), "Notification created"));
app.put("/api/notifications/:id/read", async (req, res) => {
  const db = await readDb();
  const item = db.notifications.find((notificationItem) => notificationItem.id === req.params.id);
  if (!item) return res.status(404).json({ error: "not_found" });
  item.read = true;
  item.read_at = now();
  await writeDb(db);
  res.json({ message: "Notification marked as read", notification: item });
});
app.get("/api/analytics", (_req, res) => res.json({ healthScore: 91, wellnessScore: 84, riskScore: 37, diseaseTrends: ["Hypertension improving", "Glucose stable", "Stress elevated on weekdays"], predictiveInsights: ["Lower sodium intake may reduce BP risk by 11%", "Consistent sleep improves wellness score"] }));
app.post("/api/reports/generate", async (req, res) => {
  const db = await readDb();
  const item = { id: id("rep"), type: req.body.type || "health", format: req.body.format || "pdf", status: "generated", url: `/reports/${req.body.type || "health"}-${Date.now()}.${req.body.format || "pdf"}`, created_at: now() };
  db.reports ||= [];
  db.reports.push(item);
  db.notifications.push(notification("Report generated", `${item.type} report is ready for download.`, "push"));
  audit(db, "system", "report.generate", item);
  await writeDb(db);
  res.status(201).json({ message: "Report generated", report: item });
});
app.get("/api/reports/health", report("Health Summary"));
app.get("/api/reports/hospital", report("Hospital Summary"));
app.get("/api/reports/appointments", report("Appointment Report"));
app.get("/api/reports/patients", report("Patient Report"));
app.get("/api/admin/users", list("users", publicUser));
app.get("/api/admin/reports", (_req, res) => res.json({ reports: ["Health Summary", "Hospital Summary", "Doctor Report", "Patient Report"], formats: ["PDF", "Excel", "CSV"] }));
app.get("/api/admin/analytics", (_req, res) => res.json({ users: 1240, doctors: 86, hospitals: 12, appointments: 418, emergencyCases: 19 }));
app.delete("/api/admin/user/:id", async (req, res) => {
  const db = await readDb();
  if ((db.users || []).length <= 1) {
    return res.status(400).json({ error: "protected_user", message: "At least one prototype user must remain in the system." });
  }
  db.users = (db.users || []).filter((row) => row.id !== req.params.id);
  await writeDb(db);
  res.json({ message: "Deleted" });
});

app.use((req, res) => res.status(404).json({ error: "not_found", path: req.path }));

app.listen(port, async () => {
  await readDb();
  console.log(`HOSX Health OS API listening on http://localhost:${port}`);
});

function crud(base, table) {
  app.post(base, persist(table, (body) => ({ id: id(table.slice(0, 3)), ...body, created_at: now() }), "Created"));
  app.get(base, list(table));
  app.get(`${base}/:id`, getOne(table));
  app.put(`${base}/:id`, updateOne(table));
  app.delete(`${base}/:id`, removeOne(table));
}

function persist(table, shape, message) {
  return async (req, res) => {
    const db = await readDb();
    const row = shape(req.body || {});
    db[table] ||= [];
    db[table].push(row);
    audit(db, row.user_id || row.patient_id || "system", `${table}.create`, {});
    await writeDb(db);
    res.status(201).json({ message, item: row });
  };
}

function list(table, map = (item) => item) {
  return async (_req, res) => {
    const db = await readDb();
    res.json({ [table]: (db[table] || []).map(map) });
  };
}

function getOne(table) {
  return async (req, res) => {
    const db = await readDb();
    const item = (db[table] || []).find((row) => row.id === req.params.id);
    if (!item) return res.status(404).json({ error: "not_found" });
    res.json({ item });
  };
}

function updateOne(table) {
  return async (req, res) => {
    const db = await readDb();
    const index = (db[table] || []).findIndex((row) => row.id === req.params.id);
    if (index < 0) return res.status(404).json({ error: "not_found" });
    db[table][index] = { ...db[table][index], ...req.body, updated_at: now() };
    await writeDb(db);
    res.json({ item: db[table][index] });
  };
}

function removeOne(table) {
  return async (req, res) => {
    const db = await readDb();
    db[table] = (db[table] || []).filter((row) => row.id !== req.params.id);
    await writeDb(db);
    res.json({ message: "Deleted" });
  };
}

async function readDb() {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    return JSON.parse(await fs.readFile(dbPath, "utf8"));
  } catch {
    const seeded = seedDb();
    await writeDb(seeded);
    return seeded;
  }
}

async function writeDb(db) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(dbPath, JSON.stringify(db, null, 2));
}

function seedDb() {
  const user = seedUser("patient@hosx.health", "Patient");
  return {
    users: [user, seedUser("doctor@hosx.health", "Doctor"), seedUser("admin@hosx.health", "Hospital Admin"), seedUser("super@hosx.health", "Super Admin")],
    user_sessions: [],
    otp_verifications: [],
    password_resets: [],
    audit_logs: [],
    patients: [{ id: "pat_demo", user_id: user.id, age: 42, gender: "Female", blood_group: "O+", height: 168, weight: 69, allergies: ["Penicillin"], medical_history: ["Hypertension"] }],
    doctors: [{ id: "doc_demo", name: "Dr. Asha Menon", specialty: "Cardiology", experience: 14, rating: 4.9 }],
    appointments: [],
    health_records: [],
    medical_records: [],
    prescriptions: [],
    lab_reports: [],
    scans: [],
    consultation_notes: [],
    iot_devices: [],
    vitals: [],
    iot_data: [],
    health_alerts: [],
    skin_scans: [],
    mental_health_logs: [],
    mental_health_sessions: [],
    mood_logs: [],
    chat_history: [],
    risk_predictions: [],
    disease_reports: [],
    ocr_reports: [],
    ocr_extracted_data: [],
    medications: [],
    medication_reminders: [],
    medication_logs: [],
    hospital_beds: seedBeds(),
    hospitals: [],
    wards: seedWards(),
    beds: seedBeds(),
    rooms: [],
    patients_admission: [],
    staff: [],
    hospital_alerts: [],
    notifications: [],
    notification_logs: [],
    emergency_alerts: [],
    emergency_contacts: [],
    emergency_history: [],
    fitness_logs: [],
    nutrition_logs: [],
    ai_plans: [],
    voice_sessions: [],
    voice_logs: [],
    family_members: [],
    family_permissions: [],
    family_notifications: [],
    analytics: [],
    health_scores: [],
    risk_scores: [],
    settings: {
      twoFactor: false,
      sessionTimeout: "30"
    },
    reports: []
  };
}

function seedUser(email, role) {
  return { id: id("usr"), name: email.split("@")[0].replace(".", " "), email, passwordHash: hash("HOSX@2026"), role, emailVerified: true, createdAt: now() };
}

function publicUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

function token(user, type = "access") {
  return Buffer.from(JSON.stringify({ sub: user.id, role: user.role, type, iat: Date.now() })).toString("base64url") + "." + crypto.randomBytes(18).toString("base64url");
}

function hash(value) {
  return crypto.createHash("sha256").update(String(value) + (process.env.PASSWORD_PEPPER || "hosx-demo")).digest("hex");
}

function audit(db, actor, action, metadata) {
  db.audit_logs.push({ id: id("aud"), actor, action, metadata, ip: "local-demo", created_at: now() });
}

function notification(title, message, channel) {
  return { id: id("not"), title, message, channel, read: false, created_at: now() };
}

function detectVitalAlerts(vital) {
  const alerts = [];
  if (Number(vital.heartRate) > 120) alerts.push({ id: id("alt"), type: "heart_rate", message: "Heart rate exceeded threshold", created_at: now() });
  if (Number(vital.spo2) < 94) alerts.push({ id: id("alt"), type: "spo2", message: "SpO2 dropped below threshold", created_at: now() });
  if (Number(vital.glucose) > 180) alerts.push({ id: id("alt"), type: "glucose", message: "Glucose exceeded threshold", created_at: now() });
  return alerts;
}

function securityHeaders(_req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
}

function rateLimit() {
  const hits = new Map();
  return (req, res, next) => {
    const key = req.ip || "local";
    const nowMs = Date.now();
    const bucket = (hits.get(key) || []).filter((time) => nowMs - time < 60000);
    bucket.push(nowMs);
    hits.set(key, bucket);
    if (bucket.length > 240) return res.status(429).json({ error: "rate_limited" });
    next();
  };
}

function report(title) {
  return (_req, res) => res.json({ title, formats: ["pdf", "xlsx", "csv"], url: `/reports/${title.toLowerCase().replaceAll(" ", "-")}.pdf`, generated_at: now() });
}

function seedWards() {
  return ["ICU", "Cardiology", "Neurology", "Oncology", "Pediatrics", "Emergency"].map((name, index) => ({ id: id("ward"), name, total: 30 + index * 6, occupied: 18 + index * 4 }));
}

function seedBeds() {
  return Array.from({ length: 24 }, (_, index) => ({ id: `bed_${index + 1}`, ward: ["ICU", "Cardiology", "Neurology", "Emergency"][index % 4], status: index % 5 === 0 ? "available" : "occupied" }));
}

function mentalReply(mood, risk) {
  if (risk === "escalate") return "I hear that this feels heavy. I am escalating this to your care circle and suggesting immediate human support.";
  return `Thanks for sharing. Since your mood is ${mood || "okay"}, try a 4-7-8 breathing cycle and a short screen-free walk today.`;
}

function moodPenalty(mood) {
  return { Great: 2, Good: 6, Okay: 14, Low: 30, Bad: 42 }[mood] || 12;
}

function pick(items) { return items[Math.floor(Math.random() * items.length)]; }
function rand(min, max) { return Math.floor(min + Math.random() * (max - min + 1)); }
function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
function now() { return new Date().toISOString(); }
function future(days) { return new Date(Date.now() + days * 86400000).toISOString(); }
function id(prefix) { return `${prefix}_${crypto.randomBytes(6).toString("hex")}`; }
