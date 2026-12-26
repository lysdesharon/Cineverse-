export default function LoadingSpinner({ label = "Chargement…" }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10" role="status">
      <span className="size-10 animate-spin rounded-full border-4 border-line border-t-brand" />
      <span className="text-sm text-muted">{label}</span>
    </div>
  );
}
