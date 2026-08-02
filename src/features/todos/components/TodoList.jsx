import { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import Sortable from "sortablejs";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";
import LoadingState from "./LoadingState";
import TodoItem from "./TodoItem";

export default function TodoList({
  emptyDescription,
  emptyTitle,
  onEditTodo,
  onReloadTodos,
  onRemoveTodo,
  onReorderTodos,
  onToggleTodo,
  showFeedback = true,
  state,
  todos,
}) {
  const listRef = useRef(null);
  const sortableRef = useRef(null);
  const onReorderRef = useRef(onReorderTodos);
  const todosRef = useRef(todos);
  onReorderRef.current = onReorderTodos;
  todosRef.current = todos;

  const { deletingTodoIds, error, loading, reordering, updatingTodoIds, warning } = state;

  useEffect(() => {
    if (todos.length === 0) {
      sortableRef.current?.destroy();
      sortableRef.current = null;
      return;
    }

    if (!listRef.current || sortableRef.current) {
      return;
    }

    const commitReorder = ({ oldDraggableIndex, newDraggableIndex, oldIndex, newIndex }) => {
      const fromIndex = oldDraggableIndex ?? oldIndex;
      const toIndex = newDraggableIndex ?? newIndex;

      if (fromIndex === toIndex || fromIndex == null || toIndex == null) {
        return;
      }

      onReorderRef.current(
        todosRef.current.map((todo) => todo.id),
        fromIndex,
        toIndex,
      );
    };

    sortableRef.current = Sortable.create(listRef.current, {
      animation: 180,
      chosenClass: "todo-chosen",
      direction: "vertical",
      draggable: ".todo-item",
      dragClass: "todo-dragging",
      disabled: false,
      fallbackClass: "todo-dragging",
      fallbackOnBody: true,
      fallbackTolerance: 3,
      filter: ".todo-action",
      forceFallback: true,
      ghostClass: "todo-ghost",
      invertSwap: true,
      invertedSwapThreshold: 0.5,
      preventOnFilter: false,
      scroll: true,
      swapThreshold: 0.65,
      touchStartThreshold: 3,
      onUpdate: commitReorder,
    });

    return () => {
      sortableRef.current?.destroy();
      sortableRef.current = null;
    };
  }, [todos.length]);

  useEffect(() => {
    sortableRef.current?.option("disabled", reordering);
  }, [reordering]);

  if (loading) {
    return <LoadingState />;
  }

  if (error && todos.length === 0) {
    return <ErrorState message={error} onRetry={onReloadTodos} />;
  }

  return (
    <section aria-label="Tasks">
      {showFeedback && error ? <ErrorState message={error} onRetry={onReloadTodos} /> : null}

      {showFeedback && warning ? (
        <div className="mb-3 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{warning}</span>
        </div>
      ) : null}

      {showFeedback && reordering ? (
        <p className="mb-2 text-xs font-medium text-zinc-500" aria-live="polite">Saving order...</p>
      ) : null}

      {todos.length === 0 ? (
        <EmptyState description={emptyDescription} title={emptyTitle} />
      ) : (
        <ul className="border-t border-zinc-200" ref={listRef}>
          {todos.map((todo) => (
            <TodoItem
              deleting={deletingTodoIds.includes(todo.id)}
              key={todo.id}
              onEditTodo={onEditTodo}
              onRemoveTodo={onRemoveTodo}
              onToggleTodo={onToggleTodo}
              todo={todo}
              updating={updatingTodoIds.includes(todo.id)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
