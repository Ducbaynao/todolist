import { useState } from "react";
import { CalendarDays, Clock3, Flag, Folder, Tag, X } from "lucide-react";
import { PRIORITIES, PROJECTS } from "../constants/todoMeta";

export default function TodoForm({ defaultDueDate, defaultProjectId, initialTodo, onClose, onSave }) {
  const [values, setValues] = useState({
    title: initialTodo?.title ?? "",
    description: initialTodo?.description ?? "",
    dueDate: initialTodo?.dueDate ?? defaultDueDate ?? "",
    dueTime: initialTodo?.dueTime ?? "",
    priority: initialTodo?.priority ?? 4,
    projectId: initialTodo?.projectId ?? defaultProjectId ?? "inbox",
    labels: initialTodo?.labels ?? "",
  });
  const [localError, setLocalError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const editing = Boolean(initialTodo);

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    if (field === "title") {
      setLocalError("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const title = values.title.trim();

    if (!title) {
      setLocalError("Task title cannot be empty.");
      return;
    }

    setSubmitting(true);
    const saved = await onSave({
      ...values,
      title,
      description: values.description.trim(),
      priority: Number(values.priority),
      labels: values.labels.split(",").map((label) => label.trim()).filter(Boolean).join(", "),
    });
    setSubmitting(false);

    if (saved) {
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/40 p-0 sm:items-center sm:p-6"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      role="presentation"
    >
      <form
        aria-label={editing ? "Edit task" : "Add task"}
        className="w-full max-w-2xl rounded-t-lg bg-white shadow-2xl sm:rounded-lg"
        onSubmit={handleSubmit}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-zinc-950">{editing ? "Edit task" : "Add task"}</h2>
            <p className="mt-0.5 text-xs text-zinc-500">Capture the details you need to move forward.</p>
          </div>
          <button
            aria-label="Close"
            className="rounded-md p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
            disabled={submitting}
            onClick={onClose}
            title="Close"
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[70vh] space-y-5 overflow-y-auto px-5 py-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-700" htmlFor="todo-title">
              Title
            </label>
            <input
              autoFocus
              className="min-h-11 w-full rounded-md border border-zinc-300 px-3 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              disabled={submitting}
              id="todo-title"
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="What needs to be done?"
              value={values.title}
            />
            {localError ? <p className="mt-1.5 text-xs font-medium text-rose-600">{localError}</p> : null}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-700" htmlFor="todo-description">
              Description
            </label>
            <textarea
              className="min-h-24 w-full resize-y rounded-md border border-zinc-300 px-3 py-2.5 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              disabled={submitting}
              id="todo-description"
              onChange={(event) => updateField("description", event.target.value)}
              placeholder="Add notes or context"
              value={values.description}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block text-xs font-semibold text-zinc-700">
              <span className="mb-1.5 flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> Due date</span>
              <input
                className="min-h-10 w-full rounded-md border border-zinc-300 px-3 text-sm font-normal outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                disabled={submitting}
                onChange={(event) => updateField("dueDate", event.target.value)}
                type="date"
                value={values.dueDate}
              />
            </label>

            <label className="block text-xs font-semibold text-zinc-700">
              <span className="mb-1.5 flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" /> Due time</span>
              <input
                className="min-h-10 w-full rounded-md border border-zinc-300 px-3 text-sm font-normal outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                disabled={submitting}
                onChange={(event) => updateField("dueTime", event.target.value)}
                type="time"
                value={values.dueTime}
              />
            </label>

            <label className="block text-xs font-semibold text-zinc-700">
              <span className="mb-1.5 flex items-center gap-1.5"><Flag className="h-3.5 w-3.5" /> Priority</span>
              <select
                className="min-h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm font-normal outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                disabled={submitting}
                onChange={(event) => updateField("priority", event.target.value)}
                value={values.priority}
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority.value} value={priority.value}>{priority.label} - {priority.name}</option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-zinc-700">
              <span className="mb-1.5 flex items-center gap-1.5"><Folder className="h-3.5 w-3.5" /> Project</span>
              <select
                className="min-h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm font-normal outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                disabled={submitting}
                onChange={(event) => updateField("projectId", event.target.value)}
                value={values.projectId}
              >
                <option value="inbox">Inbox</option>
                {PROJECTS.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
              </select>
            </label>
          </div>

          <label className="block text-xs font-semibold text-zinc-700">
            <span className="mb-1.5 flex items-center gap-1.5"><Tag className="h-3.5 w-3.5" /> Labels</span>
            <input
              className="min-h-10 w-full rounded-md border border-zinc-300 px-3 text-sm font-normal outline-none placeholder:text-zinc-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              disabled={submitting}
              onChange={(event) => updateField("labels", event.target.value)}
              placeholder="work, research, quick-win"
              value={values.labels}
            />
            <span className="mt-1 block font-normal text-zinc-400">Separate labels with commas.</span>
          </label>
        </div>

        <div className="flex justify-end gap-2 border-t border-zinc-200 px-5 py-4">
          <button
            className="min-h-10 rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
            disabled={submitting}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="min-h-10 rounded-md bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-100 disabled:cursor-not-allowed disabled:bg-zinc-300"
            disabled={submitting}
            type="submit"
          >
            {submitting ? "Saving..." : editing ? "Save changes" : "Add task"}
          </button>
        </div>
      </form>
    </div>
  );
}
