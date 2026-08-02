import {
  CalendarDays,
  CheckCircle2,
  Inbox,
  PanelLeftClose,
  Sparkles,
} from "lucide-react";
import { PROJECTS } from "../constants/todoMeta";

const primaryItems = [
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "today", label: "Today", icon: Sparkles },
  { id: "upcoming", label: "Upcoming", icon: CalendarDays },
  { id: "completed", label: "Completed", icon: CheckCircle2 },
];

function NavigationItem({ active, count, icon: Icon, label, onClick, projectColor }) {
  return (
    <button
      className={`flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-left text-sm transition ${
        active
          ? "bg-white font-semibold text-zinc-950 shadow-sm"
          : "text-zinc-600 hover:bg-white/70 hover:text-zinc-950"
      }`}
      onClick={onClick}
      type="button"
    >
      {Icon ? (
        <Icon className="h-4 w-4 shrink-0" strokeWidth={active ? 2.2 : 1.8} />
      ) : (
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-sm"
          style={{ backgroundColor: projectColor }}
        />
      )}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="text-xs tabular-nums text-zinc-400">{count}</span>
    </button>
  );
}

export default function TodoSidebar({ activeView, counts, mobileOpen, onClose, onSelect }) {
  function selectView(view) {
    onSelect(view);
    onClose();
  }

  return (
    <>
      {mobileOpen ? (
        <button
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 bg-zinc-950/30 lg:hidden"
          onClick={onClose}
          type="button"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-zinc-200 bg-zinc-100 transition-transform lg:static lg:w-64 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center gap-3 border-b border-zinc-200 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-rose-600 text-sm font-bold text-white">
            F
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-zinc-950">Focus List</p>
            <p className="text-xs text-zinc-500">Personal workspace</p>
          </div>
          <button
            aria-label="Close sidebar"
            className="rounded-md p-2 text-zinc-500 hover:bg-white hover:text-zinc-900 lg:hidden"
            onClick={onClose}
            title="Close sidebar"
            type="button"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Task views">
          <div className="space-y-1">
            {primaryItems.map((item) => (
              <NavigationItem
                active={activeView === item.id}
                count={counts[item.id] ?? 0}
                icon={item.icon}
                key={item.id}
                label={item.label}
                onClick={() => selectView(item.id)}
              />
            ))}
          </div>

          <div className="mt-8">
            <p className="mb-2 px-3 text-xs font-semibold uppercase text-zinc-400">Projects</p>
            <div className="space-y-1">
              {PROJECTS.map((project) => {
                const view = `project:${project.id}`;
                return (
                  <NavigationItem
                    active={activeView === view}
                    count={counts[view] ?? 0}
                    key={project.id}
                    label={project.name}
                    onClick={() => selectView(view)}
                    projectColor={project.color}
                  />
                );
              })}
            </div>
          </div>
        </nav>

        <div className="border-t border-zinc-200 px-5 py-4">
          <p className="text-xs leading-5 text-zinc-500">Plan clearly. Finish calmly.</p>
        </div>
      </aside>
    </>
  );
}
