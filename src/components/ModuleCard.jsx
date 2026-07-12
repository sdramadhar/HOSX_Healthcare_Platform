export default function ModuleCard({ title, description, code, onClick }) {
  return (
    <button className="module-card glass" onClick={onClick}>
      <span>{code}</span>
      <strong>{title}</strong>
      <p>{description}</p>
    </button>
  );
}
