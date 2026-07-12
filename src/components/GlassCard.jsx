export default function GlassCard({ title, children, className = "" }) {
  return (
    <section className={`glass panel ${className}`}>
      {title && <h3>{title}</h3>}
      {children}
    </section>
  );
}
