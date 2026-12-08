import type { ReactNode } from "react";
import { Torch } from "./Torch";

/** Placa verde con borde dorado y antorchas, para el título principal. */
export function TitlePlaque({ id, children, eyebrow }: { id?: string; children: ReactNode; eyebrow?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4">
      <Torch className="h-12 w-6 shrink-0 sm:h-16 sm:w-8" />
      <div className="title-bar flex-1 flex-col !justify-center py-2 text-center sm:py-3">
        {eyebrow ? <p className="text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-[#f0cf8a] sm:text-xs">{eyebrow}</p> : null}
        <h1 id={id} className="card-title text-2xl sm:text-4xl">{children}</h1>
      </div>
      <Torch className="h-12 w-6 shrink-0 sm:h-16 sm:w-8" />
    </div>
  );
}
