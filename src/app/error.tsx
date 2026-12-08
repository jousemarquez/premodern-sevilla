"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="rounded-lg border border-accent bg-surface p-8 text-center">
      <h2 className="font-serif text-xl">Algo ha fallado</h2>
      <p className="mt-2 text-sm text-muted">No hemos podido cargar esta página. Inténtalo de nuevo.</p>
      <button type="button" onClick={reset} className="mt-5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Reintentar</button>
    </div>
  );
}
