function SummaryCards({ summary }) {
  const cards = [
    { label: "Total Incidents", value: summary.total },
    { label: "Open", value: summary.open },
    { label: "Investigating", value: summary.investigating },
    { label: "Resolved", value: summary.resolved },
    { label: "Critical Active", value: summary.criticalOpen, isCritical: true },
  ];

  return (
    <section className="summary-grid" aria-label="Incident summary">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`summary-card ${card.isCritical ? "critical" : ""}`}
        >
          <div className="summary-label">{card.label}</div>
          <div className="summary-value">{card.value}</div>
        </div>
      ))}
    </section>
  );
}

export default SummaryCards;
