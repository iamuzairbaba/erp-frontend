import { Button } from "../../ui/Button.jsx";

export default function CRMWidget({ title, stage }) {
  return (
    <article className="card accent-card">
      <p className="eyebrow">CRM</p>
      <h3>{title}</h3>
      <p className="muted">Priority stage: {stage}</p>
      <Button variant="secondary">
        Open pipeline
      </Button>
    </article>
  );
}
