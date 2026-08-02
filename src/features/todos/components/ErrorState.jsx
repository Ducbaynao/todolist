import { AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center border-t border-zinc-200 px-6 text-center">
      <AlertCircle className="mb-3 h-7 w-7 text-rose-600" />
      <p className="text-sm font-semibold text-zinc-900">Could not load your tasks</p>
      <p className="mt-1 max-w-md text-sm leading-6 text-zinc-500">{message}</p>
      <button
        className="mt-4 inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-700 shadow-sm hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-zinc-100"
        onClick={onRetry}
        type="button"
      >
        <RefreshCw className="h-4 w-4" />
        Retry
      </button>
    </div>
  );
}
