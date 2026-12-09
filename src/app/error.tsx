"use client"; // Error boundaries must be Client Components

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <h1>Something went wrong</h1>
      <p>We could not load this page. Your data has not been changed.</p>
      <button type="button" onClick={() => retry()}>
        Try again
      </button>
    </>
  );
}
