const CARDS = [
  { icon: "✓", tone: "blue",   title: "Total completed",      caption: "Answered calls",              value: (s) => s.completed },
  { icon: "★", tone: "green",  title: "Total resolved",       caption: "Outcome marked resolved",     value: (s) => s.resolved },
  { icon: "◷", tone: "orange", title: "Total pending",        caption: "Completed, no outcome yet",   value: (s) => s.pending },
  { icon: "!", tone: "red",    title: "Follow-up / escalated", caption: "Need more attention",        value: (s) => (s.follow_up ?? 0) + (s.escalated ?? 0) },
];

export default function EmployeeStatsGrid({ stats, loading }) {
  return (
    <section className="stats-grid" aria-label="Your call summary">
      {CARDS.map((card) => (
        <article className="stat-card" key={card.title}>
          <span className={`stat-icon stat-icon-${card.tone}`}>{card.icon}</span>
          <p>{card.title}</p>
          <strong>{loading ? "—" : card.value(stats) ?? 0}</strong>
          <span className="stat-caption">{card.caption}</span>
        </article>
      ))}
    </section>
  );
}