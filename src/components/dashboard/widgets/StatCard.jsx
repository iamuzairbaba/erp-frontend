export default function StatCard({ title, metric, icon }) {
  return (
    <article className="card stat-card">
      <div className="section-header">
        <p className="eyebrow">{icon}</p>
        <span className="badge">Live</span>
      </div>
      <h3>{metric}</h3>
      <p className="muted">{title}</p>
    </article>
  );
}
