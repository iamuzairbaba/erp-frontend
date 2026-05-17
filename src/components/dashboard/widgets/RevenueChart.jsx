export default function RevenueChart({ title, period, currency }) {
  return (
    <article className="card chart-card">
      <div className="section-header">
        <div>
          <p className="eyebrow">Analytics</p>
          <h3>{title}</h3>
        </div>
        <span className="badge">{period}</span>
      </div>
      <div className="chart-bars" aria-hidden="true">
        {[42, 60, 54, 72, 68, 91].map((value) => (
          <span key={value} style={{ height: `${value}%` }} />
        ))}
      </div>
      <p className="muted">Currency: {currency}</p>
    </article>
  );
}
