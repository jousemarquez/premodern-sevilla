import Link from "next/link";
import { formatDateTime } from "@/lib/format";
import type { EventRow } from "@/types/database";
import type { EventStatus } from "@/types/status";
import { StatusBadge } from "./StatusBadge";

const typeLabel: Record<EventRow["event_type"], string> = { league: "Liga", open: "Open", final: "Final", special: "Especial" };

export function EventCard({ event, status, spotsLabel }: { event: EventRow; status: EventStatus | null; spotsLabel?: string | null }) {
  return (
    <article className="card-frame card-hover p-3">
      <header className="title-bar">
        <h3 className="card-title text-lg">
          <Link href={`/jornadas/${event.slug}`} className="hover:text-accent">
            {event.event_number ? `J${event.event_number} · ` : ""}{event.name}
          </Link>
        </h3>
        {status ? <StatusBadge status={status} /> : null}
      </header>
      <p className="type-line mt-2"><span>Jornada — {typeLabel[event.event_type]}</span></p>
      <dl className="rules-box mt-3 grid gap-1 px-4 py-3 text-sm">
        <div><dt className="inline font-semibold">Fecha: </dt><dd className="inline">{formatDateTime(event.starts_at)}</dd></div>
        <div><dt className="inline font-semibold">Sede: </dt><dd className="inline">{event.venue_name ?? "Por confirmar"}</dd></div>
        {event.format_details ? <div><dt className="inline font-semibold">Formato: </dt><dd className="inline">{event.format_details}</dd></div> : null}
        {spotsLabel ? <div><dt className="inline font-semibold">Plazas: </dt><dd className="inline">{spotsLabel}</dd></div> : null}
      </dl>
    </article>
  );
}
