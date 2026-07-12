export default function MetricCard({ title, value, suffix = "", tone = "cyan" }) {
  return (
    <div className={`metric glass ${tone}`}>
      <span>{title}</span>
      <strong>{value}{suffix}</strong>
    </div>
  );
}
