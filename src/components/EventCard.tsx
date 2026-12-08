import Link from "next/link";
import { formatDateTime } from "@/lib/format";
import type { EventRow } from "@/types/database";
import type { EventStatus } from "@/types/status";
import { StatusBadge } from "./StatusBadge";

export function EventCard({ event, status, spotsLabel }: { event: EventRow; status: EventStatus | null; spotsLabel?: string | null }) {
  return (
    <article className="rounded-lg border border-border bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-xl">
          <Link href={`/jornadas/${event.slug}`} className="hover:text-accent">
            {event.event_number ? `J${event.event_number} · ` : ""}{event.name}
          </Link>
        </h3>
        {status ? <StatusBadge status={status} /> : null}
      </div>
      <dl className="mt-3 grid gap-1 text-sm text-muted">
        <div><dt className="inline font-semibold text-foreground">Fecha: </dt><dd className="inline">{formatDateTime(event.starts_at)}</dd></div>
        <div><dt className="inline font-semibold text-foreground">Sede: </dt><dd className="inline">{event.venue_name ?? "Por confirmar"}</dd></div>
        {event.format_details ? <div><dt className="inline font-semibold text-foreground">Formato: </dt><dd className="inline">{event.format_details}</dd></div> : null}
        {spotsLabel ? <div><dt className="inline font-semibold text-foreground">Plazas: </dt><dd className="inline">{spotsLabel}</dd></div> : null}
      </dl>
    </article>
  );
}
