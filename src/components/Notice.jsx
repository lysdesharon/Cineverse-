export default function Notice({ title, children }) {
  return (
    <div className="mt-6 rounded-lg border border-line bg-surface p-5">
      {title && <p className="font-semibold">{title}</p>}
      <div className="mt-1 text-sm text-muted">{children}</div>
    </div>
  );
}
