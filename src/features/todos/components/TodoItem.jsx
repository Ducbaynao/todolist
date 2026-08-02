import { CalendarDays, Check, Clock3, Flag, Folder, GripVertical, Pencil, Trash2 } from "lucide-react";
import { getProject } from "../constants/todoMeta";
import { parseLabels } from "../utils/todoSchema";

const priorityClasses = {
  1: "border-rose-200 bg-rose-50 text-rose-700",
  2: "border-amber-200 bg-amber-50 text-amber-700",
  3: "border-sky-200 bg-sky-50 text-sky-700",
  4: "border-zinc-200 bg-zinc-50 text-zinc-500",
};

function formatDueDate(dueDate) {
  if (!dueDate) return "";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(
    new Date(`${dueDate}T00:00:00`),
  );
}

function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export default function TodoItem({
  deleting,
  onEditTodo,
  onRemoveTodo,
  onToggleTodo,
  todo,
  updating,
}) {
  const disabled = deleting || updating;
  const project = getProject(todo.projectId);
  const projectName = project?.name ?? "Inbox";
  const overdue = todo.dueDate && todo.dueDate < getLocalDate() && !todo.completed;
  const labels = parseLabels(todo.labels);

  return (
    <li
      className={`todo-item group relative flex cursor-grab select-none items-start gap-2 border-b border-zinc-100 bg-white px-1 py-4 transition-colors hover:bg-zinc-50/70 active:cursor-grabbing ${
        disabled ? "opacity-60" : ""
      }`}
      data-id={todo.id}
    >
      <button
        aria-label="Drag to reorder"
        className="drag-handle mt-0.5 flex h-7 w-6 shrink-0 cursor-grab items-center justify-center rounded text-zinc-300 opacity-0 transition hover:bg-zinc-200 hover:text-zinc-600 group-hover:opacity-100 focus:opacity-100"
        title="Drag to reorder"
        type="button"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <button
        aria-label={todo.completed ? "Mark task as active" : "Mark task as completed"}
        className={`todo-action mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition focus:outline-none focus:ring-4 disabled:cursor-not-allowed ${
          todo.completed
            ? "border-emerald-500 bg-emerald-500 text-white focus:ring-emerald-100"
            : "border-zinc-400 bg-white text-transparent hover:border-rose-500 hover:bg-rose-50 focus:ring-rose-100"
        }`}
        disabled={disabled}
        onClick={() => onToggleTodo(todo.id)}
        type="button"
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1 pr-1">
        <p
          className={`break-words text-sm font-medium leading-6 ${
            todo.completed ? "text-zinc-400 line-through" : "text-zinc-900"
          }`}
        >
          {todo.title}
        </p>

        {todo.description ? (
          <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-zinc-500">{todo.description}</p>
        ) : null}

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {todo.dueDate ? (
            <span className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-medium ${
              overdue ? "border-rose-200 bg-rose-50 text-rose-700" : "border-zinc-200 bg-white text-zinc-500"
            }`}>
              <CalendarDays className="h-3 w-3" />
              {formatDueDate(todo.dueDate)}
              {todo.dueTime ? (
                <>
                  <Clock3 className="ml-0.5 h-3 w-3" />
                  {todo.dueTime}
                </>
              ) : null}
            </span>
          ) : null}

          <span className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-semibold ${priorityClasses[todo.priority]}`}>
            <Flag className="h-3 w-3" /> P{todo.priority}
          </span>

          <span className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-zinc-500">
            <Folder className="h-3 w-3" />
            <span className="h-1.5 w-1.5 rounded-sm" style={{ backgroundColor: project?.color ?? "#71717a" }} />
            {projectName}
          </span>

          {labels.map((label) => (
            <span className="rounded bg-violet-50 px-1.5 py-0.5 text-[11px] font-medium text-violet-700" key={label}>
              #{label}
            </span>
          ))}
        </div>
      </div>

      <div className="todo-action flex shrink-0 items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
        <button
          aria-label={`Edit task: ${todo.title}`}
          className="rounded-md p-2 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700 focus:outline-none focus:ring-4 focus:ring-zinc-100"
          disabled={disabled}
          onClick={() => onEditTodo(todo)}
          title="Edit task"
          type="button"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          aria-label={`Delete task: ${todo.title}`}
          className="rounded-md p-2 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus:ring-4 focus:ring-rose-100"
          disabled={disabled}
          onClick={() => onRemoveTodo(todo.id)}
          title="Delete task"
          type="button"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}
