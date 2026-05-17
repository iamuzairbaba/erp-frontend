export default function TasksWidget({ title = "Tasks", limit = 4 }) {
  const items = [
    "Follow up with Acme",
    "Approve purchase request",
    "Review timesheets",
    "Check stock variance",
  ].slice(0, limit);

  return (
    <article className="card">
      <div className="section-header">
        <h3>{title}</h3>
        <span className="badge">{items.length} items</span>
      </div>
      <div className="stack">
        {items.map((item) => (
          <div className="list-row" key={item}>
            <span>{item}</span>
          </div>
        ))}
      </div>
    </article>
  );
}
