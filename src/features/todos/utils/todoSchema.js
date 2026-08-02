export function normalizeLabels(labels) {
  if (Array.isArray(labels)) {
    return labels.map((label) => String(label).trim()).filter(Boolean).join(", ");
  }

  if (typeof labels === "string") {
    return labels.split(",").map((label) => label.trim()).filter(Boolean).join(", ");
  }

  return "";
}

export function parseLabels(labels) {
  return normalizeLabels(labels).split(",").map((label) => label.trim()).filter(Boolean);
}

export function normalizeTodo(todo) {
  const priority = Number(todo.priority);
  const order = Number(todo.order);
  const completed = todo.completed === true || todo.completed === "true";

  return {
    ...todo,
    title: String(todo.title ?? "").trim(),
    description: String(todo.description ?? "").trim(),
    completed,
    order: Number.isFinite(order) ? order : 0,
    createdAt: todo.createdAt || new Date().toISOString(),
    dueDate: todo.dueDate ? String(todo.dueDate).slice(0, 10) : "",
    dueTime: /^\d{2}:\d{2}/.test(String(todo.dueTime ?? ""))
      ? String(todo.dueTime).slice(0, 5)
      : "",
    priority: priority >= 1 && priority <= 4 ? priority : 4,
    projectId: todo.projectId || "inbox",
    labels: normalizeLabels(todo.labels),
  };
}

export function createTodoPayload(values, order) {
  return normalizeTodo({
    ...values,
    completed: false,
    order,
    createdAt: new Date().toISOString(),
  });
}
