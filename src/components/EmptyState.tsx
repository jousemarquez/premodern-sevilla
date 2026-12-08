import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  children: ReactNode;
  action?: { href: string; label: string };
};

export function EmptyState({ title, children, action }: Props) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-surface/60 p-8 text-center">
      <h2 className="font-serif text-xl text-foreground">{title}</h2>
      <div className="mx-auto mt-2 max-w-prose text-sm text-muted">{children}</div>
      {action ? (
        <Link
          href={action.href}
          className="mt-5 inline-block rounded-md border border-accent px-4 py-2 text-sm font-medium text-accent hover:bg-accent hover:text-background"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
