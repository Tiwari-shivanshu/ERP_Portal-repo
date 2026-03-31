export function StatCard({ label, value, tone = "blue" }) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <p>{label}</p>
      <h3>{value}</h3>
    </article>
  );
}
