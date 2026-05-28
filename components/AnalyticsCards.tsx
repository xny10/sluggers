type Card = {
  label: string;
  value: string | number;
  hint?: string;
};

export default function AnalyticsCards({ cards }: { cards: Card[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="card">
          <div className="text-xs uppercase tracking-wide text-gray-500">{c.label}</div>
          <div className="mt-1 text-2xl font-semibold text-gray-900">{c.value}</div>
          {c.hint && <div className="mt-1 text-xs text-gray-500">{c.hint}</div>}
        </div>
      ))}
    </div>
  );
}
