const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseLocalDate(dateString) {
  if (!DATE_PATTERN.test(String(dateString ?? ""))) {
    return null;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function toDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayString() {
  return toDateString(new Date());
}

export function addDays(dateString, amount) {
  const date = parseLocalDate(dateString);
  if (!date) return "";
  date.setDate(date.getDate() + amount);
  return toDateString(date);
}

export function getStartOfWeek(dateString) {
  const date = parseLocalDate(dateString);
  if (!date) return "";
  const mondayOffset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - mondayOffset);
  return toDateString(date);
}

export function getWeekDays(startDateString) {
  return Array.from({ length: 7 }, (_, index) => addDays(startDateString, index));
}

export function formatDateLabel(dateString) {
  if (!dateString || dateString === "no-date") return "No date";
  if (isToday(dateString)) return "Today";
  if (isTomorrow(dateString)) return "Tomorrow";

  const date = parseLocalDate(dateString);
  if (!date) return dateString;
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  }).format(date);
}

export function isToday(dateString) {
  return dateString === getTodayString();
}

export function isTomorrow(dateString) {
  return dateString === addDays(getTodayString(), 1);
}

export function isOverdue(todo) {
  return Boolean(todo.dueDate && todo.dueDate < getTodayString() && !todo.completed);
}

export function isThisWeek(dateString, todayString = getTodayString()) {
  if (!dateString) return false;
  const weekEnd = addDays(getStartOfWeek(todayString), 6);
  return dateString >= todayString && dateString <= weekEnd;
}

export function isNextWeek(dateString, todayString = getTodayString()) {
  if (!dateString) return false;
  const nextWeekStart = addDays(getStartOfWeek(todayString), 7);
  const nextWeekEnd = addDays(nextWeekStart, 6);
  return dateString >= nextWeekStart && dateString <= nextWeekEnd;
}

export function sortTodosByDateTime(todos) {
  return [...todos].sort((first, second) => {
    const dateDiff = (first.dueDate || "9999-12-31").localeCompare(
      second.dueDate || "9999-12-31",
    );
    if (dateDiff !== 0) return dateDiff;

    const timeDiff = (first.dueTime || "24:00").localeCompare(second.dueTime || "24:00");
    if (timeDiff !== 0) return timeDiff;

    const priorityDiff = Number(first.priority ?? 4) - Number(second.priority ?? 4);
    if (priorityDiff !== 0) return priorityDiff;

    return Number(first.order ?? 0) - Number(second.order ?? 0);
  });
}

export function groupTodosByDate(todos) {
  return sortTodosByDateTime(todos).reduce((groups, todo) => {
    const dateKey = todo.dueDate || "no-date";
    groups[dateKey] = [...(groups[dateKey] ?? []), todo];
    return groups;
  }, {});
}
