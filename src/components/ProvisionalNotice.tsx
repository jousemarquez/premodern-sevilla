import type { ReactNode } from "react";

/** Marca claramente el contenido institucional provisional (no oficial). */
export function ProvisionalNotice({ children }: { children?: ReactNode }) {
  return (
    <p role="note" className="rounded-md border border-accent/60 bg-accent/10 px-4 py-3 text-sm text-foreground">
      <strong className="mr-2 text-accent">Contenido provisional.</strong>
      {children ?? "Este texto es un marcador y no es información oficial. La organización debe aprobarlo antes de publicarlo."}
    </p>
  );
}
