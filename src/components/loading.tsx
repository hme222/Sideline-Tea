// The loading state shown while a page's data streams in: a line of text for screen
// readers and everyone else, plus placeholder cards so the layout does not jump.
export function Loading({ label }: { label: string }) {
  return (
    <div className="loading" role="status">
      <p>{label}</p>
      <div className="skeleton" aria-hidden="true" />
      <div className="skeleton" aria-hidden="true" />
      <div className="skeleton" aria-hidden="true" />
    </div>
  );
}
