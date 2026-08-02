import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, getWeekDays, isToday } from "../utils/date";

function formatDay(dateString, options) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Intl.DateTimeFormat("en", options).format(new Date(year, month - 1, day));
}

export default function WeekStrip({
  currentWeekStart,
  onChangeWeek,
  onSelectDate,
  selectedDate,
  todos,
}) {
  const weekDays = getWeekDays(currentWeekStart);

  return (
    <div className="flex items-center gap-2">
      <button
        aria-label="Previous week"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
        onClick={() => onChangeWeek(addDays(currentWeekStart, -7))}
        title="Previous week"
        type="button"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <div className="min-w-0 flex-1 overflow-x-auto">
        <div className="grid min-w-[560px] grid-cols-7 gap-1.5">
          {weekDays.map((dateString) => {
            const count = todos.filter(
              (todo) => !todo.completed && todo.dueDate === dateString,
            ).length;
            const selected = selectedDate === dateString;
            const today = isToday(dateString);

            return (
              <button
                aria-pressed={selected}
                className={`flex min-h-20 flex-col items-center justify-center rounded-md border text-center transition ${
                  selected
                    ? "border-rose-600 bg-rose-600 text-white shadow-sm"
                    : today
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
                }`}
                key={dateString}
                onClick={() => onSelectDate(dateString)}
                type="button"
              >
                <span className="text-[10px] font-semibold uppercase">
                  {formatDay(dateString, { weekday: "short" })}
                </span>
                <span className="mt-1 text-lg font-bold leading-none">
                  {formatDay(dateString, { day: "numeric" })}
                </span>
                <span
                  className={`mt-1.5 min-w-5 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    selected ? "bg-white/20 text-white" : "bg-zinc-100 text-zinc-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        aria-label="Next week"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
        onClick={() => onChangeWeek(addDays(currentWeekStart, 7))}
        title="Next week"
        type="button"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
