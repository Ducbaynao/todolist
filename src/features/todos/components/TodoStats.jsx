export default function TodoStats({ filter, onFilterChange, todos }) {
  const total = todos.length;
  const completed = todos.filter((todo) => todo.completed).length;
  const active = total - completed;

  const stats = [
    {
      filter: "all",
      label: "Total Tasks",
      value: total,
      cardClass: "border-slate-200 bg-slate-50",
      labelClass: "text-slate-500",
      valueClass: "text-slate-950",
    },
    {
      filter: "completed",
      label: "Completed",
      value: completed,
      cardClass: "border-emerald-100 bg-emerald-50",
      labelClass: "text-emerald-600",
      valueClass: "text-emerald-700",
    },
    {
      filter: "active",
      label: "Active",
      value: active,
      cardClass: "border-indigo-100 bg-indigo-50",
      labelClass: "text-indigo-600",
      valueClass: "text-indigo-700",
    },
  ];

  return (
    <section aria-label="Today overview">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-950">Today Overview</h2>
          <p className="text-sm text-slate-500">A quick look at your current progress.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((stat) => {
          const selected = filter === stat.filter;

          return (
            <button
              aria-pressed={selected}
              className={`rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-indigo-100 ${stat.cardClass} ${
                selected ? "ring-2 ring-indigo-500 ring-offset-2" : ""
              }`}
              key={stat.label}
              onClick={() => onFilterChange(stat.filter)}
              type="button"
            >
              <p className={`text-xs font-medium uppercase tracking-wide ${stat.labelClass}`}>
                {stat.label}
              </p>
              <p className={`mt-2 text-2xl font-bold ${stat.valueClass}`}>{stat.value}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
