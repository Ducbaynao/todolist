export default function LoadingState() {
  return (
    <div aria-label="Tasks loading" className="divide-y divide-zinc-100 border-t border-zinc-200">
      {[1, 2, 3, 4].map((item) => (
        <div className="flex animate-pulse items-start gap-3 px-2 py-4" key={item}>
          <div className="mt-1 h-5 w-5 rounded-full bg-zinc-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/5 rounded bg-zinc-200" />
            <div className="h-3 w-3/5 rounded bg-zinc-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
