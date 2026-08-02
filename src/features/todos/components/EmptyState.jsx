import { ClipboardCheck } from "lucide-react";

export default function EmptyState({ description, title }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center border-t border-zinc-200 px-6 text-center">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
        <ClipboardCheck className="h-5 w-5" />
      </div>
      <p className="text-sm font-semibold text-zinc-900">{title}</p>
      <p className="mt-1 max-w-sm text-sm leading-6 text-zinc-500">{description}</p>
    </div>
  );
}
