import type { EventStatus } from "@/types/status";

export const statusMeta: Record<EventStatus, { label: string; symbol: string; className: string }> = {
  draft: { label: "Borrador", symbol: "✎", className: "border-border text-muted" },
  registration_open: { label: "Inscripción abierta", symbol: "●", className: "border-[#f0cf8a]/60 bg-black/30 text-foreground" },
  full: { label: "Completo", symbol: "■", className: "border-accent text-accent" },
  waitlist: { label: "Lista de espera", symbol: "◐", className: "border-accent text-accent" },
  completed: { label: "Finalizado", symbol: "✓", className: "border-border text-foreground" },
  cancelled: { label: "Cancelado", symbol: "✕", className: "border-border text-muted line-through" },
};
