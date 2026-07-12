import MetricCard from "../components/MetricCard.jsx";

export default function DashboardPage() {
  return (
    <section className="metric-grid">
      <MetricCard title="Health Score" value="91" suffix="/100" />
      <MetricCard title="Risk Level" value="Moderate" tone="purple" />
      <MetricCard title="Days Monitored" value="184" tone="blue" />
      <MetricCard title="AI Analyses" value="1268" tone="pink" />
    </section>
  );
}
