"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      <h1 className="display text-3xl">We could not load this page</h1>
      <p className="text-muted mt-3">Try again in a moment.</p>
      {error.digest && <p className="text-muted mt-1 text-xs">Reference {error.digest}</p>}
      <button type="button" onClick={reset} className="btn btn-dark mt-6">
        Try again
      </button>
    </main>
  );
}
