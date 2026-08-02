import TodoList from "./TodoList";

export default function DateSection({
  dateLabel,
  onEditTodo,
  onRemoveTodo,
  onReorderTodos,
  onToggleTodo,
  state,
  todos,
}) {
  return (
    <section className="mb-8">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-zinc-900">{dateLabel}</h2>
        <span className="text-xs tabular-nums text-zinc-400">{todos.length}</span>
      </div>

      {todos.length === 0 ? (
        <p className="border-t border-zinc-200 py-5 text-sm text-zinc-400">No tasks for this date.</p>
      ) : (
        <TodoList
          onEditTodo={onEditTodo}
          onRemoveTodo={onRemoveTodo}
          onReorderTodos={onReorderTodos}
          onToggleTodo={onToggleTodo}
          showFeedback={false}
          state={{ ...state, error: null, loading: false, warning: null }}
          todos={todos}
        />
      )}
    </section>
  );
}
