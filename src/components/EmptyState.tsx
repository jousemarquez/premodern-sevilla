import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  children: ReactNode;
  action?: { href: string; label: string };
};

export function EmptyState({ title, children, action }: Props) {
  return (
    <div className="card-frame p-3 text-center">
      <div className="title-bar justify-center">
        <h2 className="card-title text-xl">{title}</h2>
      </div>
      <div className="rules-box mx-auto mt-3 max-w-prose px-4 py-3 text-sm">
        <div className="flavor">{children}</div>
      </div>
      {action ? (
        <Link
          href={action.href}
          className="mt-4 inline-block rounded-md border border-accent px-4 py-2 text-sm font-medium text-accent hover:bg-accent hover:text-background"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
