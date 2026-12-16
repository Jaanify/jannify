export default function Loading() {
  return (
    <div className="loading-skeleton" role="status" aria-label="Loading">
      <span className="loading-spinner" aria-hidden="true" />
      <span>Loading…</span>
    </div>
  );
}
