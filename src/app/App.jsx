import { useEffect, useMemo, useState } from "react";
import { Menu, Plus, Search } from "lucide-react";
import TodoForm from "../features/todos/components/TodoForm";
import TodoList from "../features/todos/components/TodoList";
import TodoSidebar from "../features/todos/components/TodoSidebar";
import UpcomingView from "../features/todos/components/UpcomingView";
import { PROJECTS } from "../features/todos/constants/todoMeta";
import { useTodoStore } from "../features/todos/hooks/useTodoStore";
import { getTodayString } from "../features/todos/utils/date";
import {
  addTodo,
  loadTodos,
  removeTodo,
  reorderTodos,
  toggleTodo,
  updateTodoDetails,
} from "../features/todos/store/todoStore";

const viewDetails = {
  inbox: { title: "Inbox", description: "Everything that needs your attention." },
  today: { title: "Today", description: "A focused view of what is due today." },
  upcoming: { title: "Upcoming", description: "Plan ahead and keep future work visible." },
  completed: { title: "Completed", description: "A record of the work you have finished." },
};

function matchesView(todo, view, today) {
  if (view === "inbox") {
    return (!todo.projectId || todo.projectId === "inbox") && !todo.completed;
  }
  if (view === "today") return todo.dueDate === today;
  if (view === "upcoming") return !todo.completed;
  if (view === "completed") return todo.completed;
  if (view.startsWith("project:")) return todo.projectId === view.slice(8);
  return true;
}

function getViewDetails(view) {
  if (view.startsWith("project:")) {
    const project = PROJECTS.find((item) => item.id === view.slice(8));
    return {
      title: project?.name ?? "Project",
      description: "Tasks collected for this project.",
    };
  }

  return viewDetails[view] ?? viewDetails.inbox;
}

export default function App() {
  const todoState = useTodoStore();
  const [activeView, setActiveView] = useState("inbox");
  const [searchQuery, setSearchQuery] = useState("");
  const [formTodo, setFormTodo] = useState(undefined);
  const [formDefaultDueDate, setFormDefaultDueDate] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const today = getTodayString();

  useEffect(() => {
    loadTodos();
  }, []);

  const counts = useMemo(() => {
    const nextCounts = {
      inbox: todoState.todos.filter((todo) => matchesView(todo, "inbox", today)).length,
      today: todoState.todos.filter((todo) => matchesView(todo, "today", today)).length,
      upcoming: todoState.todos.filter((todo) => matchesView(todo, "upcoming", today)).length,
      completed: todoState.todos.filter((todo) => todo.completed).length,
    };

    PROJECTS.forEach((project) => {
      nextCounts[`project:${project.id}`] = todoState.todos.filter(
        (todo) => todo.projectId === project.id,
      ).length;
    });

    return nextCounts;
  }, [todoState.todos, today]);

  const visibleTodos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return todoState.todos.filter((todo) => {
      if (!matchesView(todo, activeView, today)) return false;
      if (!query) return true;

      return [todo.title, todo.description, todo.projectId, todo.labels]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [activeView, searchQuery, todoState.todos, today]);

  const currentView = getViewDetails(activeView);
  const defaultProjectId = activeView.startsWith("project:") ? activeView.slice(8) : "inbox";

  function openCreateForm(dueDate = activeView === "today" ? today : "") {
    setFormTodo(undefined);
    setFormDefaultDueDate(dueDate);
    setFormOpen(true);
  }

  function openEditForm(todo) {
    setFormTodo(todo);
    setFormDefaultDueDate("");
    setFormOpen(true);
  }

  async function saveTodo(values) {
    return formTodo ? updateTodoDetails(formTodo.id, values) : addTodo(values);
  }

  const emptyTitle = searchQuery.trim() ? "No matching tasks" : `No tasks in ${currentView.title}`;
  const emptyDescription = searchQuery.trim()
    ? "Try a different title, label, or project name."
    : "Add a task here and give your next step a clear home.";

  return (
    <div className="flex min-h-screen bg-white text-zinc-900">
      <TodoSidebar
        activeView={activeView}
        counts={counts}
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onSelect={setActiveView}
      />

      <main className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-5 sm:px-8 lg:px-12 lg:pt-10">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <button
              aria-label="Open sidebar"
              className="rounded-md border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-50"
              onClick={() => setSidebarOpen(true)}
              title="Open sidebar"
              type="button"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-bold text-zinc-900">Focus List</span>
          </div>

          {activeView === "upcoming" ? (
            <UpcomingView
              onAddTask={openCreateForm}
              onEditTodo={openEditForm}
              onReloadTodos={() => loadTodos({ force: true })}
              onRemoveTodo={removeTodo}
              onReorderTodos={reorderTodos}
              onSearchChange={setSearchQuery}
              onToggleTodo={toggleTodo}
              searchQuery={searchQuery}
              state={todoState}
              todos={todoState.todos}
            />
          ) : (
            <>
              <header className="mb-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-zinc-950">{currentView.title}</h1>
                    <p className="mt-1 text-sm text-zinc-500">{currentView.description}</p>
                  </div>
                  <button
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-rose-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-100"
                    onClick={() => openCreateForm()}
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
                      aria-label="Search tasks"
                      className="min-h-10 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 text-sm outline-none placeholder:text-zinc-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search tasks"
                      type="search"
                      value={searchQuery}
                    />
                  </label>
                  <p className="shrink-0 text-xs font-medium tabular-nums text-zinc-400">
                    {visibleTodos.length} {visibleTodos.length === 1 ? "task" : "tasks"}
                  </p>
                </div>
              </header>

              <TodoList
                emptyDescription={emptyDescription}
                emptyTitle={emptyTitle}
                onEditTodo={openEditForm}
                onReloadTodos={() => loadTodos({ force: true })}
                onRemoveTodo={removeTodo}
                onReorderTodos={reorderTodos}
                onToggleTodo={toggleTodo}
                state={todoState}
                todos={visibleTodos}
              />
            </>
          )}
        </div>
      </main>

      {formOpen ? (
        <TodoForm
          defaultDueDate={formDefaultDueDate}
          defaultProjectId={defaultProjectId}
          initialTodo={formTodo}
          key={formTodo?.id ?? "new"}
          onClose={() => setFormOpen(false)}
          onSave={saveTodo}
        />
      ) : null}
    </div>
  );
}
