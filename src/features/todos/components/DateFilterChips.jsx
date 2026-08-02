const filters = [
  { id: "overdue", label: "Overdue" },
  { id: "today", label: "Today" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "this-week", label: "This week" },
  { id: "next-week", label: "Next week" },
  { id: "no-date", label: "No date" },
  { id: "all", label: "All" },
];

export default function DateFilterChips({ activeFilter, onChangeFilter }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Upcoming filters">
      {filters.map((filter) => (
        <button
          aria-pressed={activeFilter === filter.id}
          className={`min-h-8 shrink-0 rounded-full border px-3 text-xs font-semibold transition ${
            activeFilter === filter.id
              ? "border-rose-600 bg-rose-600 text-white"
              : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
          }`}
          key={filter.id}
          onClick={() => onChangeFilter(filter.id)}
          type="button"
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
