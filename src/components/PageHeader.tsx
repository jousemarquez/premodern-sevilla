import type { ReactNode } from "react";
import { Ornament } from "./Ornament";

export function PageHeader({ title, intro }: { title: string; intro?: ReactNode }) {
  return (
    <header>
      <h1 className="text-3xl text-foreground sm:text-5xl">{title}</h1>
      {intro ? <p className="flavor mt-3 max-w-prose text-lg text-muted">{intro}</p> : null}
      <Ornament className="mt-5" />
    </header>
  );
}
