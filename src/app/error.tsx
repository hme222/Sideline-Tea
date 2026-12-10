"use client"; // Error boundaries must be Client Components

export default function ErrorPage({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <div className="error-state" role="alert">
      <h1>Something went wrong</h1>
      <p>We could not load this page. Your data has not been changed.</p>
      <button type="button" className="btn primary" onClick={() => retry()}>
        Try again
      </button>
    </div>
  );
}
