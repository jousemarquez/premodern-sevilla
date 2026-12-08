import type { ReactNode } from "react";

export function PageHeader({ title, intro }: { title: string; intro?: ReactNode }) {
  return (
    <header className="border-b border-border pb-6">
      <h1 className="text-3xl text-foreground sm:text-4xl">{title}</h1>
      {intro ? <p className="mt-3 max-w-prose text-muted">{intro}</p> : null}
    </header>
  );
}
