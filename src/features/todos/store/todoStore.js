import { TODOS_CHANGED } from "../constants/todoEvents";
import { createTodo, deleteTodo, getTodos, updateTodo } from "../services/todoApi";
import { reorderListWithMovedOrder, sortTodos } from "../utils/reorder";
import { createTodoPayload, normalizeTodo } from "../utils/todoSchema";
import pubsub from "./pubsub";

let state = {
  todos: [],
  loading: false,
  error: null,
  warning: null,
  deletingTodoIds: [],
  updatingTodoIds: [],
  reordering: false,
};

let hasLoaded = false;

function emitChange() {
  pubsub.publish(TODOS_CHANGED, getState());
}

function setState(nextState) {
  state = {
    ...state,
    ...nextState,
  };
  emitChange();
}

function setError(error) {
  setState({
    error: error instanceof Error ? error.message : String(error),
    warning: null,
    loading: false,
    reordering: false,
  });
}

function setWarning(message) {
  setState({
    warning: message,
  });
}

function setTodoAction(actionKey, id, saving) {
  const actionIds = saving
    ? [...new Set([...state[actionKey], id])]
    : state[actionKey].filter((savingId) => savingId !== id);

  setState({ [actionKey]: actionIds });
}

function isTodoBusy(id) {
  return state.updatingTodoIds.includes(id) || state.deletingTodoIds.includes(id);
}

function getMaxOrder() {
  return state.todos.reduce((max, todo) => Math.max(max, Number(todo.order ?? 0)), 0);
}

export function subscribe(callback) {
  return pubsub.subscribe(TODOS_CHANGED, callback);
}

export function getState() {
  return state;
}

export async function loadTodos({ force = false } = {}) {
  if (!force && (state.loading || hasLoaded)) {
    return;
  }

  setState({ loading: true, error: null, warning: null });

  try {
    const todos = await getTodos();
    hasLoaded = true;
    setState({
      todos: sortTodos(Array.isArray(todos) ? todos.map(normalizeTodo) : []),
      loading: false,
      error: null,
      warning: null,
    });
  } catch (error) {
    hasLoaded = false;
    setError(error);
  }
}

export async function addTodo(values) {
  const trimmedTitle = String(values.title ?? "").trim();
  if (!trimmedTitle) {
    setState({ error: "Please enter a task before adding it." });
    return false;
  }

  const todo = createTodoPayload({ ...values, title: trimmedTitle }, getMaxOrder() + 1);

  try {
    const createdTodo = normalizeTodo(await createTodo(todo));
    setState({
      todos: sortTodos([...state.todos, createdTodo]),
      error: null,
      warning: null,
    });
    return true;
  } catch (error) {
    setError(error);
    return false;
  }
}

export async function toggleTodo(id) {
  const targetTodo = state.todos.find((todo) => todo.id === id);
  if (!targetTodo || isTodoBusy(id)) {
    return;
  }

  setTodoAction("updatingTodoIds", id, true);

  try {
    const updatedTodo = await updateTodo(id, { completed: !targetTodo.completed });
    setState({
      todos: sortTodos(
        state.todos.map((todo) =>
          todo.id === id ? normalizeTodo({ ...todo, ...updatedTodo }) : todo,
        ),
      ),
      error: null,
      warning: null,
    });
  } catch (error) {
    setError(error);
  } finally {
    setTodoAction("updatingTodoIds", id, false);
  }
}

export async function updateTodoDetails(id, values) {
  const targetTodo = state.todos.find((todo) => todo.id === id);
  const trimmedTitle = String(values.title ?? "").trim();

  if (!targetTodo || isTodoBusy(id) || !trimmedTitle) {
    return false;
  }

  const payload = normalizeTodo({ ...targetTodo, ...values, title: trimmedTitle });
  setTodoAction("updatingTodoIds", id, true);

  try {
    const updatedTodo = await updateTodo(id, payload);
    setState({
      todos: sortTodos(
        state.todos.map((todo) =>
          todo.id === id ? normalizeTodo({ ...payload, ...updatedTodo }) : todo,
        ),
      ),
      error: null,
      warning: null,
    });
    return true;
  } catch (error) {
    setError(error);
    return false;
  } finally {
    setTodoAction("updatingTodoIds", id, false);
  }
}

export async function removeTodo(id) {
  const previousTodos = state.todos;
  if (isTodoBusy(id)) {
    return;
  }

  setTodoAction("deletingTodoIds", id, true);

  try {
    await deleteTodo(id);
  } catch (error) {
    setError(error);
    setTodoAction("deletingTodoIds", id, false);
    return;
  }

  const nextTodos = previousTodos.filter((todo) => todo.id !== id);
  setState({ todos: nextTodos, error: null, warning: null });
  setTodoAction("deletingTodoIds", id, false);
}

export async function reorderTodos(visibleTodoIds, oldIndex, newIndex) {
  if (
    state.reordering ||
    oldIndex === newIndex ||
    !Number.isInteger(oldIndex) ||
    !Number.isInteger(newIndex)
  ) {
    return;
  }

  const visibleTodos = visibleTodoIds
    .map((id) => state.todos.find((todo) => String(todo.id) === String(id)))
    .filter(Boolean);
  const { movedTodo } = reorderListWithMovedOrder(visibleTodos, oldIndex, newIndex);
  if (!movedTodo) {
    return;
  }

  const nextTodos = sortTodos(
    state.todos.map((todo) => (todo.id === movedTodo.id ? movedTodo : todo)),
  );

  setState({ todos: nextTodos, error: null, warning: null, reordering: true });

  try {
    await updateTodo(movedTodo.id, { order: movedTodo.order });
    setState({ reordering: false, warning: null });
  } catch {
    setState({ reordering: false });
    setWarning("Order changed on screen, but MockAPI did not save it. Wait a moment and try again.");
  }
}
