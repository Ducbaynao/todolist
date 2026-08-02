import { useMemo, useState } from "react";
import { AlertTriangle, Plus, Search } from "lucide-react";
import {
  addDays,
  formatDateLabel,
  getStartOfWeek,
  getTodayString,
  groupTodosByDate,
  isNextWeek,
  isOverdue,
  isThisWeek,
  sortTodosByDateTime,
} from "../utils/date";
import DateFilterChips from "./DateFilterChips";
import DateSection from "./DateSection";
import ErrorState from "./ErrorState";
import LoadingState from "./LoadingState";
import WeekStrip from "./WeekStrip";

function filterByDate(todos, filter, selectedDate, today) {
  if (selectedDate) return todos.filter((todo) => todo.dueDate === selectedDate);
  if (filter === "overdue") return todos.filter(isOverdue);
  if (filter === "today") return todos.filter((todo) => todo.dueDate === today);
  if (filter === "tomorrow") {
    const tomorrow = addDays(today, 1);
    return todos.filter((todo) => todo.dueDate === tomorrow);
  }
  if (filter === "this-week") {
    return todos.filter((todo) => isThisWeek(todo.dueDate, today));
  }
  if (filter === "next-week") {
    return todos.filter((todo) => isNextWeek(todo.dueDate, today));
  }
  if (filter === "no-date") return todos.filter((todo) => !todo.dueDate);
  return todos;
}

function buildSections(todos, filter, selectedDate, today) {
  const sortedTodos = sortTodosByDateTime(todos);

  if (selectedDate) {
    return [{ key: selectedDate, label: formatDateLabel(selectedDate), todos: sortedTodos }];
  }

  if (filter === "overdue") {
    return [{ key: "overdue", label: "Overdue", todos: sortedTodos }];
  }

  if (filter === "no-date") {
    return [{ key: "no-date", label: "No date", todos: sortedTodos }];
  }

  if (filter === "today") {
    return [{ key: today, label: "Today", todos: sortedTodos }];
  }

  if (filter === "tomorrow") {
    const tomorrow = addDays(today, 1);
    return [{ key: tomorrow, label: "Tomorrow", todos: sortedTodos }];
  }

  const groups = groupTodosByDate(sortedTodos);
  const sections = Object.entries(groups).map(([dateString, dateTodos]) => ({
    key: dateString,
    label: formatDateLabel(dateString),
    todos: dateTodos,
  }));

  return sections.length
    ? sections
    : [{ key: "empty", label: "No tasks planned", todos: [] }];
}

export default function UpcomingView({
  onAddTask,
  onEditTodo,
  onReloadTodos,
  onRemoveTodo,
  onReorderTodos,
  onSearchChange,
  onToggleTodo,
  searchQuery,
  state,
  todos,
}) {
  const today = getTodayString();
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState(null);
  const [currentWeekStart, setCurrentWeekStart] = useState(getStartOfWeek(today));

  const searchedActiveTodos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return todos.filter((todo) => {
      if (todo.completed) return false;
      if (!query) return true;
      return [todo.title, todo.description, todo.projectId, todo.labels]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [searchQuery, todos]);

  const filteredTodos = useMemo(
    () => filterByDate(searchedActiveTodos, activeFilter, selectedDate, today),
    [activeFilter, searchedActiveTodos, selectedDate, today],
  );
  const sections = useMemo(
    () => buildSections(filteredTodos, activeFilter, selectedDate, today),
    [activeFilter, filteredTodos, selectedDate, today],
  );

  function changeFilter(filter) {
    setActiveFilter(filter);
    setSelectedDate(null);

    if (filter === "this-week" || filter === "today") {
      setCurrentWeekStart(getStartOfWeek(today));
    } else if (filter === "next-week") {
      setCurrentWeekStart(addDays(getStartOfWeek(today), 7));
    }
  }

  function selectDate(dateString) {
    setSelectedDate(dateString);
    setCurrentWeekStart(getStartOfWeek(dateString));
  }

  function getSuggestedDate() {
    if (selectedDate) return selectedDate;
    if (activeFilter === "today") return today;
    if (activeFilter === "tomorrow") return addDays(today, 1);
    return "";
  }

  return (
    <div>
      <header className="mb-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-950">Upcoming</h1>
            <p className="mt-1 text-sm text-zinc-500">Plan your tasks by date</p>
          </div>
          <button
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-100"
            onClick={() => onAddTask(getSuggestedDate())}
            type="button"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Add Task
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              aria-label="Search upcoming tasks"
              className="min-h-10 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 text-sm outline-none placeholder:text-zinc-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search planned tasks"
              type="search"
              value={searchQuery}
            />
          </label>
          <p className="shrink-0 text-xs font-medium tabular-nums text-zinc-400">
            {filteredTodos.length} {filteredTodos.length === 1 ? "task" : "tasks"}
          </p>
        </div>
      </header>

      <div className="space-y-5">
        <DateFilterChips
          activeFilter={selectedDate ? "" : activeFilter}
          onChangeFilter={changeFilter}
        />
        <WeekStrip
          currentWeekStart={currentWeekStart}
          onChangeWeek={setCurrentWeekStart}
          onSelectDate={selectDate}
          selectedDate={selectedDate}
          todos={todos}
        />
      </div>

      <div className="mt-8">
        {state.loading ? <LoadingState /> : null}
        {!state.loading && state.error && todos.length === 0 ? (
          <ErrorState message={state.error} onRetry={onReloadTodos} />
        ) : null}
        {!state.loading && state.error && todos.length > 0 ? (
          <div className="mb-5 flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{state.error}</span>
          </div>
        ) : null}
        {!state.loading && state.warning ? (
          <div className="mb-5 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{state.warning}</span>
          </div>
        ) : null}

        {!state.loading && !(state.error && todos.length === 0)
          ? sections.map((section) => (
              <DateSection
                dateLabel={section.label}
                key={section.key}
                onEditTodo={onEditTodo}
                onRemoveTodo={onRemoveTodo}
                onReorderTodos={onReorderTodos}
                onToggleTodo={onToggleTodo}
                state={state}
                todos={section.todos}
              />
            ))
          : null}
      </div>
    </div>
  );
}
