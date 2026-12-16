
export default function Loading() {
  return (
    <div className="grid place-items-center py-10">
      <span className="h-9 w-9 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" role="status" aria-label="Chargement…" />
    </div>
  );
}
