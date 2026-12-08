import { statusMeta } from "@/lib/status";
import type { EventStatus } from "@/types/status";

/** El estado se indica con texto y símbolo, nunca solo con color. */
export function StatusBadge({ status }: { status: EventStatus }) {
  const meta = statusMeta[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.className}`}>
      <span aria-hidden="true">{meta.symbol}</span>
      {meta.label}
    </span>
  );
}
